import React, { useEffect, useMemo } from "react"
import { View, ViewStyle } from "react-native"
import Svg, { Circle, G, Path } from "react-native-svg"
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from "react-native-reanimated"

export const RIM_TYPES = ["mesh", "twin", "y", "contour", "star", "dial", "piece"] as const
export type RimType = typeof RIM_TYPES[number]

// Polar point with 0° pointing up, clockwise
export const P = (r: number, deg: number) => {
    const a = (deg - 90) * Math.PI / 180
    return `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`
}
const line = (...points: string[]) => `M${points.join("L")}`
const quad = (from: string, ctrl: string, to: string) => `M${from}Q${ctrl} ${to}`
const circle = (centre: string, r: number) => {
    const [x, y] = centre.split(" ").map(Number)
    return `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0`
}
const repeat = (count: number, draw: (a: number) => string[]) => Array.from({ length: count }, (_, i) => draw(i * 360 / count)).flat()

// The only part that differs between rim types, as one path
export const spokePath = (type: RimType) => {
    switch (type) {
        case "mesh":
            return repeat(10, (a) => [line(P(42, a), P(140, a + 32)), line(P(42, a), P(140, a - 32))])
        case "twin":
            return repeat(5, (a) => [-9, 9].flatMap((o) => [
                line(P(42, a + 0.9 * o - 3), P(140, a + o - 3)),
                line(P(42, a + 0.9 * o + 3), P(140, a + o + 3)),
            ]))
        case "y":
            return repeat(5, (a) => [
                line(P(42, a - 5), P(88, a - 4), P(140, a - 20)),
                line(P(140, a - 9), P(96, a), P(140, a + 9)),
                line(P(140, a + 20), P(88, a + 4), P(42, a + 5)),
            ])
        case "contour":
            return repeat(5, (a) => [
                quad(P(42, a - 9), P(95, a - 8), P(140, a - 15)),
                quad(P(140, a + 15), P(95, a + 8), P(42, a + 9)),
                line(P(52, a), P(130, a)),
            ])
        case "star":
            return repeat(5, (a) => [`M${P(40, a - 14)}L${P(134, a - 9)}A134 134 0 0 1 ${P(134, a + 9)}L${P(40, a + 14)}`])
        case "dial":
            return [...repeat(8, (a) => [circle(P(95, a), 27)]), circle("0 0", 58)]
        case "piece":
            return [
                ...repeat(8, (a) => [line(P(42, a - 6), P(132, a - 4)), line(P(42, a + 6), P(132, a + 4))]),
                circle("0 0", 132),
                ...repeat(24, (a) => [circle(P(144, a), 2.2)]),
            ]
    }
}

const lugNuts = repeat(5, (a) => [circle(P(24, a), 2)]).join("")
const stroke = { stroke: "white", strokeLinecap: "round", strokeLinejoin: "round", fill: "none" } as const

type RimProps = {
    type: RimType
    // On-screen diameter of the tyre: lines draw just past it
    size: number
    spin?: boolean
    strokeWidth?: number
    style?: ViewStyle
}

// Wheel line art centred at 0,0 with a tyre radius of 200. Spokes, hub and lug nuts turn; the calliper doesn't
const Rim = ({ type, size, spin = true, strokeWidth = 2, style }: RimProps) => {
    const reduceMotion = useReducedMotion()
    const rotation = useSharedValue(0)
    const spokes = useMemo(() => spokePath(type).join(""), [type])

    useEffect(() => {
        if (!spin || reduceMotion) return
        rotation.value = withRepeat(withTiming(rotation.value + 360, { duration: 30000, easing: Easing.linear }), -1, false)
        return () => cancelAnimation(rotation)
    }, [spin, reduceMotion])

    // The drawing is centred in a square view, so the view's centre is the wheel's 0,0
    const spinStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${rotation.value}deg` }] }))
    const pad = 200 + strokeWidth * 1.5
    const viewBox = `${-pad} ${-pad} ${pad * 2} ${pad * 2}`
    const box = size * pad / 200
    const boxStyle = { position: "absolute" as const, width: box, height: box, left: (size - box) / 2, top: (size - box) / 2 }

    return (
        <View style={[{ width: size, height: size }, style]} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            {/* The calliper stays at full opacity: at 60% over blue the orange turns grey */}
            <Svg style={boxStyle} viewBox={viewBox}>
                <G opacity={0.6} {...stroke} strokeWidth={strokeWidth}>
                    <Circle r={200} fill="none" />
                    <Circle r={186} fill="none" strokeDasharray="3 9" />
                    <Circle r={150} fill="none" />
                    <Circle r={140} fill="none" strokeOpacity={0.6} />
                </G>
                <Path d="M-122 -88 A150 150 0 0 1 -40 -144" stroke="#fdba74" strokeWidth={strokeWidth * 3} strokeLinecap="round" fill="none" />
            </Svg>

            <Animated.View style={[boxStyle, spinStyle]}>
                <Svg width="100%" height="100%" viewBox={viewBox}>
                    <G opacity={0.6} {...stroke} strokeWidth={strokeWidth}>
                        <Path d={spokes} fill="none" />
                        <Circle r={40} fill="none" />
                        <Circle r={12} fill="none" />
                        <Path d={lugNuts} fill="none" />
                    </G>
                </Svg>
            </Animated.View>
        </View>
    )
}

export default Rim
