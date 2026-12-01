import React from "react"
import { View, Text } from "react-native"
import tw from "~/tw.config"
import { useTheme } from "~/hooks/useTheme"
import { useServerVersion } from "~/hooks/api"
import { GetServerCompatibility } from "~/utils/VersionHandler"

type Props = {
    onlyIssues?: boolean
}

const ServerCompatibility = ({ onlyIssues = false }: Props) => {
    const theme = useTheme()
    const { data: serverVersion } = useServerVersion()

    if (!serverVersion?.currentVersion) return null

    const compatibility = GetServerCompatibility(serverVersion.currentVersion)
    const isIssue = compatibility.status === "unsupported" || compatibility.status === "knownIssue"
    if (onlyIssues && !isIssue) return null

    const color = isIssue
        ? theme.colors.status.danger
        : compatibility.status === "untested" ? theme.colors.brand.primary : theme.colors.status.successful

    return (
        <View style={[tw`mb-4 p-3 flex-row items-start rounded-md border`, { backgroundColor: color + "20", borderColor: color + "40" }]}>
            <View style={[tw`w-3 h-3 rounded-full mr-3 mt-1`, { backgroundColor: color }]} />
            <View style={tw`flex-1`}>
                <Text style={[tw`font-HKGrotesk-SemiBold`, { color: theme.colors.text.primary }]}>
                    Your server runs LubeLogger v{serverVersion.currentVersion}
                </Text>
                <Text style={[tw`font-HKGrotesk-Regular text-sm`, { color: theme.colors.text.secondary }]}>
                    {compatibility.message}
                </Text>
            </View>
        </View>
    )
}

export default ServerCompatibility
