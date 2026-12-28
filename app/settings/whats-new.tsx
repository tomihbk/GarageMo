import React from "react"
import WhatsNewList from "~/components/WhatsNewList"
import SettingsPage from "~/components/ui/SettingsPage"
import { WHATS_NEW } from "~/constants/whatsNew"

export default function WhatsNewPage() {
    return (
        <SettingsPage title="What's new?">
            <WhatsNewList entries={WHATS_NEW} />
        </SettingsPage>
    )
}
