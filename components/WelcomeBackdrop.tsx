import React from "react"
import { StyleSheet, View } from "react-native"
import { LinearGradient } from "expo-linear-gradient"
import Svg, { Defs, RadialGradient, Rect, Stop } from "react-native-svg"
import Rim, { RimType } from "~/components/Rim"

type WheelPlacement = { x: number, y: number, size: number }

type WelcomeBackdropProps = {
    width: number
    height: number
    // Centre and size (1 = tyre radius 200) on the 330×714 design. null: gradient only
    wheel?: WheelPlacement | null
    rimType?: RimType
}

// Brand gradient with glows and a wheel line art, laid out on a 330×714 design covering the screen
const WelcomeBackdrop = ({ width, height, wheel = { x: 240, y: 260, size: 1 }, rimType = "mesh" }: WelcomeBackdropProps) => {
    const scale = Math.max(width / 330, height / 714)

    const renderWheel = (placement: WheelPlacement) => {
        const centreX = (width - 330 * scale) / 2 + placement.x * scale
        const centreY = (height - 714 * scale) / 2 + placement.y * scale
        const tyreSize = 400 * placement.size * scale
        // Lines keep the same on-screen thickness whatever the wheel size
        return <Rim type={rimType} size={tyreSize} strokeWidth={2 / placement.size}
            style={{ position: "absolute", left: centreX - tyreSize / 2, top: centreY - tyreSize / 2 }} />
    }

    return (
        <View style={StyleSheet.absoluteFill} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            <LinearGradient colors={["#4f46e5", "#2563eb", "#1e40af"]} locations={[0, 0.55, 1]} style={StyleSheet.absoluteFill} />
            <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
                <Defs>
                    <RadialGradient id="violet" cx={width * 0.9} cy={height * 0.05} r={width * 0.7} gradientUnits="userSpaceOnUse">
                        <Stop offset="0" stopColor="#c4b5fd" stopOpacity={0.6} />
                        <Stop offset="0.6" stopColor="#c4b5fd" stopOpacity={0} />
                    </RadialGradient>
                    <RadialGradient id="sky" cx={0} cy={height * 0.5} r={width * 0.6} gradientUnits="userSpaceOnUse">
                        <Stop offset="0" stopColor="#60a5fa" stopOpacity={0.5} />
                        <Stop offset="0.65" stopColor="#60a5fa" stopOpacity={0} />
                    </RadialGradient>
                </Defs>
                <Rect width={width} height={height} fill="url(#violet)" />
                <Rect width={width} height={height} fill="url(#sky)" />
            </Svg>

            {wheel && renderWheel(wheel)}
        </View>
    )
}

export default WelcomeBackdrop
