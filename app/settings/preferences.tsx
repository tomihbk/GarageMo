import React from "react"
import { Text, View } from "react-native"
import AnimatedPressable from "~/components/Animations/AnimatedPressable"
import CurrencySelector from "~/components/CurrencySelector"
import ModernSwitch from "~/components/ModernSwitch"
import SettingsPage from "~/components/ui/SettingsPage"
import { useTheme } from "~/hooks/useTheme"
import GlobalStateStore, { FuelUnit, selectFuelUnit } from "~/stores/globalStateStore"
import tw from "~/tw.config"
import { useAnalytics } from "~/utils/Analytics"

const FUEL_UNITS: { unit: FuelUnit, label: string }[] = [
  { unit: "liters", label: "L" },
  { unit: "us-gallons", label: "US gal" },
  { unit: "uk-gallons", label: "UK gal" },
]

export default function PreferencesPage() {
    const theme = useTheme()
    const analytics = useAnalytics()
    const { preferredDistanceMeasurement, setPreferredDistanceMeasurement, setFuelUnit, setOptInCrashReports, optInCrashReports, preferredCurrencySymbol, hapticsEnabled, setHapticsEnabled } = GlobalStateStore((state) => state)
    const fuelUnit = GlobalStateStore(selectFuelUnit)

    return (
        <SettingsPage title="User Preferences">
            <View style={tw`flex flex-row items-center justify-between px-4 py-2`}>
              <Text style={[tw`text-base font-HKGrotesk-Regular `, { color: theme.colors.text.primary }]}>Use Miles</Text>
              <ModernSwitch
                onValueChange={(val) => {
                  setPreferredDistanceMeasurement(val ? "mi" : "km")
                  analytics.settingChanged("distance_measurement", val ? "mi" : "km")
                }}
                value={preferredDistanceMeasurement === "mi"}
                //activeColor={"#2563eb"}
                activeColor={theme.colors.brand.primary}
              />
            </View>
            <View style={tw`flex flex-row items-center justify-between px-4 py-2`}>
              <Text style={[tw`text-base font-HKGrotesk-Regular`, { color: theme.colors.text.primary }]}>Fuel volume</Text>
              <View style={[tw`flex-row rounded-full border p-0.5`, { borderColor: theme.colors.border.default }]}>
                {FUEL_UNITS.map(({ unit, label }) => (
                  <AnimatedPressable key={unit} onPress={() => {
                    setFuelUnit(unit)
                    analytics.settingChanged("fuel_unit", unit)
                  }} style={[tw`rounded-full px-3 py-1.5`, fuelUnit === unit && { backgroundColor: theme.colors.brand.primary + "99" }]}>
                    <Text style={[tw`text-sm font-HKGrotesk-Medium`, { color: fuelUnit === unit ? "white" : theme.colors.text.primary }]}>{label}</Text>
                  </AnimatedPressable>
                ))}
              </View>
            </View>
            <View style={tw`flex flex-row items-center justify-between px-4 py-2`}>
              <Text style={[tw`text-base font-HKGrotesk-Regular`, { color: theme.colors.text.primary }]}>Currency</Text>
              <CurrencySelector savedCurrencyCode={preferredCurrencySymbol} />
            </View>

            <View style={tw`flex flex-row items-center justify-between px-4 py-2`}>
              <Text style={[tw`text-base font-HKGrotesk-Regular`, { color: theme.colors.text.primary }]}>Haptic feedback</Text>
              <ModernSwitch
                onValueChange={(val) => {
                  setHapticsEnabled(val)
                  analytics.settingChanged("haptics", val)
                }}
                value={hapticsEnabled}
                activeColor={theme.colors.brand.primary}
              />
            </View>

            <View style={tw`flex flex-row items-center justify-between px-4 py-2`}>
              <Text style={[tw`text-base font-HKGrotesk-Regular`, { color: theme.colors.text.primary }]}>Opt-in Crash log</Text>
              <ModernSwitch
                onValueChange={() => {
                  setOptInCrashReports(!optInCrashReports)
                  analytics.settingChanged("crash_reports", !optInCrashReports)
                }}
                value={!!optInCrashReports}
                activeColor={"#2563eb"}
              />
            </View>
        </SettingsPage>
    )
}
