import React, { useState } from "react"
import { Href, router } from "expo-router"
import { ActivityIndicator, Text, View } from "react-native"
import { CirclePlay } from "lucide-react-native"
import { KeyboardAwareScrollView } from "react-native-keyboard-controller"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import Screen from "~/components/ui/Screen"
import ServerSettings from "~/components/ServerSettings"
import AnimatedPressable from "~/components/Animations/AnimatedPressable"
import { DEMO } from "~/constants/app"
import { useTheme } from "~/hooks/useTheme"
import GlobalStateStore from "~/stores/globalStateStore"
import useOnboardingStore from "~/stores/onboardingStore"
import tw from "~/tw.config"
import { useAnalytics } from "~/utils/Analytics"
import { enterDemo } from "~/utils/demo"


export default function ServerScreen() {
    const theme = useTheme()
    const insets = useSafeAreaInsets()
    const { completeStep } = useOnboardingStore()
    const optInCrashReports = GlobalStateStore((state) => state.optInCrashReports)
    const analytics = useAnalytics()
    const [isStartingDemo, setIsStartingDemo] = useState(false)
    const [demoFailed, setDemoFailed] = useState(false)

    // Finishing the setup makes the onboarding layout redirect to Home
    const handleDemo = async () => {
        setIsStartingDemo(true)
        setDemoFailed(false)
        try {
            await enterDemo()
            analytics.demoStarted()
        } catch {
            setDemoFailed(true)
            setIsStartingDemo(false)
        }
    }

    const handleSave = () => {
        completeStep("server")
        analytics.onboardingStep("server_completed")
        router.push("/(onboarding)/favorite-vehicle" as Href)
    }

    const demoOption = DEMO.ENABLED && (
        <View style={tw`mt-6 mb-8`}>
            <AnimatedPressable
                disabled={isStartingDemo}
                onPress={handleDemo}
                style={[
                    tw`w-full rounded-full border py-3 px-5 flex-row items-center justify-center`,
                    { borderColor: theme.colors.brand.primary, opacity: isStartingDemo ? 0.4 : 1 },
                ]}>
                {isStartingDemo
                    ? <ActivityIndicator color={theme.colors.brand.primary} />
                    : <CirclePlay size={18} color={theme.colors.brand.primary} />}

                <Text style={[tw`text-base font-HKGrotesk-SemiBold ml-2`, { color: theme.colors.brand.primary }]}>
                    {isStartingDemo ? "Opening the demo..." : "No server yet? Try the demo"}
                </Text>
            </AnimatedPressable>

            {demoFailed && (
                <Text style={[tw`text-sm font-HKGrotesk-Medium text-center mt-2`, { color: theme.colors.status.danger }]}>
                    The demo is unavailable right now. Try again later.
                </Text>
            )}

            <Text style={[tw`text-xs font-HKGrotesk-Regular text-center mt-2`, { color: theme.colors.text.secondary }]}>
                Shared demo data, reset every {DEMO.RESET_HOURS} hours.
                {optInCrashReports && " Diagnostics are on: you can turn them off in Settings."}
            </Text>
        </View>
    )

    return (
        <Screen edges={["top", "left", "right"]}>
            <View style={tw`flex-1`}>
                <View style={tw`flex-row items-center justify-between`}>
                    <Text style={[tw`text-sm font-HKGrotesk-Medium`, { color: theme.colors.text.secondary }]}>
                        Server
                    </Text>

                    <Text style={[tw`text-sm font-HKGrotesk-Medium`, { color: theme.colors.text.secondary }]}>
                        Step 1 of 4
                    </Text>
                </View>

                <View style={[tw`h-1.5 w-full rounded-full mt-3 overflow-hidden`, { backgroundColor: theme.colors.background.default }]}>
                    <View style={{ width: "25%", height: "100%", borderRadius: 999, backgroundColor: theme.colors.brand.primary }} />
                </View>

                {/* Only the step bar stays fixed: the title scrolls with the form, and fields scroll above the keyboard */}
                <KeyboardAwareScrollView style={tw`flex-1`} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} bottomOffset={24} contentContainerStyle={{ paddingBottom: insets.bottom }}>
                    <View style={tw`mt-6`}>
                        <Text style={[tw`text-3xl font-HKGrotesk-Bold`, { color: theme.colors.text.primary }]}>
                            Connect your server
                        </Text>

                        <Text style={[tw`text-base font-HKGrotesk-Regular mt-2`, { color: theme.colors.text.secondary }]}>
                            Enter your server address and credentials, then verify the connection.
                        </Text>
                    </View>

                    <View style={tw`-mx-4`}>
                        <ServerSettings
                            submitLabel="Continue"
                            requireSuccessfulTest
                            refreshQueriesOnSave={false}
                            onSave={handleSave}
                            buttonColor={theme.colors.brand.primary}
                            footer={demoOption}
                        />
                    </View>
                </KeyboardAwareScrollView>
            </View>
        </Screen>
    )
}
