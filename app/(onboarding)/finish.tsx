import React, { useMemo, useState } from "react"
import { ActivityIndicator, Text, useWindowDimensions, View } from "react-native"
import { Check, Server, Settings2, Star } from "lucide-react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { useGetAllVehicles } from "~/hooks/api"
import { APP } from "~/constants/app"
import GlobalStateStore from "~/stores/globalStateStore"
import useOnboardingStore from "~/stores/onboardingStore"
import useThemeStore from "~/stores/themeStore"
import ServerSettingsStore from "~/stores/serverSettingsStore"
import tw from "~/tw.config"
import AnimatedPressable from "~/components/Animations/AnimatedPressable"
import WelcomeBackdrop from "~/components/WelcomeBackdrop"
import WheelLockIn from "~/components/WheelLockIn"
import useWelcomeRimStore from "~/stores/welcomeRimStore"
import { useAnalytics } from "~/utils/Analytics"
import { haptics } from "~/utils/Haptics"

type Vehicle = {
    id: number
    year: number
    make: string
    model: string
    licensePlate: string
}

// Bookends the welcome screen: same bright screen in light and dark themes
export default function FinishScreen() {
    const insets = useSafeAreaInsets()
    const { finish } = useOnboardingStore()
    const preference = useThemeStore((state) => state.preference)
    const { getSettings } = ServerSettingsStore()
    const [size, setSize] = useState<{ width: number, height: number } | null>(null)
    const [wheelArea, setWheelArea] = useState(0)
    const rimType = useWelcomeRimStore((state) => state.rimType)
    // Phones like the iPhone SE: tighter cards leave the wheel room to read
    const { height: windowHeight } = useWindowDimensions()
    const isShortScreen = windowHeight < 700

    const {
        favoriteCarId,
        preferredCurrencySymbol,
        preferredDistanceMeasurement,
        preferredLiquidMeasurement,
        isUseUSMPG,
        isUseUKMPG,
    } = GlobalStateStore()

    const { data: vehicleList, isLoading } = useGetAllVehicles()
    const savedSettings = getSettings()
    const analytics = useAnalytics()

    const primaryVehicle = useMemo(() => {
        if (!Array.isArray(vehicleList)) return null
        return (vehicleList as Vehicle[]).find((vehicle) => vehicle.id === favoriteCarId) ?? null
    }, [vehicleList, favoriteCarId])

    const fuelUnit =
        preferredLiquidMeasurement === "L"
            ? "Liters"
            : isUseUKMPG
                ? "UK Gallons"
                : isUseUSMPG
                    ? "US Gallons"
                    : "Gallons"

    const primaryVehicleName = primaryVehicle
        ? `${primaryVehicle.make} ${primaryVehicle.model}`.trim()
        : "Primary vehicle selected"

    const SummaryRow = ({
        icon,
        title,
        value,
    }: {
        icon: React.ReactNode
        title: string
        value: string
    }) => (
        <View style={tw`flex-row items-center rounded-2xl border border-white/20 bg-[#1e3a8a]/50 ${isShortScreen ? "px-4 py-2.5 mb-2" : "p-4 mb-3"}`}>
            <View style={tw`${isShortScreen ? "w-9 h-9" : "w-10 h-10"} rounded-full items-center justify-center mr-3 bg-white/15`}>
                {icon}
            </View>

            <View style={tw`flex-1`}>
                <Text style={tw`text-sm font-HKGrotesk-Regular text-white/70`}>
                    {title}
                </Text>

                <Text style={tw`text-base font-HKGrotesk-SemiBold mt-0.5 text-white`} numberOfLines={1}>
                    {value}
                </Text>
            </View>

            <Check size={20} color="#86efac" />
        </View>
    )

    return (
        <View style={[tw`flex-1 px-5.5 bg-[#2563eb]`, { paddingTop: insets.top + (isShortScreen ? 4 : 16), paddingBottom: insets.bottom + (isShortScreen ? 16 : 24) }]}
            onLayout={(e) => setSize({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height })}>
            {size && <WelcomeBackdrop width={size.width} height={size.height} wheel={null} />}

            {/* 72% of the width, smaller when a short screen leaves less room above the text */}
            <View style={tw`flex-1 items-center justify-center`} onLayout={(e) => setWheelArea(e.nativeEvent.layout.height)}>
                {size && wheelArea > 0 && <WheelLockIn type={rimType} size={Math.min(size.width * 0.72, wheelArea - 12)} />}
            </View>

            <Text style={tw`text-center text-[32px] leading-[34px] tracking-[-1.1px] font-HKGrotesk-Bold text-white`}>
                You're all set!
            </Text>
            <Text style={tw`mt-2 ${isShortScreen ? "mb-4" : "mb-6"} text-center text-sm font-HKGrotesk-Regular text-white/85`}>
                {APP.NAME} is connected and ready to manage your vehicle history.
            </Text>

            <SummaryRow
                icon={<Server size={20} color="white" />}
                title="Server"
                value={savedSettings?.serverURL ?? "Server connected"}
            />
            <SummaryRow
                icon={<Star size={20} color="white" />}
                title="Primary vehicle"
                value={isLoading ? "Loading vehicle..." : primaryVehicleName}
            />
            <SummaryRow
                icon={<Settings2 size={20} color="white" />}
                title="Preferences"
                value={`${preference[0].toUpperCase() + preference.slice(1)} · ${preferredDistanceMeasurement} · ${fuelUnit} · ${preferredCurrencySymbol}`}
            />

            <AnimatedPressable
                testID="onboarding-finish"
                disabled={isLoading}
                onPress={() => {
                    haptics.welcome()
                    analytics.onboardingCompleted()
                    finish()
                }}
                style={[tw`mt-3 h-14 w-full rounded-full bg-white flex-row items-center justify-center`, { opacity: isLoading ? 0.6 : 1, boxShadow: "0 12px 30px rgba(15,23,42,0.45)" }]}>
                {isLoading
                    ? <ActivityIndicator color="#1d4ed8" />
                    : <Text style={tw`text-base font-HKGrotesk-SemiBold text-[#1d4ed8]`}>Start logging</Text>}
            </AnimatedPressable>
        </View>
    )
}
