import React, { useEffect } from "react"
import { Stack } from "expo-router"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { KeyboardController, KeyboardProvider } from "react-native-keyboard-controller"
import * as Sentry from "@sentry/react-native"
import { Platform } from "react-native"
import useThemeStore from "~/stores/themeStore"
import { APP } from "~/constants/app"
import ErrorFallback from "~/components/ErrorFallback"
import { PostHogProvider, PostHogSurveyProvider } from "posthog-react-native"
import TelemetryManager from "~/components/TelemetryManager"
import GlobalStateStore from "~/stores/globalStateStore"
import useOnboardingStore, { CURRENT_SETUP_VERSION } from "~/stores/onboardingStore"

export const queryClient = new QueryClient({ defaultOptions: { queries: { retry: 1 } } })

Sentry.init({
  dsn: "https://3ddb7d96c7ee4b67b6a3ae86e0d11b03@o4512006388121600.ingest.de.sentry.io/4512006390415440",
  sendDefaultPii: false,
  beforeSend(event) {
    return GlobalStateStore.getState().optInCrashReports
      ? event
      : null
  },

  beforeBreadcrumb(breadcrumb) {
    if (!GlobalStateStore.getState().optInCrashReports) return null

    // Console output can contain record contents, so it never leaves the device
    if (breadcrumb.category === "console") return null

    // Keep only the endpoint path: drop the server origin (self-hosted URL/IP) and query (vehicle IDs)
    if ((breadcrumb.category === "xhr" || breadcrumb.category === "fetch") && typeof breadcrumb.data?.url === "string") {
      breadcrumb.data.url = breadcrumb.data.url.replace(/^[a-z]+:\/\/[^/]+/i, "").split("?")[0]
    }

    return breadcrumb
  },
})

Sentry.setTag("platform", Platform.OS)
Sentry.setTag("app_version", APP.VERSION)

export default Sentry.wrap(function RootLayout() {
  const { colorScheme } = useThemeStore()
  const setupComplete = useOnboardingStore((state) => state.setupVersion >= CURRENT_SETUP_VERSION)
  const optInCrashReports = GlobalStateStore((state) => state.optInCrashReports)

  useEffect(() => {
    KeyboardController.preload()
  }, [])

  useEffect(() => {
    Sentry.setTag("theme", colorScheme)
  }, [colorScheme])

  return (
    <Sentry.ErrorBoundary fallback={<ErrorFallback />}>
      <PostHogProvider
        apiKey={process.env.EXPO_PUBLIC_POSTHOG_KEY!}
        options={{
          host: process.env.EXPO_PUBLIC_POSTHOG_HOST,
        }}>
        {/* Surveys are set up in PostHog; none pops up over onboarding or with diagnostics off */}
        <PostHogSurveyProvider autoPresentSurveys={setupComplete && optInCrashReports} androidKeyboardBehavior="padding">
          <KeyboardProvider>
            <QueryClientProvider client={queryClient}>
              <TelemetryManager />
              <Stack screenOptions={{ headerShown: false }}>
                <Stack.Screen name="(onboarding)" />
                <Stack.Screen name="(tabs)" />

                <Stack.Screen
                  name="car-detail"
                  options={{
                    animation: "fade",
                  }} />

                <Stack.Screen
                  name="new-record/[id]"
                  options={{
                    animation: "fade",
                  }} />

                <Stack.Screen
                  name="update-record/[id]"
                  options={{
                    animation: "slide_from_bottom",
                  }} />

                <Stack.Screen
                  name="vehicle-form"
                  options={{
                    animation: "slide_from_bottom",
                  }} />

              </Stack>
            </QueryClientProvider>
          </KeyboardProvider>
        </PostHogSurveyProvider>
      </PostHogProvider>
    </Sentry.ErrorBoundary>
  )
})
