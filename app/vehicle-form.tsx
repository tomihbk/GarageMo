import { View, Text, TextInput, Alert, ActivityIndicator, KeyboardTypeOptions } from 'react-native'
import React, { useRef, useState } from 'react'
import { router, Stack, useLocalSearchParams } from 'expo-router'
import tw from '~/tw.config'
import { useForm, Controller, Control, FieldErrors } from "react-hook-form"
import { useGetAllVehicles, useAddVehicle, useUpdateVehicle, useDeleteVehicle } from '~/hooks/api'
import type { VehicleForm, VehicleInfo } from '~/api/index-records.types'
import { getApiErrorMessage } from '~/api/axios'
import TagInput from '~/components/TagInput'
import ModernSwitch from '~/components/ModernSwitch'
import GlobalStateStore from '~/stores/globalStateStore'
import ServerSettingsStore from '~/stores/serverSettingsStore'
import useThemeStore from '~/stores/themeStore'
import { useTheme } from '~/hooks/useTheme'
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'
import { KeyboardAwareScrollView } from "react-native-keyboard-controller"
import AnimatedPressable from '~/components/Animations/AnimatedPressable'
import { Trash2, Fuel, Droplet, Zap, ImageOff } from 'lucide-react-native'

type FuelType = VehicleForm["fuelType"]
const FUEL_TYPES: { value: FuelType, Icon: typeof Fuel }[] = [
    { value: "Gasoline", Icon: Fuel },
    { value: "Diesel", Icon: Droplet },
    { value: "Electric", Icon: Zap },
]

type formDataType = {
    Year: string
    Make: string
    Model: string
    LicensePlate: string
    FuelType: FuelType
    UseEngineHours: boolean
    OdometerOptional: boolean
    Tags: string
}

const NEXT_YEAR = new Date().getFullYear() + 1

// Declared outside the screen on purpose: inside, they'd remount on every keystroke and close the keyboard
const Section = ({ title, children }: { title: string, children: React.ReactNode }) => {
    const theme = useTheme()
    return (
        <View style={[tw`rounded-2xl p-3 mb-3`, { backgroundColor: theme.colors.surface.card }]}>
            <Text style={[tw`font-HKGrotesk-Bold text-xs uppercase tracking-widest mb-2`, { color: theme.colors.text.secondary }]}>{title}</Text>
            {children}
        </View>
    )
}

type TextFieldProps = {
    control: Control<formDataType>
    errors: FieldErrors<formDataType>
    name: "Year" | "Make" | "Model" | "LicensePlate"
    label: string
    placeholder: string
    isRequired: boolean
    keyboardType?: KeyboardTypeOptions
    autoCapitalize?: "none" | "words" | "characters"
    maxLength?: number
}

const TextField = ({ control, errors, name, label, placeholder, isRequired, keyboardType = "default", autoCapitalize = "words", maxLength }: TextFieldProps) => {
    const theme = useTheme()
    const rules = name === "Year"
        ? { required: "Required", validate: (value: string) => (Number(value) >= 1900 && Number(value) <= NEXT_YEAR) || `Between 1900 and ${NEXT_YEAR}` }
        : { required: isRequired ? "Required" : false }

    return (
        <View style={tw`flex-1 mb-2`}>
            <Text style={[tw`font-HKGrotesk-Bold text-sm mb-1`, { color: theme.colors.text.primary }]}>
                {label}{!isRequired && <Text style={[tw`font-HKGrotesk-Regular`, { color: theme.colors.text.secondary }]}> (optional)</Text>}
            </Text>
            <Controller control={control} name={name} rules={rules}
                render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                        style={[tw`font-HKGrotesk-Regular text-base w-full rounded-lg border p-2`, { color: theme.colors.text.primary, backgroundColor: theme.colors.background.field, borderColor: errors[name] ? theme.colors.status.danger : theme.colors.border.default }]}
                        onBlur={onBlur} onChangeText={onChange} value={value}
                        placeholder={placeholder} placeholderTextColor={theme.colors.text.secondary + '80'}
                        returnKeyType='next' keyboardType={keyboardType} autoCapitalize={autoCapitalize} maxLength={maxLength} />
                )} />
            {errors[name] &&
                <Text style={[tw`font-HKGrotesk-Regular text-xs mt-1`, { color: theme.colors.status.danger }]}>{errors[name]?.message}</Text>}
        </View>
    )
}

const SwitchRow = ({ title, description, value, onChange, color }: { title: string, description: string, value: boolean, onChange: (value: boolean) => void, color: string }) => {
    const theme = useTheme()
    return (
        <View style={tw`flex-row items-center justify-between py-1`}>
            <View style={tw`flex-1 pr-4`}>
                <Text style={[tw`font-HKGrotesk-SemiBold text-base`, { color: theme.colors.text.primary }]}>{title}</Text>
                <Text style={[tw`font-HKGrotesk-Regular text-sm`, { color: theme.colors.text.secondary }]}>{description}</Text>
            </View>
            <ModernSwitch onValueChange={() => onChange(!value)} value={value} activeColor={color} />
        </View>
    )
}

