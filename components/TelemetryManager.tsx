import { useEffect } from "react"
import * as Crypto from "expo-crypto"
import * as Sentry from "@sentry/react-native"
import { usePostHog } from "posthog-react-native"

import GlobalStateStore from "~/stores/globalStateStore"
import ServerSettingsStore from "~/stores/serverSettingsStore"
// Not from ~/hooks/api: that index imports app/_layout, which imports this file
import { useServerVersion } from "~/hooks/api/use-get-serverversion"

export default function TelemetryManager() {
    const posthog = usePostHog()

    const {
        optInCrashReports,
        telemetryUserId,
        setTelemetryUserId,
    } = GlobalStateStore()
    const isDemo = ServerSettingsStore((state) => state.isDemo)
    const hasServer = ServerSettingsStore((state) => !!state.settings)
    const { data: serverVersion } = useServerVersion(hasServer)
    const version = serverVersion?.currentVersion

    // Keeps demo sessions and development builds apart from real usage, and groups issues by LubeLogger version.
    // Re-run on opt-in: posthog.reset() drops registered properties
    useEffect(() => {
        Sentry.setTag("demo", isDemo)
        Sentry.setTag("server_version", version)
        posthog.register({ demo: isDemo, environment: __DEV__ ? "development" : "production" })
        if (version) posthog.register({ server_version: version })
        else posthog.unregister("server_version")
    }, [isDemo, version, optInCrashReports, posthog])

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