import React from "react"
import { View, Text, StyleSheet, ImageProps } from "react-native"
import { ImageOff } from "lucide-react-native"
import tw from "~/tw.config"
import AuthenticatedImage from "./AuthenticatedImage"
import { useTheme } from "~/hooks/useTheme"

// LubeLogger serves this "No Image" picture for vehicles without one, which looks like an app failure
const SERVER_DEFAULT_IMAGE = "/defaults/noimage.png"

type Props = ImageProps & {
    uri: string
}

const VehicleImage = ({ uri, ...attributs }: Props) => {
    const theme = useTheme()

    if (!uri.endsWith(SERVER_DEFAULT_IMAGE)) return <AuthenticatedImage uri={uri} {...attributs} />

    return (
        <View style={[StyleSheet.absoluteFill, tw`items-center pt-10 px-8`, { backgroundColor: theme.colors.border.default }]}>
            <ImageOff size={26} color={theme.colors.text.secondary} />
            <Text style={[tw`mt-2 text-sm text-center font-HKGrotesk-Medium`, { color: theme.colors.text.secondary }]}>
                Add a picture from your LubeLogger server
            </Text>
        </View>
    )
}

export default VehicleImage
