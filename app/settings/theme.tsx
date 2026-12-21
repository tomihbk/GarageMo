import React from "react"
import { router } from "expo-router"
import ThemeSetting from "~/components/ThemeSettings"
import SettingsPage from "~/components/ui/SettingsPage"
import useThemeStore from "~/stores/themeStore"

export default function ThemePage() {
    const { preference, setColorScheme } = useThemeStore()

    return (
        <SettingsPage title="Theme Settings">
            <ThemeSetting colorSchemeStore={preference} setColorSchemeStore={setColorScheme} onClose={() => router.back()} />
        </SettingsPage>
    )
}
