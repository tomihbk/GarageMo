import React from "react"
import { View, Text, ScrollView, ActivityIndicator, Alert } from 'react-native'
import tw from '~/tw.config'
import { useTranslation } from "react-i18next"
import CarShowCase from "~/components/CarShowCase"
import { useGetAllVehicles, useServerSupports } from "~/hooks/api"
import { router } from "expo-router"
import { Plus } from "lucide-react-native"
import { VehicleInfo } from "~/api/index-records.types"
import { useTheme } from "~/hooks/useTheme"
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context"
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs"
import AnimatedPressable from "~/components/Animations/AnimatedPressable"
import AnimatedSection from "~/components/Animations/AnimatedSection"
import ServerSettingsStore from "~/stores/serverSettingsStore"
import { DEMO_BANNER_INSET } from "~/components/DemoBanner"
import { getTabBarBottom } from "~/constants/app"


export default function garage() {
  const { t } = useTranslation()
  const { data: vehicleList, isError, error, isLoading, refetch } = useGetAllVehicles()
  const theme = useTheme()
  const tabBarHeight = useBottomTabBarHeight()
  // The screen skips the bottom safe area, which the floating tab bar sits above
  const insets = useSafeAreaInsets()
  const serverURL = ServerSettingsStore((state) => state.settings?.serverURL)
  const isDemo = ServerSettingsStore((state) => state.isDemo)
  const { isSupported: canAddVehicle, serverVersion, minVersion } = useServerSupports("vehicleManagement")

  // Stays tappable on older servers so the user learns why it's dimmed
  const addVehicle = () => {
    if (canAddVehicle) return router.push("/vehicle-form")
    Alert.alert("Update your server", `Adding vehicles requires LubeLogger ${minVersion} or newer. Your server runs ${serverVersion}.`)
  }

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={tw`flex-1`}>

      <AnimatedSection>
        <View style={tw`px-5 mb-5 flex-row items-center justify-between`}>
          <Text style={[tw`text-2xl font-HKGrotesk-Black`, { color: theme.colors.text.primary }]} numberOfLines={1}>{t("Garage")}</Text>
          {canAddVehicle !== undefined &&
            <AnimatedPressable hitSlop={10} onPress={addVehicle}
              style={[tw`flex-row items-center pl-2.5 pr-3.5 py-1.5 rounded-full`, { backgroundColor: theme.colors.brand.primary, opacity: canAddVehicle ? 1 : 0.4 }]}>
              <Plus color="white" size={18} />
              <Text style={tw`ml-1 text-white font-HKGrotesk-SemiBold text-sm`}>Add</Text>
            </AnimatedPressable>}
        </View>
      </AnimatedSection>

      <View style={tw`flex-1 p-5 py-0`}>
        {isLoading && <AnimatedSection delay={60}><View style={tw`flex flex-col items-center justify-center`}>
          <Text style={[tw`text-lg font-HKGrotesk-Medium`, { color: theme.colors.text.primary }]}>Fetching data...</Text>
          <ActivityIndicator size="large" color={theme.colors.brand.primary} />
        </View></AnimatedSection>}

        {isError &&
          <AnimatedSection delay={60}>
            <View style={tw`w-full justify-center `}>
              <View style={[tw`border p-4 rounded-lg mb-4`, { backgroundColor: theme.colors.status.danger + "40", borderColor: theme.colors.status.danger }]}>
                <Text style={[tw`font-HKGrotesk-SemiBold`, { color: theme.colors.text.primary }]}>API Error : {error.message}</Text>
                <Text style={[tw`font-HKGrotesk-Regular`, { color: theme.colors.text.primary }]}>Make sure the server is running and server settings have been correctly configured</Text>
              </View>
              <AnimatedPressable onPress={() => refetch()} style={tw`mb-4`}>
                <Text style={[tw`mt-4 p-2 text-white font-HKGrotesk-Medium rounded-full text-base text-center`, { backgroundColor: theme.colors.brand.primary }]}>
                  Retry
                </Text>
              </AnimatedPressable>
            </View>
          </AnimatedSection>

          // TODO: Rework the lost connection logic 
        }
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: getTabBarBottom(insets.bottom) + tabBarHeight + 30 + (isDemo ? DEMO_BANNER_INSET : 0) }}>
          <View style={tw`flex flex-row flex-wrap`}>
            {!isError && vehicleList?.map((vehicle: VehicleInfo, index: number) => (
              <AnimatedSection
                key={vehicle.id}
                style={tw`w-full`}
                delay={60 + Math.min(index, 6) * 50}>
                <CarShowCase key={vehicle.id} Make={vehicle.make} Model={vehicle.model} PlateNumber={vehicle.licensePlate} Year={vehicle.year} CarPhotoUri={`${serverURL}${vehicle.imageLocation}`} carId={vehicle.id} vehicleName={`${vehicle.make} ${vehicle.model}`} />
              </AnimatedSection>
            ))}
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  )
}