const VehicleFormScreen = () => {
    const { vehicleId }: { vehicleId?: string } = useLocalSearchParams()
    const { data: vehicleList } = useGetAllVehicles()
    const theme = useTheme()
    const vehicle = vehicleId ? vehicleList?.find((item) => item.id === parseInt(vehicleId)) : undefined

    // useForm reads defaultValues only once, so the vehicle must be loaded first
    if (vehicleId && !vehicle) {
        return (
            <SafeAreaView style={[tw`flex-1 items-center justify-center`, { backgroundColor: theme.colors.background.default }]}>
                <ActivityIndicator color={theme.colors.brand.primary} />
            </SafeAreaView>
        )
    }

    return <VehicleFormContent vehicle={vehicle} />
}

const VehicleFormContent = ({ vehicle }: { vehicle?: VehicleInfo }) => {
    const isEditing = !!vehicle
    const theme = useTheme()
    const insets = useSafeAreaInsets()
    const { colorScheme } = useThemeStore()
    const { favoriteCarId, setFavoriteCar } = GlobalStateStore((state) => state)
    const { mutateAsync: addVehicle } = useAddVehicle()
    const { mutateAsync: updateVehicle } = useUpdateVehicle()
    const { mutateAsync: deleteVehicle } = useDeleteVehicle()
    const isDemo = ServerSettingsStore((state) => state.isDemo)
    const [submitError, setSubmitError] = useState<string | null>(null)
    const isSaving = useRef(false)
    const color = theme.colors.brand.primary

    // Vehicles identified by an extra field instead of the plate don't need one
    const isPlateRequired = !vehicle || vehicle.vehicleIdentifier === "LicensePlate"

    const { control, handleSubmit, formState: { errors, isSubmitting } } = useForm<formDataType>({
        defaultValues: {
            Year: vehicle?.year?.toString() ?? "",
            Make: vehicle?.make ?? "",
            Model: vehicle?.model ?? "",
            LicensePlate: vehicle?.licensePlate ?? "",
            FuelType: vehicle?.isElectric ? "Electric" : vehicle?.isDiesel ? "Diesel" : "Gasoline",
            UseEngineHours: vehicle?.useHours ?? false,
            OdometerOptional: vehicle?.odometerOptional ?? false,
            Tags: vehicle?.tags?.join(" ") ?? "",
        },
        mode: "onChange"
    })

    const handleForm = async (formData: formDataType) => {
        if (isSaving.current) return
        isSaving.current = true
        setSubmitError(null)

        // The server replaces extra fields and identifier with what it receives: send the existing ones back untouched
        const payload: VehicleForm = {
            id: vehicle?.id,
            year: parseInt(formData.Year),
            make: formData.Make.trim(),
            model: formData.Model.trim(),
            licensePlate: formData.LicensePlate.trim(),
            identifier: vehicle?.vehicleIdentifier || "LicensePlate",
            fuelType: formData.FuelType,
            useEngineHours: formData.UseEngineHours,
            odometerOptional: formData.OdometerOptional,
            tags: formData.Tags,
            extraFields: vehicle?.extraFields ?? [],
        }

        try {
            if (isEditing) {
                await updateVehicle(payload)
            } else {
                await addVehicle(payload)
            }
            router.back()
        } catch (error) {
            setSubmitError(getApiErrorMessage(error))
        } finally {
            isSaving.current = false
        }
    }

    const confirmDelete = () => {
        if (!vehicle) return
        Alert.alert(`Delete ${vehicle.make} ${vehicle.model}?`, "This permanently deletes the vehicle and all its records from your server.", [
            { text: "Cancel", style: "cancel" },
            {
                text: "Delete", style: "destructive", onPress: async () => {
                    try {
                        await deleteVehicle(vehicle.id)
                        if (favoriteCarId === vehicle.id) setFavoriteCar(0)
                        router.dismissTo("/(tabs)/garage")
                    } catch (error) {
                        Alert.alert("Vehicle not deleted", getApiErrorMessage(error))
                    }
                }
            },
        ])
    }

    return (
        <SafeAreaView edges={["top", "left", "right"]} style={[tw`flex flex-col p-4 pb-0 mt-2 w-full h-full`, { backgroundColor: theme.colors.background.default }]}>
            <Stack.Screen options={{
                headerShadowVisible: false,
                headerShown: true,
                headerTintColor: theme.colors.text.primary,
                headerStyle: { backgroundColor: theme.colors.background.default },
                headerTitle: () => <Text style={[tw`font-HKGrotesk-Bold text-lg`, { color: theme.colors.text.primary }]}>{isEditing ? "Edit Vehicle" : "Add New Vehicle"}</Text>,
                statusBarStyle: colorScheme == 'light' ? 'dark' : 'light',
                headerTransparent: true,
            }} />
            <KeyboardAwareScrollView
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                contentContainerStyle={[tw`pt-9`, { paddingBottom: insets.bottom + 24 }]}>
                <View>
                    <Section title="Vehicle">
                        <TextField control={control} errors={errors} name="Make" label="Brand" placeholder="Toyota" isRequired />
                        <TextField control={control} errors={errors} name="Model" label="Model" placeholder="Corolla" isRequired />
                        <View style={tw`flex-row gap-3`}>
                            <TextField control={control} errors={errors} name="Year" label="Year" placeholder={`${NEXT_YEAR - 1}`} isRequired keyboardType="number-pad" maxLength={4} />
                            <TextField control={control} errors={errors} name="LicensePlate" label="License plate" placeholder="AB 123 CD" isRequired={isPlateRequired} autoCapitalize="characters" />
                        </View>
                    </Section>

                    <Section title="Energy">
                        <Controller control={control} name="FuelType"
                            render={({ field: { onChange, value } }) => (
                                <View style={tw`flex-row gap-2`}>
                                    {FUEL_TYPES.map(({ value: option, Icon }) => {
                                        const isSelected = value === option
                                        return (
                                            <AnimatedPressable key={option} disabled={isEditing} onPress={() => onChange(option)}
                                                style={[tw`flex-1 items-center py-2 rounded-lg border`, { backgroundColor: isSelected ? color + '20' : theme.colors.background.default, borderColor: isSelected ? color : theme.colors.border.default, opacity: isEditing && !isSelected ? 0.4 : 1 }]}>
                                                <Icon size={20} color={isSelected ? color : theme.colors.text.secondary} />
                                                <Text style={[tw`font-HKGrotesk-Medium text-sm mt-1`, { color: isSelected ? color : theme.colors.text.primary }]}>{option}</Text>
                                            </AnimatedPressable>
                                        )
                                    })}
                                </View>
                            )} />
                        {/* Upstream bug: the update API never switches Diesel or Electric off, so a change wouldn't apply */}
                        {isEditing && <Text style={[tw`font-HKGrotesk-Regular text-sm mt-2`, { color: theme.colors.text.secondary }]}>The fuel type can only be changed in the LubeLogger web interface.</Text>}
                    </Section>

                    <Section title="Tracking">
                        <Controller control={control} name="UseEngineHours"
                            render={({ field: { onChange, value } }) => (
                                <SwitchRow title="Engine hours" description="Track hours instead of distance, for boats, tractors or machines" value={value} onChange={onChange} color={color} />
                            )} />
                        <Controller control={control} name="OdometerOptional"
                            render={({ field: { onChange, value } }) => (
                                <SwitchRow title="Odometer optional" description="Allow records to be saved without an odometer reading" value={value} onChange={onChange} color={color} />
                            )} />
                    </Section>

                    <Section title="Tags (optional)">
                        <Controller control={control} name="Tags"
                            render={({ field: { onChange, onBlur, value } }) => (
                                <TagInput value={value} onChangeText={onChange} onBlur={onBlur} color={color} />
                            )} />
                    </Section>

                    {submitError &&
                        <View style={[tw`border p-3 rounded-lg mt-4`, { backgroundColor: theme.colors.status.danger + "40", borderColor: theme.colors.status.danger }]}>
                            <Text style={[tw`font-HKGrotesk-SemiBold`, { color: theme.colors.text.primary }]}>Vehicle not saved : {submitError}</Text>
                        </View>}

                    <AnimatedPressable onPress={handleSubmit(handleForm)} disabled={isSubmitting} style={[tw`mt-2 mb-3`, { opacity: isSubmitting ? 0.5 : 1 }]}>
                        <Text style={[tw`py-4 px-5 font-HKGrotesk-SemiBold rounded-full text-base text-center text-white`, { backgroundColor: color }]}>
                            {isSubmitting ? "Saving..." : isEditing ? "Save changes" : "Add vehicle"}
                        </Text>
                    </AnimatedPressable>

                    {isEditing && !isDemo &&
                        <AnimatedPressable onPress={confirmDelete} style={tw`mb-6 p-3 flex-row justify-center items-center`}>
                            <Trash2 size={18} color={theme.colors.status.danger} />
                            <Text style={[tw`font-HKGrotesk-Medium text-base ml-2`, { color: theme.colors.status.danger }]}>Delete vehicle</Text>
                        </AnimatedPressable>}

                    <View style={tw`flex-row items-start px-3 mb-6`}>
                        <ImageOff size={16} color={theme.colors.text.secondary} style={tw`mt-0.5`} />
                        <Text style={[tw`flex-1 ml-2 font-HKGrotesk-LightItalic text-sm`, { color: theme.colors.text.secondary }]}>
                            Due to the current API, vehicle pictures can't be set from the app. Add one from your LubeLogger web interface.
                        </Text>
                    </View>
                </View>
            </KeyboardAwareScrollView>
        </SafeAreaView>
    )
}

export default VehicleFormScreen
