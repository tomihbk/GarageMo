import React, { useMemo } from "react"
import { View, Text } from "react-native"
import WhatsNewButton from "~/components/WhatsNewButton"
import { useTheme } from "~/hooks/useTheme"
import tw from "~/tw.config"

type Props = {
    brand?: string
    userName: string
}

const getTimeOfDay = () => {
    const hour = new Date().getHours()
    if (hour < 12) return "morning"
    if (hour < 18) return "afternoon"
    return "evening"
}

const getGreeting = (time: string) => {
    switch (time) {
        case "morning":
            return "Good morning"
        case "afternoon":
            return "Good afternoon"
        default:
            return "Good evening"
    }
}

const phrasesByTime = {
    morning: [
        (brand?: string) => `Your ${brand || "car"} is ready to start the day 🚗`,
        () => "Fresh start, let’s go",
    ],
    afternoon: [
        (brand?: string) => `Your ${brand || "car"} is still going strong 💪`,
        () => "Ready for another drive?",
    ],
    evening: [
        (brand?: string) => `Your ${brand || "car"} had a good run today 👌`,
        () => "Parked and proud",
    ],
}

const GreetingHeader = ({ brand, userName }: Props) => {
    const timeOfDay = getTimeOfDay()
    const theme = useTheme()

    // Pick the phrase once, but fill in the brand on every render so a new favorite car shows up
    const pickPhrase = useMemo(() => {
        const options = phrasesByTime[timeOfDay]
        return options[Math.floor(Math.random() * options.length)]
    }, [])
    const phrase = pickPhrase(brand)

    return (
        <View style={tw`mb-4 flex-row items-center`}>
            <View style={tw`flex-1`}>
                <Text style={[tw`text-xl font-HKGrotesk-Bold`, { color: theme.colors.text.primary }]}>
                    {getGreeting(timeOfDay)}{userName ? `, ${userName}` : ""}
                </Text>
                <Text style={[tw`text-sm font-HKGrotesk-Regular`, { color: theme.colors.text.secondary }]}>{brand ? phrase : " "}</Text>
            </View>
            <WhatsNewButton />
        </View>
    )
}

export default GreetingHeader