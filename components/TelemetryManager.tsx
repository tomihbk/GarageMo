import { useEffect } from "react"
import * as Crypto from "expo-crypto"
import * as Sentry from "@sentry/react-native"
import { usePostHog } from "posthog-react-native"

import GlobalStateStore from "~/stores/globalStateStore"
import ServerSettingsStore from "~/stores/serverSettingsStore"

export default function TelemetryManager() {
    const posthog = usePostHog()

    const {
        optInCrashReports,
        telemetryUserId,
        setTelemetryUserId,
    } = GlobalStateStore()
    const isDemo = ServerSettingsStore((state) => state.isDemo)

    // Keeps demo sessions apart from real usage in Sentry and PostHog. Re-run on opt-in: posthog.reset() drops it
    useEffect(() => {
        Sentry.setTag("demo", isDemo)
        posthog.register({ demo: isDemo })
    }, [isDemo, optInCrashReports, posthog])

    useEffect(() => {
        if (!optInCrashReports) {
            Sentry.setUser(null)

            posthog.optOut()
            posthog.reset()

            return
        }

        let userId = telemetryUserId

        if (!userId) {
            userId = Crypto.randomUUID()
            setTelemetryUserId(userId)
        }

        Sentry.setUser({
            id: userId,
        })

        posthog.optIn()
        posthog.identify(userId)
    }, [
        optInCrashReports,
        telemetryUserId,
        setTelemetryUserId,
        posthog,
    ])

    return null
}