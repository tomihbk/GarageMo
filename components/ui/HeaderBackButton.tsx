import React from "react"
import { Pressable } from "react-native"
import { router } from "expo-router"
import { ArrowLeft } from "lucide-react-native"
import { useTheme } from "~/hooks/useTheme"
import tw from "~/tw.config"

const HeaderBackButton = () => {
    const theme = useTheme()

    return (
        <Pressable hitSlop={10} accessibilityRole="button" accessibilityLabel="Back" onPress={() => router.back()} style={tw`w-9 h-9 items-center justify-center`}>
            <ArrowLeft size={24} color={theme.colors.text.primary} />
        </Pressable>
    )
}

export default HeaderBackButton
