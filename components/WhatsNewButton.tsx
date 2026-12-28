import React, { useEffect, useState } from "react"
import { Modal, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native"
import { Megaphone } from "lucide-react-native"
import Animated, { FadeOut, SlideInDown, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSequence, withTiming, ZoomIn } from "react-native-reanimated"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import AnimatedPressable from "~/components/Animations/AnimatedPressable"
import WhatsNewList from "~/components/WhatsNewList"
import { LATEST_WHATS_NEW_ID, WHATS_NEW } from "~/constants/whatsNew"
import { useTheme } from "~/hooks/useTheme"
import useWhatsNewStore from "~/stores/whatsNewStore"
import tw from "~/tw.config"

const WhatsNewIcon = ({ onPress }: { onPress: () => void }) => {
    const theme = useTheme()
    const reduceMotion = useReducedMotion()
    const rotation = useSharedValue(0)

    useEffect(() => {
        if (reduceMotion) return
        rotation.value = withDelay(900, withSequence(...[-14, 12, -8, 5, 0].map((angle) => withTiming(angle, { duration: 110 }))))
    }, [])

    const wiggle = useAnimatedStyle(() => ({ transform: [{ rotate: `${rotation.value}deg` }] }))

    return (
        <Animated.View entering={ZoomIn.delay(400).duration(300)} exiting={FadeOut.duration(250)}>
            <AnimatedPressable testID="whats-new-button" accessibilityRole="button" accessibilityLabel="What's new" onPress={onPress}
                style={[tw`w-11 h-11 rounded-full items-center justify-center`, { backgroundColor: theme.colors.brand.primary + "1A" }]}>
                <Animated.View style={wiggle}>
                    <Megaphone size={22} color={theme.colors.brand.primary} />
                </Animated.View>
                <View style={[tw`absolute top-0 right-0 w-3 h-3 rounded-full border-2`, { backgroundColor: theme.colors.status.danger, borderColor: theme.colors.background.default }]} />
            </AnimatedPressable>
        </Animated.View>
    )
}

// Shows only while there is something unread. Older entries stay in Settings > About
const WhatsNewButton = () => {
    const theme = useTheme()
    const insets = useSafeAreaInsets()
    const { height } = useWindowDimensions()
    const { lastSeenId, markAllSeen } = useWhatsNewStore()
    const [open, setOpen] = useState(false)
    // Kept from the first render: the list must not empty while the popup fades out
    const [unread] = useState(() => WHATS_NEW.filter((entry) => entry.id > lastSeenId))

    // Marked on close, so the icon is seen leaving instead of vanishing behind the popup
    const close = () => {
        setOpen(false)
        markAllSeen()
    }

    return (
        <>
            {lastSeenId < LATEST_WHATS_NEW_ID && <WhatsNewIcon onPress={() => setOpen(true)} />}
            <Modal visible={open} transparent statusBarTranslucent navigationBarTranslucent animationType="fade" onRequestClose={close}>
                <View style={tw`flex-1 justify-end`}>
                    <Pressable style={[StyleSheet.absoluteFill, tw`bg-black/50`]} onPress={close} accessibilityRole="button" accessibilityLabel="Close" />
                    <Animated.View entering={SlideInDown.duration(300)}
                        style={[tw`rounded-t-3xl px-5 pt-6`, { maxHeight: height * 0.8, paddingBottom: insets.bottom + 16, backgroundColor: theme.colors.background.default }]}>
                        <Text style={[tw`text-2xl font-HKGrotesk-Bold mb-2`, { color: theme.colors.text.primary }]}>{"What's new?"}</Text>
                        <ScrollView style={tw`shrink grow-0`} showsVerticalScrollIndicator={false}>
                            <WhatsNewList entries={unread} />
                        </ScrollView>
                        <AnimatedPressable testID="whats-new-close" accessibilityRole="button" onPress={close}
                            style={[tw`h-12 rounded-full items-center justify-center`, { backgroundColor: theme.colors.brand.primary }]}>
                            <Text style={tw`text-base font-HKGrotesk-SemiBold text-white`}>Got it</Text>
                        </AnimatedPressable>
                    </Animated.View>
                </View>
            </Modal>
        </>
    )
}

export default WhatsNewButton
