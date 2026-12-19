import React, { ReactNode } from "react"
import { Pressable, ScrollView, Text, View } from "react-native"
import { router, Stack } from "expo-router"
import { ArrowLeft } from "lucide-react-native"
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context"
import { useTheme } from "~/hooks/useTheme"
import useThemeStore from "~/stores/themeStore"
import tw from "~/tw.config"

const SettingsPage = ({ title, children }: { title: string, children: ReactNode }) => {
    const theme = useTheme()
    const insets = useSafeAreaInsets()
    const { colorScheme } = useThemeStore()

    return (
        <SafeAreaView edges={["top", "left", "right"]} style={[tw`flex-1`, { backgroundColor: theme.colors.background.default }]}>
            <Stack.Screen options={{ statusBarStyle: colorScheme === "light" ? "dark" : "light" }} />
            <View style={tw`flex-row items-center h-14`}>
                <Pressable hitSlop={10} accessibilityRole="button" accessibilityLabel="Navigate up" onPress={() => router.back()} style={tw`w-14 h-14 items-center justify-center`}>
                    <ArrowLeft size={24} color={theme.colors.text.primary} />
                </Pressable>
                <Text style={[tw`flex-1 ml-2 mr-5 text-xl font-HKGrotesk-Medium`, { color: theme.colors.text.primary }]} numberOfLines={1}>{title}</Text>
            </View>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[tw`px-5 pt-2`, { paddingBottom: insets.bottom + 20 }]}>
                {children}
            </ScrollView>
        </SafeAreaView>
    )
}

export default SettingsPage
