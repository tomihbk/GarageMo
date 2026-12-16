import React, { useEffect, useState } from "react"
import { Image, Linking, Pressable, Text, View } from "react-native"
import { Href, router } from "expo-router"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import useOnboardingStore from "~/stores/onboardingStore"
import useWelcomeRimStore from "~/stores/welcomeRimStore"
import tw from "~/tw.config"
import { APP, LUBELOGGER } from "~/constants/app"
import AnimatedPressable from "~/components/Animations/AnimatedPressable"
import WelcomeBackdrop from "~/components/WelcomeBackdrop"
import { RIM_TYPES, RimType } from "~/components/Rim"
import { useAnalytics } from "~/utils/Analytics"
import { haptics } from "~/utils/Haptics"

// A brand moment: the same bright screen in light and dark themes
export default function WelcomeScreen() {
    const insets = useSafeAreaInsets()
    const { completeStep } = useOnboardingStore()
    const analytics = useAnalytics()
    const [size, setSize] = useState<{ width: number, height: number } | null>(null)
    // Seen once after install, so a random pick per mount is enough
    const [rimType, setRimType] = useState<RimType>(() => RIM_TYPES[Math.floor(Math.random() * RIM_TYPES.length)])
    // Dev only: long-press the logo to preview every rim
    const nextRim = () => setRimType((type) => RIM_TYPES[(RIM_TYPES.indexOf(type) + 1) % RIM_TYPES.length])
    // The finish screen locks in the same rim
    const setWelcomeRim = useWelcomeRimStore((state) => state.setRimType)
    useEffect(() => setWelcomeRim(rimType), [rimType])

    const handleGetStarted = () => {
        haptics.tap()
        completeStep("index")
        analytics.onboardingStep("onboarding_begun")
        router.push("/(onboarding)/server" as Href)
    }

    return (
        <View style={[tw`flex-1 bg-[#2563eb]`, { paddingTop: insets.top + 30, paddingBottom: insets.bottom + 24 }]}
            onLayout={(e) => setSize({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height })}>
            {/* Short screens (18:9 and wider) crop the design's top and bottom: lower and shrink the wheel to clear the logo and headline */}
            {size && <WelcomeBackdrop width={size.width} height={size.height} rimType={rimType}
                wheel={size.height / size.width < 2.1 ? { x: 230, y: 293, size: 0.68 } : undefined} />}

            <Pressable onLongPress={__DEV__ ? nextRim : undefined} style={tw`flex-row items-center ml-6.5 self-start`}>
                <Image source={require("~/assets/icon.png")} style={tw`w-9 h-9 rounded-[10px] border border-white/60`} />
                <Text style={tw`ml-2.5 text-[24px] tracking-[-0.5px] font-HKGrotesk-Bold text-white`}>{APP.NAME}</Text>
            </Pressable>

            <View style={tw`flex-1`} />

            <View style={tw`px-5.5`}>
                <Text style={tw`text-[32px] leading-[34px] tracking-[-1.1px] font-HKGrotesk-Bold text-white`}>
                    Built for people who look after their cars.
                </Text>
                <Text style={tw`mt-2 text-sm font-HKGrotesk-Regular text-white/85`}>
                    Fuel, services and repairs, synced with your{" "}
                    <Text onPress={() => Linking.openURL(LUBELOGGER.WEBSITE)} style={tw`underline text-white`}>LubeLogger</Text>
                    {" "}server.
                </Text>

                <AnimatedPressable testID="onboarding-get-started" onPress={handleGetStarted}
                    style={[tw`mt-5.5 h-14 w-full rounded-full bg-white items-center justify-center`, { boxShadow: "0 12px 30px rgba(15,23,42,0.45)" }]}>
                    <Text style={tw`text-base font-HKGrotesk-SemiBold text-[#1d4ed8]`}>Get started</Text>
                </AnimatedPressable>
            </View>
        </View>
    )
}
