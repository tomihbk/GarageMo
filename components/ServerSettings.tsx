import React, { useEffect, useState } from 'react'
import { View, Text, ScrollView, TextInput, ActivityIndicator, Platform } from 'react-native'
import { useForm, Controller } from 'react-hook-form'
import tw from '~/tw.config'
import ServerSettingsStore, { AuthType } from '~/stores/serverSettingsStore'
import { ENDPOINT } from '~/api/user-info'
import { getAuthHeaders } from '~/api/axios'
import { refreshAllQueries } from '~/hooks/api/reset-queries'
import { useTheme } from '~/hooks/useTheme'
import { EyeIcon, EyeOffIcon } from 'lucide-react-native'
import AnimatedPressable from './Animations/AnimatedPressable'
import { useAnalytics } from '~/utils/Analytics'
import { haptics } from '~/utils/Haptics'

type ServerSettingsForm = {
    serverURL: string
    authType: AuthType
    username: string
    password: string
    apiKey: string
}

const AUTH_OPTIONS: { value: AuthType, label: string }[] = [
    { value: 'password', label: 'Password' },
    { value: 'apiKey', label: 'API key' },
]

type ServerSettingsProps = {
    initial?: Partial<ServerSettingsForm>
    buttonColor?: string
    submitLabel?: string
    requireSuccessfulTest?: boolean
    refreshQueriesOnSave?: boolean
    onSave?: () => void
    // Rendered under the test result, inside the scroll area
    footer?: React.ReactNode
}

// Keeps only the active sign-in method's fields, so the other one is neither saved nor compared
const normalizeSettings = (settings: ServerSettingsForm): ServerSettingsForm => {
    const isApiKey = settings.authType === 'apiKey'
    return {
        serverURL: settings.serverURL.trim().replace(/\/+$/, ''),
        authType: settings.authType,
        username: isApiKey ? '' : settings.username,
        password: isApiKey ? '' : settings.password,
        apiKey: isApiKey ? settings.apiKey.trim() : '',
    }
}

const isSameSettings = (a: ServerSettingsForm | null, b: ServerSettingsForm) =>
    a !== null && (Object.keys(b) as (keyof ServerSettingsForm)[]).every((key) => a[key] === b[key])

