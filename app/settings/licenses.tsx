import React from "react"
import LicensesScreen from "~/components/LicencePage"
import SettingsPage from "~/components/ui/SettingsPage"

export default function LicensesPage() {
    return (
        <SettingsPage title="Licenses">
            <LicensesScreen />
        </SettingsPage>
    )
}
