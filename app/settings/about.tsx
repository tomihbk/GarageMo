import React from "react"
import AboutScreen from "~/components/AboutPage"
import SettingsPage from "~/components/ui/SettingsPage"

export default function AboutPage() {
    return (
        <SettingsPage title="About">
            <AboutScreen />
        </SettingsPage>
    )
}
