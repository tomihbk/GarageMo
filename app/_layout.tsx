import React, { useEffect } from "react"
import { Stack } from "expo-router"
import { MutationCache, QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { KeyboardController, KeyboardProvider } from "react-native-keyboard-controller"
import * as Sentry from "@sentry/react-native"
import { Platform } from "react-native"
import useThemeStore from "~/stores/themeStore"
import { APP } from "~/constants/app"
import ErrorFallback from "~/components/ErrorFallback"
import { PostHogProvider } from "posthog-react-native"
import TelemetryManager from "~/components/TelemetryManager"
import HeaderBackButton from "~/components/ui/HeaderBackButton"
import GlobalStateStore from "~/stores/globalStateStore"
import { haptics } from "~/utils/Haptics"
import { recordKeys, VEHICLE_KEY } from "~/hooks/api/queryKeys"

// Every add, edit and delete of a record or vehicle is a mutation. Edits are routine, so their hooks set silentSuccess; a failure always vibrates.
// Any record can carry a mileage, and the server derives each vehicle's last odometer from them, so vehicle data and last odometers are refreshed after every change
export const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1 } },
  mutationCache: new MutationCache({
    onSuccess: (_data, _variables, _context, mutation) => {
      if (!mutation.meta?.silentSuccess) haptics.success()
      queryClient.invalidateQueries({ queryKey: [VEHICLE_KEY] })
      queryClient.invalidateQueries({ queryKey: [recordKeys.odometer.root, "last"] })
    },
    onError: haptics.error,
  }),
})

// On iOS 26 the native back button dies after its first use when the previous screen has no native header.
// Fixed in react-native-screens 4.17, Expo SDK 54 ships 4.16: https://github.com/software-mansion/react-native-screens/issues/3294
const IOS_BACK_BUTTON = Platform.OS === "ios" ? { headerLeft: () => <HeaderBackButton /> } : {}

const SENTRY_DSN = process.env.EXPO_PUBLIC_SENTRY_DSN

// Builds without a DSN (forks) never start Sentry; its other calls are then no-ops
if (SENTRY_DSN) Sentry.init({
  dsn: SENTRY_DSN,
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
        <KeyboardProvider>
          <QueryClientProvider client={queryClient}>
            <TelemetryManager />
            <Stack screenOptions={{ headerShown: false }}>
              <Stack.Screen name="(onboarding)" />
              <Stack.Screen name="(tabs)" />

              <Stack.Screen
                name="car-detail/[id]"
                options={{
                  animation: "fade",
                }} />

              <Stack.Screen
                name="new-record/[id]"
                options={{
                  animation: "fade",
                  ...IOS_BACK_BUTTON,
                }} />

              <Stack.Screen
                name="update-record/[id]"
                options={{
                  animation: "slide_from_bottom",
                  ...IOS_BACK_BUTTON,
                }} />

              <Stack.Screen
                name="vehicle-form"
                options={{
                  animation: "slide_from_bottom",
                  ...IOS_BACK_BUTTON,
                }} />

              {["theme", "preferences", "about", "licenses", "whats-new"].map((page) =>
                <Stack.Screen key={page} name={`settings/${page}`} options={{ animation: "slide_from_right" }} />)}

            </Stack>
          </QueryClientProvider>
        </KeyboardProvider>
      </PostHogProvider>
    </Sentry.ErrorBoundary>
  )
})
