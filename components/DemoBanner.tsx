import React from "react"
import { Alert, Text, View } from "react-native"
import { FlaskConical, LogOut } from "lucide-react-native"

import AnimatedPressable from "~/components/Animations/AnimatedPressable"
import { useTheme } from "~/hooks/useTheme"
import ServerSettingsStore from "~/stores/serverSettingsStore"
import tw from "~/tw.config"
import { useAnalytics } from "~/utils/Analytics"
import { exitDemo } from "~/utils/demo"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { TAB_BAR, getTabBarBottom } from "~/constants/app"

// Extra bottom padding for tab screens so their last content isn't hidden behind the banner
export const DEMO_BANNER_INSET = 52

export const useExitDemo = () => {
    const analytics = useAnalytics()

    return () => Alert.alert(
        "Leave the demo?",
        "You'll connect your own LubeLogger server next.",
        [
            { text: "Cancel", style: "cancel" },
            {
                text: "Leave demo", onPress: () => {
                    analytics.demoExited()
                    exitDemo()
                },
            },
        ],
    )
}

export default function DemoBanner() {
    const theme = useTheme()
    const isDemo = ServerSettingsStore((state) => state.isDemo)
    const confirmExit = useExitDemo()
    const insets = useSafeAreaInsets()

    if (!isDemo) return null

    return (
        <AnimatedPressable
            onPress={confirmExit}
            style={[
                tw`absolute left-8 right-8 rounded-full px-4 py-2.5 flex-row items-center`,
                // Just above the floating tab bar
                { bottom: getTabBarBottom(insets.bottom) + TAB_BAR.HEIGHT + 8, backgroundColor: theme.colors.brand.primary },
            ]}>
            <FlaskConical size={16} color="white" />

            <Text style={tw`flex-1 text-white text-sm font-HKGrotesk-Medium ml-2`} numberOfLines={1}>
                Demo version running...
            </Text>

            <View style={tw`flex-row items-center`}>
                <Text style={tw`text-white text-sm font-HKGrotesk-Bold mr-1`}>Exit demo</Text>
                <LogOut size={16} color="white" />
            </View>
        </AnimatedPressable>
    )
}
