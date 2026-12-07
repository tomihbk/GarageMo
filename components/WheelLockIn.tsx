import React, { useCallback, useEffect, useMemo, useRef } from "react"
import { Pressable, StyleSheet } from "react-native"
import Svg, { Circle, G, Path } from "react-native-svg"
import Animated, {
    cancelAnimation, Easing, SharedValue, useAnimatedProps, useAnimatedStyle, useReducedMotion, useSharedValue,
    withDelay, withRepeat, withSequence, withTiming,
} from "react-native-reanimated"
import { P, RimType, spokePath } from "~/components/Rim"
import { haptics } from "~/utils/Haptics"

const AnimatedCircle = Animated.createAnimatedComponent(Circle)
const AnimatedPath = Animated.createAnimatedComponent(Path)

const VIEWBOX = "-240 -240 480 480"
const RING_LENGTH = 1169 // ≈ 2π·186
const CHECK_LENGTH = 90
const NUT_STAGGER = 150
const NUT_DURATION = 280
const NUT_ORDER = [0, 2, 4, 1, 3] // Star pattern, like tightening a real wheel
const NUTS_TOTAL = NUT_STAGGER * (NUT_ORDER.length - 1) + NUT_DURATION

const white = { stroke: "white", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", fill: "none" } as const
const rays = Array.from({ length: 12 }, (_, i) => `M${P(214, i * 30)}L${P(i % 2 === 0 ? 236 : 228, i * 30)}`).join("")

// One lug nut: fades in and shrinks onto its stud, in its turn of the star order
const LugNut = ({ index, progress }: { index: number, progress: SharedValue<number> }) => {
    const [cx, cy] = P(26, index * 72).split(" ").map(Number)
    const start = NUT_ORDER.indexOf(index) * NUT_STAGGER
    const animatedProps = useAnimatedProps(() => {
        const t = Math.min(Math.max((progress.value * NUTS_TOTAL - start) / NUT_DURATION, 0), 1)
        const eased = 1 - Math.pow(1 - t, 3)
        return { r: 7 * (2.2 - 1.2 * eased), opacity: eased }
    })
    return <AnimatedCircle cx={cx} cy={cy} fill="white" animatedProps={animatedProps} />
}

// "Wheel locked in": spin-down, calliper ring closes, nuts tighten, cap clicks on, check draws, then a slow idle spin
const WheelLockIn = ({ type, size }: { type: RimType, size: number }) => {
    const reduceMotion = useReducedMotion()
    const spokes = useMemo(() => spokePath(type).join(""), [type])
    // Thicker lines when drawn small (short screens), so they don't fade to hairlines
    const line = { ...white, strokeWidth: 2 * Math.max(1, 240 / size) }

    const spin = useSharedValue(-900)
    const ringOffset = useSharedValue(960)
    const nuts = useSharedValue(0)
    const cap = useSharedValue(0)
    const checkOffset = useSharedValue(CHECK_LENGTH)
    const burst = useSharedValue(0)
    const lockedIn = useRef<ReturnType<typeof setTimeout>>(undefined)

    const play = useCallback(() => {
        [spin, ringOffset, nuts, cap, checkOffset, burst].forEach((value) => cancelAnimation(value))
        clearTimeout(lockedIn.current)
        if (reduceMotion) {
            haptics.success()
            spin.value = 0
            ringOffset.value = 0
            nuts.value = 1
            cap.value = 1
            checkOffset.value = 0
            burst.value = 1
            return
        }
        spin.value = -900
        ringOffset.value = 960
        nuts.value = 0
        cap.value = 0
        checkOffset.value = CHECK_LENGTH
        burst.value = 0

        spin.value = withSequence(
            withTiming(0, { duration: 1600, easing: Easing.bezier(0.12, 0.7, 0.25, 1) }),
            withDelay(2000, withRepeat(withTiming(360, { duration: 40000, easing: Easing.linear }), -1, false)),
        )
        ringOffset.value = withDelay(1300, withTiming(0, { duration: 1100, easing: Easing.bezier(0.5, 0, 0.2, 1) }))
        nuts.value = withDelay(2450, withTiming(1, { duration: NUTS_TOTAL, easing: Easing.linear }))
        cap.value = withDelay(3250, withTiming(1, { duration: 450, easing: Easing.bezier(0.3, 1.6, 0.5, 1) }))
        checkOffset.value = withDelay(3600, withTiming(0, { duration: 350, easing: Easing.out(Easing.cubic) }))
        burst.value = withDelay(3600, withTiming(1, { duration: 900, easing: Easing.linear }))
        // Felt as the check mark starts drawing
        lockedIn.current = setTimeout(haptics.success, 3600)
    }, [reduceMotion])

    useEffect(() => {
        play()
        return () => {
            [spin, ringOffset, nuts, cap, checkOffset, burst].forEach((value) => cancelAnimation(value))
            clearTimeout(lockedIn.current)
        }
    }, [play])

    // Every layer is a square view or svg centred on the wheel's 0,0, so rotating and scaling them never wobbles
    const spinStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${spin.value}deg` }] }))
    const raysStyle = useAnimatedStyle(() => {
        const t = burst.value
        return {
            opacity: t < 0.4 ? t / 0.4 : 1 - 0.45 * (t - 0.4) / 0.6,
            transform: [{ scale: 0.7 + 0.3 * (1 - Math.pow(1 - t, 3)) }],
        }
    })
    const ringProps = useAnimatedProps(() => ({ strokeDashoffset: ringOffset.value }))
    const capProps = useAnimatedProps(() => ({ r: 46 * (0.4 + 0.6 * cap.value), opacity: Math.min(cap.value * 2, 1) }))
    const checkProps = useAnimatedProps(() => ({ strokeDashoffset: checkOffset.value }))

    return (
        <Pressable onPress={__DEV__ ? play : undefined} accessible={false} style={{ width: size, height: size }}
            accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            <Animated.View style={[StyleSheet.absoluteFill, raysStyle]}>
                <Svg width="100%" height="100%" viewBox={VIEWBOX}>
                    <Path d={rays} {...line} opacity={0.7} />
                </Svg>
            </Animated.View>

            <Svg style={StyleSheet.absoluteFill} viewBox={VIEWBOX}>
                <G opacity={0.6} {...line}>
                    <Circle r={200} fill="none" />
                    <Circle r={186} fill="none" strokeDasharray="3 9" />
                    <Circle r={150} fill="none" />
                    <Circle r={140} fill="none" strokeOpacity={0.6} />
                </G>
                {/* Starts where the calliper sits on the welcome wheel */}
                <G transform="rotate(-146)">
                    <AnimatedCircle r={186} stroke="#fdba74" strokeWidth={7} strokeLinecap="round" fill="none"
                        strokeDasharray={RING_LENGTH} animatedProps={ringProps} />
                </G>
            </Svg>

            <Animated.View style={[StyleSheet.absoluteFill, spinStyle]}>
                <Svg width="100%" height="100%" viewBox={VIEWBOX}>
                    <G opacity={0.6} {...line}>
                        <Path d={spokes} fill="none" />
                        <Circle r={40} fill="none" />
                    </G>
                    {[0, 1, 2, 3, 4].map((index) => <LugNut key={index} index={index} progress={nuts} />)}
                </Svg>
            </Animated.View>

            <Svg style={StyleSheet.absoluteFill} viewBox={VIEWBOX}>
                <AnimatedCircle fill="white" animatedProps={capProps} />
                <AnimatedPath d="M-20 2 L-6 16 L22 -14" stroke="#2563eb" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round"
                    fill="none" strokeDasharray={CHECK_LENGTH} animatedProps={checkProps} />
            </Svg>
        </Pressable>
    )
}

export default WheelLockIn
