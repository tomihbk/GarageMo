import React, { useState } from "react"
import { ScrollView, View, Text, Linking, Image } from "react-native"
import * as Updates from "expo-updates"
import { router } from "expo-router"
import { haptics } from "~/utils/Haptics"
import { useTheme } from "~/hooks/useTheme";
import tw from "~/tw.config"
import AnimatedPressable from "./Animations/AnimatedPressable";
import { APP, LUBELOGGER } from "~/constants/app"
import { MIN_SERVER_VERSION, TESTED_SERVER_VERSION } from "~/utils/VersionHandler"

const getBuildInfo = () => {
    // Dev clients report updates as enabled but with no update id, date or channel
    if (__DEV__) return "Development build"
    if (!Updates.isEnabled) return "Updates disabled"
    const channel = Updates.channel || "no channel"
    if (Updates.isEmbeddedLaunch || !Updates.updateId) return `Built-in · ${channel}`
    const date = Updates.createdAt?.toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) ?? "unknown date"
    return `Update ${Updates.updateId.slice(0, 8)} · ${date} · ${channel}`
}

export default function AboutScreen() {
    const theme = useTheme()
    const [showBuildInfo, setShowBuildInfo] = useState(false)
    return (
        <ScrollView style={tw`flex flex-col`}>
            {/* 1. This app */}
            <View style={tw`mb-3`}>
                <Image source={require('~/assets/icon.png')} style={tw`w-[100px] h-[100px] rounded-3xl m-auto`} resizeMode="contain" />
                <Text style={[tw`text-2xl font-HKGrotesk-Bold text-center`, { color: theme.colors.text.primary }]}>
                    {APP.NAME}
                </Text>
                {/* Hidden: long-press reveals which JS bundle runs, to confirm an OTA update arrived */}
                <Text
                    onLongPress={() => { haptics.tap(); setShowBuildInfo((shown) => !shown) }}
                    style={[tw`text-sm font-HKGrotesk-Regular text-center`, { color: theme.colors.text.secondary }]}>
                    Version {APP.VERSION}
                </Text>
                {showBuildInfo && (
                    <Text selectable style={[tw`text-xs font-HKGrotesk-Regular text-center`, { color: theme.colors.text.secondary }]}>
                        {getBuildInfo()}
                    </Text>
                )}
                <Text style={[tw`text-sm font-HKGrotesk-Regular mb-2 text-center`, { color: theme.colors.text.secondary }]}>
                    Works with LubeLogger {MIN_SERVER_VERSION} to {TESTED_SERVER_VERSION}
                </Text>
                <AnimatedPressable testID="about-whats-new" accessibilityRole="link" hitSlop={8} style={tw`self-center mb-3`} onPress={() => router.navigate("/settings/whats-new")}>
                    <Text style={[tw`text-base font-HKGrotesk-Regular underline`, { color: theme.colors.text.link }]}>{"What's new"}</Text>
                </AnimatedPressable>
                <Text style={[tw`text-base font-HKGrotesk-SemiBold leading-6 mb-2 text-center`, { color: theme.colors.text.primary }]}>
                    An independent mobile companion for your self-hosted LubeLogger server.
                </Text>
                <Text style={[tw`text-base font-HKGrotesk-Regular leading-6 mb-1`, { color: theme.colors.text.secondary }]}>
                    A beautifully crafted mobile experience for your vehicle maintenance.
                    It brings LubeLogger's powerful features to your phone in a modern, intuitive, mobile-first app.
                </Text>
            </View>
            <Text style={[tw`text-xl font-HKGrotesk-Bold mb-3`, { color: theme.colors.text.primary }]}>
                Using this app
            </Text>
            <Text style={[tw`text-base font-HKGrotesk-Regular leading-6 mb-3`, { color: theme.colors.text.secondary }]}>
                While LubeLogger provides excellent web-based tools, this app
                reimagines the entire experience from the ground up:
            </Text>

            <View style={[tw`rounded-xl p-4 mb-4`, { backgroundColor: theme.colors.background.subtle }]}>
                <View style={tw`mb-2`}>
                    <Text style={[tw`text-base font-HKGrotesk-Bold mb-1`, { color: theme.colors.text.primary }]}>
                        {"\u27E1"} Beautiful, Modern Design
                    </Text>
                    <Text style={[tw`text-sm font-HKGrotesk-Regular leading-5`, { color: theme.colors.text.secondary }]}>
                        Clean cards, smooth animations, and a carefully crafted color
                        palette that makes tracking maintenance actually enjoyable.
                    </Text>
                </View>

                <View style={tw`mb-2`}>
                    <Text style={[tw`text-base font-HKGrotesk-Bold mb-1`, { color: theme.colors.text.primary }]}>
                        {"\u27E1"} Native Mobile Experience
                    </Text>
                    <Text style={[tw`text-sm font-HKGrotesk-Regular leading-5`, { color: theme.colors.text.secondary }]}>
                        Built with React Native for true native performance. Smooth
                        scrolling, instant responses, and gestures that feel natural.
                    </Text>
                </View>

                <View style={tw`mb-2`}>
                    <Text style={[tw`text-base font-HKGrotesk-Bold mb-1`, { color: theme.colors.text.primary }]}>
                        {"\u27E1"} Optimized for Speed
                    </Text>
                    <Text style={[tw`text-sm font-HKGrotesk-Regular leading-5`, { color: theme.colors.text.secondary }]}>
                        Fast loading, efficient data handling, and smart caching mean
                        your vehicle data is always at your fingertips.
                    </Text>
                </View>

                <View>
                    <Text style={[tw`text-base font-HKGrotesk-Bold mb-1`, { color: theme.colors.text.primary }]}>
                        {"\u27E1"} Rich Visual Experience
                    </Text>
                    <Text style={[tw`text-sm font-HKGrotesk-Regular leading-5`, { color: theme.colors.text.secondary }]}>
                        Charts, graphs, and visual indicators that help you understand
                        your vehicle's health and maintenance patterns at a glance.
                    </Text>
                </View>
            </View>
            {/* How It Works */}
            <Text style={[tw`text-xl font-HKGrotesk-Bold mt-4 mb-3`, { color: theme.colors.text.primary }]}>
                How It Works
            </Text>
            <Text style={[tw`text-base font-HKGrotesk-Regular leading-6 mb-2`, { color: theme.colors.text.secondary }]}>
                This app connects directly to your self-hosted LubeLogger server:
            </Text>
            <View style={tw`pl-3 mb-4`}>
                <Text style={[tw`text-base font-HKGrotesk-Regular leading-6`, { color: theme.colors.text.secondary }]}>
                    1. Set up LubeLogger on your server (Windows, Linux, or Docker)
                </Text>
                <Text style={[tw`text-base font-HKGrotesk-Regular leading-6`, { color: theme.colors.text.secondary }]}>
                    2. Enter your server URL and credentials in this app
                </Text>
                <Text style={[tw`text-base font-HKGrotesk-Regular leading-6`, { color: theme.colors.text.secondary }]}>
                    3. Log fuel, services, repairs, taxes and reminders for your vehicles
                </Text>
                <Text style={[tw`text-base font-HKGrotesk-Regular leading-6`, { color: theme.colors.text.secondary }]}>
                    4. Everything you add is saved straight to your server
                </Text>
            </View>
            <Text style={[tw`text-sm font-HKGrotesk-Regular leading-5 mb-4`, { color: theme.colors.text.secondary }]}>
                Your vehicle data stays on your server—this app simply provides a better way
                to access and interact with it on your phone.
            </Text>

            {/* 2. Credit: LubeLogger is their project, kept clearly apart from this app */}
            <Text style={[tw`text-xl font-HKGrotesk-Bold mt-4 mb-3`, { color: theme.colors.text.primary }]}>
                Built for LubeLogger
            </Text>
            <Text style={[tw`text-base font-HKGrotesk-Regular leading-6 mb-3`, { color: theme.colors.text.secondary }]}>
                LubeLogger is the powerful, open-source backend that makes all of this
                possible. Created by Hargata Softworks, it's a self-hosted platform
                that replaces messy spreadsheets and scattered receipts with organized,
                collaborative vehicle maintenance tracking.
            </Text>
            <Text style={[tw`text-base font-HKGrotesk-Regular leading-6 mb-3`, { color: theme.colors.text.secondary }]}>
                LubeLogger is completely free and open-source, licensed under MIT for
                both personal and commercial use. No subscriptions and no cloud
                dependencies—just pure, self-hosted vehicle maintenance.
            </Text>
            <Text style={[tw`text-sm font-HKGrotesk-Regular leading-5 mb-3`, { color: theme.colors.text.primary }]}>
                If you love the ecosystem, consider supporting the LubeLogger project
                on Patreon or making a donation to help keep development going.
            </Text>
            <AnimatedPressable onPress={() => Linking.openURL(LUBELOGGER.GITHUB)}>
                <Text style={[tw`text-base font-HKGrotesk-Regular underline mb-2`, { color: theme.colors.text.link }]}>
                    LubeLogger on GitHub ↗
                </Text>
            </AnimatedPressable>

            {/* Important Note */}
            <View style={[tw`rounded-xl p-4 mb-4 mt-2`, { backgroundColor: theme.colors.status.remark }]}>
                <Text style={[tw`text-base font-HKGrotesk-Bold mb-2`, { color: theme.colors.text.primary }]}>
                    {"\u27C1"} Important Note
                </Text>
                <Text style={[tw`text-sm font-HKGrotesk-Regular leading-5`, { color: theme.colors.text.secondary }]}>
                    This mobile app is an independent project and not affiliated with or
                    endorsed by LubeLogger or Hargata Softworks. To track your own vehicles,
                    you need your own LubeLogger server; the demo lets you try the app without one.
                </Text>
            </View>

            {/* 3. Support: split by topic so app questions don't land at the LubeLogger maintainers */}
            <Text style={[tw`text-xl font-HKGrotesk-Bold mt-4 mb-3`, { color: theme.colors.text.primary }]}>Support</Text>
            <View style={tw`mb-4`}>
                <Text style={[tw`text-base font-HKGrotesk-SemiBold`, { color: theme.colors.text.primary }]}>Questions about this app</Text>
                <Text onPress={() => Linking.openURL(`mailto:${APP.SUPPORT_EMAIL}`)} style={[tw`text-base font-HKGrotesk-Regular underline`, { color: theme.colors.text.link }]}>
                    {APP.SUPPORT_EMAIL} ↗
                </Text>
                <Text onPress={() => Linking.openURL(APP.WEBSITE)} style={[tw`text-base font-HKGrotesk-Regular underline mb-3`, { color: theme.colors.text.link }]}>
                    {APP.NAME} website ↗
                </Text>
                <Text style={[tw`text-base font-HKGrotesk-SemiBold`, { color: theme.colors.text.primary }]}>Questions about your LubeLogger server</Text>
                <Text onPress={() => Linking.openURL(LUBELOGGER.DOCS)} style={[tw`text-base font-HKGrotesk-Regular underline`, { color: theme.colors.text.link }]}>
                    LubeLogger Documentation ↗
                </Text>
                <Text onPress={() => Linking.openURL(LUBELOGGER.GITHUB)} style={[tw`text-base font-HKGrotesk-Regular underline`, { color: theme.colors.text.link }]}>
                    LubeLogger on GitHub ↗
                </Text>
            </View>

            {/* Footer */}
            <View style={tw`items-center py-6 mb-4`}>
                <Text style={[tw`text-sm font-HKGrotesk-Regular mb-1`, { color: theme.colors.text.secondary }]}>
                    Made with ❤️ for vehicle enthusiasts
                </Text>
                <Text style={[tw`text-xs font-HKGrotesk-Regular`, { color: theme.colors.text.secondary }]}>
                    by Berinfo
                </Text>
            </View>
        </ScrollView>
    );
}