const ServerSettings: React.FC<ServerSettingsProps> = ({
    initial = {},
    buttonColor = '#0743f7',
    submitLabel = 'Save',
    requireSuccessfulTest = false,
    refreshQueriesOnSave = true,
    onSave,
    footer,
}) => {
    const { getSettings, setSettings } = ServerSettingsStore()
    const theme = useTheme()
    const savedSettings = getSettings()

    const {
        control,
        handleSubmit,
        formState: { errors, isValid },
        getValues,
        watch,
    } = useForm<ServerSettingsForm>({
        // .env prefill is dev-only so release builds never show or reuse developer values
        defaultValues: {
            serverURL: savedSettings?.serverURL || initial.serverURL || (__DEV__ && process.env.EXPO_PUBLIC_API_URL) || '',
            username: savedSettings?.username || initial.username || (__DEV__ && process.env.EXPO_PUBLIC_API_USERNAME) || '',
            password: savedSettings?.password || initial.password || (__DEV__ && process.env.EXPO_PUBLIC_API_PASSWORD) || '',
            authType: savedSettings?.authType || initial.authType || 'password',
            apiKey: savedSettings?.apiKey || initial.apiKey || '',
        },
        mode: 'onChange',
    })

    const [hasTested, setHasTested] = useState(false)
    const [isTesting, setIsTesting] = useState(false)
    const [testError, setTestError] = useState<string | null>(null)
    const [testUser, setTestUser] = useState<any | null>(null)
    const [testedSettings, setTestedSettings] = useState<ServerSettingsForm | null>(null)
    const [lastTestedSettings, setLastTestedSettings] = useState<ServerSettingsForm | null>(null)
    const [hidePass, setHidePass] = useState(true)
    const analytics = useAnalytics()

    const currentValues = watch()
    const normalizedCurrentValues = normalizeSettings({
        serverURL: currentValues.serverURL || '',
        authType: currentValues.authType || 'password',
        username: currentValues.username || '',
        password: currentValues.password || '',
        apiKey: currentValues.apiKey || '',
    })
    const isApiKey = normalizedCurrentValues.authType === 'apiKey'
    const isApiKeyMissing = isApiKey && !normalizedCurrentValues.apiKey

    const hasPassedCurrentSettings = isSameSettings(testedSettings, normalizedCurrentValues)

    // Any edit after a test, passed or failed, clears its result
    const areFieldsSameAsLastTest = isSameSettings(lastTestedSettings, normalizedCurrentValues)

    useEffect(() => {
        if (!lastTestedSettings || areFieldsSameAsLastTest) return

        setHasTested(false)
        setTestUser(null)
        setTestError(null)
        setLastTestedSettings(null)
    }, [lastTestedSettings, areFieldsSameAsLastTest])

    const handleTestConnection = async () => {
        const values = normalizeSettings(getValues())

        setHasTested(true)
        setIsTesting(true)
        setTestError(null)
        setTestUser(null)
        setTestedSettings(null)
        setLastTestedSettings(values)

        if (!values.serverURL) {
            setTestError('Server URL is required')
            setIsTesting(false)
            return
        }

        const url = values.serverURL + ENDPOINT
        // Android's fetch has no timeout: a firewall that silently drops the connection would keep the test spinning for minutes. Same limit as the API calls
        const controller = new AbortController()
        const timeout = setTimeout(() => controller.abort(), 15000)

        try {
            const res = await fetch(url, {
                method: 'GET',
                headers: {
                    Accept: 'application/json',
                    ...getAuthHeaders(values),
                },
                signal: controller.signal,
            })

            const text = await res.text()

            if (!res.ok) {
                const reason = res.status === 401 || res.status === 403 ? "auth" : res.status === 404 ? "not_found" : "http_error"
                analytics.serverConnectionFailed(reason, res.status)
                haptics.error()
                // The body is often a whole HTML page: never show it
                // Without login fields, a refusal means the server has security on
                setTestError(reason === "auth"
                    ? values.authType === 'apiKey'
                        ? "This API key was refused. Check it, and that the server runs LubeLogger 1.5.8 or newer."
                        : values.username || values.password ? "Wrong username or password." : "This server needs a username and password."
                    : reason === "not_found"
                        ? "No LubeLogger server found at this address. Check the URL and port."
                        : `The server answered with an error (${res.status}). Try again later.`)
                return
            }

            try {
                setTestUser(JSON.parse(text))
            } catch {
                // A web page instead of the API, e.g. a proxy login page in front of LubeLogger
                analytics.serverConnectionFailed("http_error", res.status)
                haptics.error()
                setTestError("This address doesn't look like a LubeLogger server.")
                return
            }

            setTestedSettings(values)
            haptics.success()
        } catch (err: any) {
            // No connection, DNS or certificate problem: fetch doesn't tell them apart
            analytics.serverConnectionFailed("network")
            haptics.error()
            // iOS asks for local network access only once, and a refusal looks like any other network error.
            // It also blocks http:// to domain names: only IP addresses, .local and single-word names are allowed
            setTestError("Couldn't reach the server. Check the address, and that this phone can reach it (same network or VPN)."
                + (Platform.OS === 'ios' ? " If the address is a domain name, use https://. If your server is on your local network, also allow GarageMo in Settings > Privacy & Security > Local Network > GarageMo, then test again." : ""))
            setTestedSettings(null)
        } finally {
            clearTimeout(timeout)
            setIsTesting(false)
        }
    }

    const handleSave = (values: ServerSettingsForm) => {
        const normalizedValues = normalizeSettings(values)

        if (requireSuccessfulTest && !hasPassedCurrentSettings) {
            setHasTested(true)
            setTestError('Test the current server settings successfully before continuing')
            return
        }

        setSettings(normalizedValues)
        analytics.settingChanged("server_settings")

        if (refreshQueriesOnSave) {
            refreshAllQueries()
        }

        onSave?.()
    }

    const testDisabled = !isValid || isTesting || isApiKeyMissing
    const saveDisabled =
        testDisabled ||
        (requireSuccessfulTest && !hasPassedCurrentSettings)

    return (
        <ScrollView showsVerticalScrollIndicator={false} style={tw`p-4`} keyboardShouldPersistTaps="handled">
            <View>
                <Text style={[tw`font-HKGrotesk-SemiBold text-base mb-1`, { color: theme.colors.text.primary }]}>
                    Server Link
                </Text>

                <Controller
                    control={control}
                    name="serverURL"
                    rules={{
                        required: 'Server URL is required',
                        validate: (value) => {
                            try {
                                const url = new URL(value.trim())

                                return (
                                    url.protocol === 'http:' ||
                                    url.protocol === 'https:' ||
                                    'Enter a valid HTTP or HTTPS URL'
                                )
                            } catch {
                                return 'Enter a valid server URL'
                            }
                        },
                    }}
                    render={({ field: { onChange, value } }) => (
                        <TextInput
                            testID="server-url-input"
                            style={[
                                tw`font-HKGrotesk-Regular text-base w-full rounded-lg border p-2 mb-2`,
                                {
                                    backgroundColor: theme.colors.background.field,
                                    color: theme.colors.text.primary,
                                    borderColor: errors.serverURL
                                        ? theme.colors.status.danger
                                        : theme.colors.border.default,
                                },
                            ]}
                            onChangeText={onChange}
                            value={value}
                            placeholder="http://192.168.1.10:5000"
                            placeholderTextColor={theme.colors.text.secondary}
                            autoCapitalize="none"
                            autoCorrect={false}
                            keyboardType="url"
                        />
                    )}
                />

                {errors.serverURL && (
                    <Text style={[tw`text-right text-sm`, { color: theme.colors.status.danger }]}>
                        {errors.serverURL.message}
                    </Text>
                )}

                <Text style={[tw`font-HKGrotesk-SemiBold text-base mb-1 mt-3`, { color: theme.colors.text.primary }]}>
                    Sign in with
                </Text>

                <Controller
                    control={control}
                    name="authType"
                    render={({ field: { onChange, value } }) => (
                        <View style={tw`flex-row gap-2 mb-2`}>
                            {AUTH_OPTIONS.map((option) => (
                                <AnimatedPressable
                                    key={option.value}
                                    testID={`auth-type-${option.value}`}
                                    onPress={() => onChange(option.value)}
                                    style={[tw`p-2 rounded-lg border flex-grow`, { backgroundColor: value === option.value ? theme.colors.brand.primary + "20" : theme.colors.background.field, borderColor: value === option.value ? theme.colors.brand.primary : theme.colors.border.default }]}>
                                    <Text style={[tw`font-HKGrotesk-Medium text-center`, { color: value === option.value ? theme.colors.brand.primary : theme.colors.text.primary }]}>
                                        {option.label}
                                    </Text>
                                </AnimatedPressable>
                            ))}
                        </View>
                    )}
                />

                {isApiKey ? (
                    <>
                        <Text style={[tw`font-HKGrotesk-SemiBold text-base mb-1 mt-3`, { color: theme.colors.text.primary }]}>
                            API key
                        </Text>

                        <Controller
                            control={control}
                            name="apiKey"
                            render={({ field: { onChange, value } }) => (
                                <View style={tw`relative flex-row items-center`}>
                                    <TextInput
                                        testID="server-api-key-input"
                                        style={[
                                            tw`font-HKGrotesk-Regular text-base w-full rounded-lg border p-2 pr-12 mb-2`,
                                            { backgroundColor: theme.colors.background.field, color: theme.colors.text.primary, borderColor: theme.colors.border.default },
                                        ]}
                                        onChangeText={onChange}
                                        value={value}
                                        placeholder="API key"
                                        placeholderTextColor={theme.colors.text.secondary}
                                        secureTextEntry={hidePass}
                                        autoCapitalize="none"
                                        autoCorrect={false}
                                    />

                                    <AnimatedPressable onPress={() => setHidePass(!hidePass)} style={tw`absolute right-2 top-1 p-2`}>
                                        {hidePass
                                            ? <EyeOffIcon size={22} color={theme.colors.text.secondary} />
                                            : <EyeIcon size={22} color={theme.colors.text.secondary} />}
                                    </AnimatedPressable>
                                </View>
                            )}
                        />

                        <Text style={[tw`font-HKGrotesk-Regular text-sm`, { color: theme.colors.text.secondary }]}>
                            For SSO accounts. Create one in LubeLogger under your profile, Manage API Keys. Needs LubeLogger 1.5.8 or newer.
                        </Text>
                    </>
                ) : (
                    <>
                    <Text style={[tw`font-HKGrotesk-SemiBold text-base mb-1 mt-3`, { color: theme.colors.text.primary }]}>
                        Username<Text style={[tw`font-HKGrotesk-Italic italic text-sm`, { color: theme.colors.text.secondary }]}> - optional</Text>
                    </Text>

                    <Controller
                        control={control}
                        name="username"
                        render={({ field: { onChange, value } }) => (
                            <TextInput
                                testID="server-username-input"
                                style={[
                                    tw`font-HKGrotesk-Regular text-base w-full rounded-lg border p-2 mb-2`,
                                    {
                                        backgroundColor: theme.colors.background.field,
                                        color: theme.colors.text.primary,
                                        borderColor: errors.username
                                            ? theme.colors.status.danger
                                            : theme.colors.border.default,
                                    },
                                ]}
                                onChangeText={onChange}
                                value={value}
                                placeholder="username"
                                placeholderTextColor={theme.colors.text.secondary}
                                autoCapitalize="none"
                                autoCorrect={false}
                            />
                        )}
                    />

                    {errors.username && (
                        <Text style={[tw`text-right text-sm`, { color: theme.colors.status.danger }]}>
                            {errors.username.message}
                        </Text>
                    )}

                    <Text style={[tw`font-HKGrotesk-SemiBold text-base mb-1 mt-3`, { color: theme.colors.text.primary }]}>
                        Password<Text style={[tw`font-HKGrotesk-Italic italic text-sm`, { color: theme.colors.text.secondary }]}> - optional</Text>
                    </Text>

                    <Controller
                        control={control}
                        name="password"
                        render={({ field: { onChange, value } }) => (
                            <View style={tw`relative flex-row items-center`}>
                                <TextInput
                                    testID="server-password-input"
                                    style={[
                                        tw`font-HKGrotesk-Regular text-base w-full rounded-lg border p-2 pr-12 mb-2`,
                                        {
                                            backgroundColor: theme.colors.background.field,
                                            color: theme.colors.text.primary,
                                            borderColor: errors.password
                                                ? theme.colors.status.danger
                                                : theme.colors.border.default,
                                        },
                                    ]}
                                    onChangeText={onChange}
                                    value={value}
                                    placeholder="password"
                                    placeholderTextColor={theme.colors.text.secondary}
                                    secureTextEntry={hidePass}
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                />

                                <AnimatedPressable onPress={() => setHidePass(!hidePass)} style={tw`absolute right-2 top-1 p-2`}>
                                    {hidePass
                                        ? <EyeOffIcon size={22} color={theme.colors.text.secondary} />
                                        : <EyeIcon size={22} color={theme.colors.text.secondary} />}
                                </AnimatedPressable>
                            </View>
                        )}
                    />

                    {errors.password && (
                        <Text style={[tw`text-right text-sm`, { color: theme.colors.status.danger }]}>
                            {errors.password.message}
                        </Text>
                    )}
                    </>
                )}

                <View style={tw`flex-col justify-between mt-4 gap-5`}>
                    <AnimatedPressable
                        testID="server-test-button"
                        disabled={testDisabled}
                        onPress={handleTestConnection}
                        style={[
                            tw`flex-1`,
                            { opacity: testDisabled ? 0.4 : 1 },
                        ]}>
                        <View style={[tw`p-3 rounded-full flex-row items-center justify-center`, { borderColor: theme.colors.brand.primary, borderWidth: 2 }]}>
                            {isTesting && <ActivityIndicator color={theme.colors.brand.primary} style={tw`mr-3`} />}
                            <Text style={[tw`text-center font-HKGrotesk-Medium text-white`, { color: theme.colors.brand.primary }]}>
                                {isTesting ? 'Testing connection...' : 'Test Connection'}
                            </Text>
                        </View>
                    </AnimatedPressable>

                    <AnimatedPressable
                        testID="server-save-button"
                        disabled={saveDisabled}
                        onPress={handleSubmit(handleSave)}
                        style={[
                            tw`flex-1`,
                            { opacity: saveDisabled ? 0.4 : 1 },
                        ]}>
                        <Text style={[tw`py-4 px-5 text-white font-HKGrotesk-Medium rounded-full text-base text-center`, { backgroundColor: theme.colors.brand.primary }]}>
                            {submitLabel}
                        </Text>
                    </AnimatedPressable>
                </View>
            </View>

            <View style={tw`mt-2`}>
                {hasTested && !isTesting && testUser && hasPassedCurrentSettings && (
                    <View testID="server-test-success" style={[tw`mt-3 p-3 flex-row items-start rounded-md border`, { backgroundColor: theme.colors.status.successful + '40', borderColor: theme.colors.status.successful + '40' }]}>
                        <View style={[tw`w-3 h-3 rounded-full mr-3 mt-1`, { backgroundColor: theme.colors.status.successful }]} />

                        <View style={tw`flex-1`}>
                            <Text style={[tw`text-sm font-HKGrotesk-Medium`, { color: theme.colors.status.successful }]}>
                                Connection successful
                            </Text>

                            <Text style={[tw`text-sm`, { color: theme.colors.status.successful }]}>
                                {/* Without a login the server calls everyone "admin" */}
                                {/* With a key, the server answers with the key's name */}
                                {testedSettings?.authType === 'apiKey'
                                    ? testUser.username ? `Signed in with the "${testUser.username}" API key` : 'Signed in with your API key'
                                    : testedSettings?.username ? `Welcome ${testUser.name ?? testUser.username ?? testUser.raw ?? 'user'}` : 'This server has no login'}
                            </Text>
                        </View>
                    </View>
                )}

                {hasTested && !isTesting && testError && (
                    <View style={[tw`mt-3 p-3 flex-row items-start rounded-md border`, { backgroundColor: theme.colors.status.danger + '20', borderColor: theme.colors.status.danger + '40' }]}>
                        <View style={[tw`w-3 h-3 rounded-full mr-3 mt-1`, { backgroundColor: theme.colors.status.danger }]} />

                        <View style={tw`flex-1`}>
                            <Text style={[tw`text-sm font-HKGrotesk-Medium`, { color: theme.colors.status.danger }]}>
                                Connection failed
                            </Text>

                            <Text style={[tw`text-sm`, { color: theme.colors.status.danger }]}>
                                {testError}
                            </Text>
                        </View>
                    </View>
                )}
            </View>

            {footer}
        </ScrollView>
    )
}

export default ServerSettings