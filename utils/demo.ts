import { getLocales } from "expo-localization"
import { queryClient } from "~/app/_layout"
import { getAllVehicles } from "~/api/vehicle-info"
import GlobalStateStore from "~/stores/globalStateStore"
import useOnboardingStore from "~/stores/onboardingStore"
import ServerSettingsStore from "~/stores/serverSettingsStore"

// Connects to the demo server and completes the setup with the demo data's units and the phone's currency
export const enterDemo = async () => {
  ServerSettingsStore.getState().startDemo()

  let vehicles
  try {
    vehicles = await getAllVehicles()
    if (!Array.isArray(vehicles)) throw new Error("Unexpected answer from the demo server")
  } catch (error) {
    ServerSettingsStore.getState().clearSettings()
    throw error
  }

  const globalState = GlobalStateStore.getState()
  globalState.setFavoriteCar(vehicles[0]?.id ?? 0)

  // The app doesn't convert units, and the demo data is entered in km and litres
  globalState.setPreferredDistanceMeasurement("km")
  globalState.setPreferredDLiquidMeasurement("L")
  globalState.setUseUSMPG(false)
  globalState.setUseUKMPG(false)
  globalState.setPreferredCurrencySymbol(getLocales()[0]?.currencyCode ?? "USD")

  const onboarding = useOnboardingStore.getState()
  onboarding.completeStep("server")
  onboarding.completeStep("favorite-vehicle")
  onboarding.completeStep("preferences")
  onboarding.finish()
}

// Drops all demo data and sends the user back to the server step of the setup
export const exitDemo = () => {
  ServerSettingsStore.getState().clearSettings()
  queryClient.clear()
  GlobalStateStore.getState().setFavoriteCar(0)

  const onboarding = useOnboardingStore.getState()
  onboarding.reset()
  onboarding.completeStep("index")
}
