import Axios from "axios"
import { usePostHog } from "posthog-react-native"

type Action = "create" | "update" | "delete"

// HTTP status of a failed request, or why there is none. Never the message: it can contain the server address
const failureStatus = (error: unknown) =>
  Axios.isAxiosError(error) ? error.response?.status ?? "network" : "unknown"

export const useAnalytics = () => {
  const posthog = usePostHog()

  return {
    onboardingStep(onboarding: string) {
      posthog.capture("onboarding_step", {
        onboarding_step: onboarding,
      })
    },

    onboardingCompleted() {
      posthog.capture("onboarding_completed")
    },

    demoStarted() {
      posthog.capture("demo_started")
    },

    demoExited() {
      posthog.capture("demo_exited")
    },

    vehicleAdded() {
      posthog.capture("vehicle_added")
    },

    vehicleUpdated() {
      posthog.capture("vehicle_updated")
    },

    vehicleDeleted() {
      posthog.capture("vehicle_deleted")
    },

    primaryVehicleChanged() {
      posthog.capture("primary_vehicle_changed")
    },

    recordCreated(recordType: string) {
      posthog.capture("record_created", {
        record_type: recordType,
      })
    },

    recordUpdated(recordType: string) {
      posthog.capture("record_updated", {
        record_type: recordType,
      })
    },

    recordDeleted(recordType: string) {
      posthog.capture("record_deleted", {
        record_type: recordType,
      })
    },

    recordTypeViewed(recordType: string) {
      posthog.capture("record_type_viewed", {
        record_type: recordType,
      })
    },

    recordActionFailed(recordType: string, action: Action, error: unknown) {
      posthog.capture("record_action_failed", {
        record_type: recordType,
        action,
        status: failureStatus(error),
      })
    },

    vehicleActionFailed(action: Action, error: unknown) {
      posthog.capture("vehicle_action_failed", {
        action,
        status: failureStatus(error),
      })
    },

    serverConnectionFailed(reason: "network" | "auth" | "not_found" | "http_error", status?: number) {
      posthog.capture("server_connection_failed", { reason, status: status ?? null })
    },

    settingChanged(settingType: string, newValue?: string | boolean) {
      posthog.capture("setting_changed", {
        setting_type: settingType,
        new_value: newValue ?? null,
      })
    },

    linkOpened(target: "about" | "licenses" | "github" | "rate_app" | "suggest_feature") {
      posthog.capture("link_opened", { target })
    },
  }
}
