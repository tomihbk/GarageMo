import React from "react"
import { Image, ImageProps } from "react-native"
import ServerSettingsStore from "~/stores/serverSettingsStore"
import { getAuthHeaders } from "~/api/axios"

type Props = ImageProps & {
    uri: string
}

const AuthenticatedImage = ({ uri, ...attributs }: Props) => {
    const savedSettings = ServerSettingsStore().getSettings()

    return (
        <Image
            {...attributs}
            source={{ uri, headers: getAuthHeaders(savedSettings) }} />
    )
}

export default AuthenticatedImage
