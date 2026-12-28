import React from "react"
import { Text, View } from "react-native"
import type { WhatsNewEntry } from "~/constants/whatsNew"
import { useTheme } from "~/hooks/useTheme"
import tw from "~/tw.config"

// The time keeps the day local: a bare date is read as UTC and can show the day before
const FormatReleaseDate = (date: string) => new Date(`${date}T00:00:00`).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })

const WhatsNewList = ({ entries }: { entries: WhatsNewEntry[] }) => {
    const theme = useTheme()

    return entries.map((entry) => (
        <View key={entry.id} style={tw`mb-4`}>
            <Text style={[tw`text-sm font-HKGrotesk-Regular mb-2`, { color: theme.colors.text.secondary }]}>{FormatReleaseDate(entry.date)}</Text>
            {entry.features.map((feature) => (
                <View key={feature.title} style={[tw`rounded-xl p-4 mb-2`, { backgroundColor: theme.colors.background.subtle }]}>
                    <Text style={[tw`text-base font-HKGrotesk-SemiBold mb-1`, { color: theme.colors.text.primary }]}>{feature.title}</Text>
                    <Text style={[tw`text-sm font-HKGrotesk-Regular leading-5`, { color: theme.colors.text.secondary }]}>{feature.description}</Text>
                </View>
            ))}
        </View>
    ))
}

export default WhatsNewList
