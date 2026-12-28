import React from "react"
import { Pressable, PressableProps } from "react-native"
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withSpring,
} from "react-native-reanimated"

const AnimatedPressableBase = Animated.createAnimatedComponent(Pressable)

// React Native can measure a button at its position before a scroll and drop the press as "finger left the button".
// Scrolling still cancels the press
const PRESS_RETENTION = { top: 2000, bottom: 2000, left: 20, right: 20 }

interface AnimatedPressableProps extends PressableProps {
    scaleTo?: number
}

const AnimatedPressable = ({
    children,
    scaleTo = 0.97,
    style,
    onPressIn,
    onPressOut,
    ...props
}: AnimatedPressableProps) => {
    const scale = useSharedValue(1)

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
    }))

    return (
        <AnimatedPressableBase
            pressRetentionOffset={PRESS_RETENTION}
            {...props}
            style={[style, animatedStyle]}
            onPressIn={(event) => {
                scale.value = withSpring(scaleTo, {
                    damping: 18,
                    stiffness: 250,
                })

                onPressIn?.(event)
            }}
            onPressOut={(event) => {
                scale.value = withSpring(1, {
                    damping: 18,
                    stiffness: 250,
                })
                onPressOut?.(event)
            }}>
            {children}
        </AnimatedPressableBase>
    )
}

export default AnimatedPressable