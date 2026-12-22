import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"
import { zustandStorage } from "./zustandStorage"
import { phoneCurrency } from "~/constants/currencies"

export type FuelUnit = "liters" | "us-gallons" | "uk-gallons"

interface GlobalStateStoreProp {
  favoriteCarId: number
  selectedTabName: string
  preferredCurrencySymbol: string
  preferredDistanceMeasurement: string
  preferredLiquidMeasurement: string
  isUseUSMPG: boolean
  isUseUKMPG: boolean
  isFuelCostPerUnit: boolean
  optInCrashReports: boolean
  hapticsEnabled: boolean
  telemetryUserId: string | null,
  setFavoriteCar: (carId: number) => void
  setSelectedTabName: (lastSelectedTab: string) => void
  setPreferredCurrencySymbol: (currencyISO4217Symbol: string) => void
  setPreferredDistanceMeasurement: (kmOrMiles: "km" | "mi") => void
  setPreferredDLiquidMeasurement: (LOrGal: string) => void
  setUseUSMPG: (useUSMPG: boolean) => void
  setUseUKMPG: (useUKMPG: boolean) => void
  setFuelUnit: (unit: FuelUnit) => void
  setFuelCostPerUnit: (isPerUnit: boolean) => void
  setOptInCrashReports: (optInCrashReports: boolean) => void
  setHapticsEnabled: (hapticsEnabled: boolean) => void
  setTelemetryUserId: (telemetryUserId: string | null) => void
}

const GlobalStateStore = create<GlobalStateStoreProp>()(
  persist(
    (set) => ({
      favoriteCarId: 1,
      isInteractedWithForms: false,
      selectedTabName: "home",
      preferredCurrencySymbol: phoneCurrency(),
      preferredDistanceMeasurement: "km",
      preferredLiquidMeasurement: "L",
      isUseUSMPG: false,
      isUseUKMPG: false,
      isFuelCostPerUnit: false,
      optInCrashReports: true,
      hapticsEnabled: true,
      telemetryUserId: null,
      setFavoriteCar: (carId) => set(() => ({ favoriteCarId: carId })),
      setPreferredCurrencySymbol: (currencyISO4217Symbol) =>
        set(() => ({ preferredCurrencySymbol: currencyISO4217Symbol })),
      setPreferredDistanceMeasurement: (kmOrMiles) =>
        set(() => ({ preferredDistanceMeasurement: kmOrMiles })),
      setPreferredDLiquidMeasurement: (LOrGal) =>
        set(() => ({ preferredLiquidMeasurement: LOrGal })),
      setSelectedTabName: (lastSelectedTab) =>
        set(() => ({ selectedTabName: lastSelectedTab })),
      setUseUSMPG: (useUSMPG) => set(() => ({ isUseUSMPG: useUSMPG })),
      setUseUKMPG: (useUKMPG) => set(() => ({ isUseUKMPG: useUKMPG })),
      setFuelUnit: (unit) => set(() => ({
        preferredLiquidMeasurement: unit === "liters" ? "L" : "gal",
        isUseUSMPG: unit === "us-gallons",
        isUseUKMPG: unit === "uk-gallons",
      })),
      setFuelCostPerUnit: (isPerUnit) => set(() => ({ isFuelCostPerUnit: isPerUnit })),
      setTelemetryUserId: (telemetryUserId: string | null) => set(() => ({ telemetryUserId })),
      setOptInCrashReports: (optInCrashReports) =>
        set(() => ({ optInCrashReports })),
      setHapticsEnabled: (hapticsEnabled) => set(() => ({ hapticsEnabled })),
    }),

    {
      name: "global-state-storage", // name of item in the persist store - must be unique
      storage: createJSONStorage(() => zustandStorage),
    },
  ),
)

export const selectFuelUnit = (state: GlobalStateStoreProp): FuelUnit =>
  state.preferredLiquidMeasurement === "L" ? "liters" : state.isUseUKMPG ? "uk-gallons" : "us-gallons"

export default GlobalStateStore
