import React from "react"
import { Stack } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { View, ScrollView, Text, ActivityIndicator } from 'react-native'
import tw from '~/tw.config'
import GroupActionButtons from "~/components/GroupActionButtons"
import FavoriteCarShowcase from "~/components/FavoriteCarShowcase"
import { useGetUserInfo } from "~/hooks/api"
import CapitalizeFirstLetter from "~/utils/StringCapitalizer"
import GlobalStateStore from '~/stores/globalStateStore'
import { useGetVehicle, useGetAllVehicles } from "~/hooks/api"
import ServerSettingsStore from "~/stores/serverSettingsStore"
import { DEMO_BANNER_INSET } from "~/components/DemoBanner"
import { getTabBarBottom } from "~/constants/app"
import NextReminderCard from "~/components/Cards/NextReminderCard"
import GreetingHeader from "~/components/GreetingHeader"
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context"
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs"
import AnimatedSection from "~/components/Animations/AnimatedSection"
import AnimatedPressable from "~/components/Animations/AnimatedPressable"
import { useTheme } from "~/hooks/useTheme"
import { queryClient } from "~/app/_layout"
import ServerCompatibility from "~/components/ServerCompatibility"
import DriveStatsRow from "~/components/DriveStatsRow"

export default function Home() {
  const { t } = useTranslation()
  const { favoriteCarId } = GlobalStateStore((state) => state)
  const { data: UserInfo } = useGetUserInfo()
  const { data: vehicleList } = useGetAllVehicles()
  const { data: vehicleData, isPending, isError, error, failureCount } = useGetVehicle(favoriteCarId)
  const { getSettings, isDemo } = ServerSettingsStore()
  const savedSettings = getSettings()
  const tabBarHeight = useBottomTabBarHeight()
  // The screen skips the bottom safe area, which the floating tab bar sits above
  const insets = useSafeAreaInsets()
  const theme = useTheme()

  // A deleted vehicle makes the server answer 500, like a crash: the vehicle list tells if it is really gone
  const isFavoriteMissing = !!vehicleList && !vehicleList.some((vehicle) => vehicle.id === favoriteCarId)
  const isVehicleEmpty = !isPending && !isError && !vehicleData?.[0]
  // Buttons and reminders only make sense for a loaded vehicle, otherwise they open a blank car detail
  const isVehicleFound = !isFavoriteMissing && !isPending && !isError && !isVehicleEmpty

  const vehicleWithoutStats = vehicleData?.[0]?.vehicleData ?? {}
  const vehicleWithStats = vehicleData?.[0] ?? {}

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={tw`flex-1`}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: getTabBarBottom(insets.bottom) + tabBarHeight + 30 + (isDemo ? DEMO_BANNER_INSET : 0) }}>
        {/* <Redirect href="/(tabs)/garage" /> */}
        <Stack.Screen options={{ title: 'Home', headerShown: false }} />
        <View style={tw`p-5 py-0`}>
          <AnimatedSection>
            <GreetingHeader brand={isVehicleFound ? vehicleWithoutStats.make : undefined} userName={isDemo ? "Demo" : savedSettings?.username && UserInfo?.username ? CapitalizeFirstLetter(UserInfo.username) : ""} />
            <ServerCompatibility onlyIssues />
          </AnimatedSection>

          <AnimatedSection delay={60}>
            {!isFavoriteMissing && isPending &&
              <View style={[tw`flex-row items-center gap-3 border p-4 rounded-lg mt-4`, { backgroundColor: theme.colors.background.subtle, borderColor: theme.colors.border.default }]}>
                <ActivityIndicator color={theme.colors.brand.primary} />
                <Text style={[tw`flex-1 font-HKGrotesk-Medium`, { color: theme.colors.text.primary }]}>
                  {failureCount > 0 ? "Your server is not responding, trying again..." : "Connecting to your server..."}
                </Text>
              </View>}

            {!isFavoriteMissing && isError &&
              <View>
                <View style={[tw`border p-4 rounded-lg mt-4`, { backgroundColor: theme.colors.status.danger + "40", borderColor: theme.colors.status.danger }]}>
                  {/* Axios reports no answer at all (offline, wrong network, server down) as "Network Error" */}
                  <Text style={[tw`font-HKGrotesk-SemiBold`, { color: theme.colors.text.primary }]}>{error.message === "Network Error" ? "Can't reach your server" : `Server error: ${error.message}`}</Text>
                  <Text style={[tw`font-HKGrotesk-Regular`, { color: theme.colors.text.primary }]}>
                    {error.message === "Network Error"
                      ? "Check your internet connection, and that this phone can reach the server (same network or VPN)."
                      : "Make sure the server is running and server settings have been correctly configured"}
                  </Text>
                </View>
                {/* Everything that failed is fetched again: vehicle, but also the user name of the greeting */}
                <AnimatedPressable onPress={() => queryClient.refetchQueries({ predicate: (query) => query.state.status === "error" })} style={tw`mb-4`}>
                  <Text style={[tw`mt-4 p-2 text-white font-HKGrotesk-Medium rounded-full text-base text-center`, { backgroundColor: theme.colors.brand.primary }]}>
                    Retry
                  </Text>
                </AnimatedPressable>
              </View>}

            {(isFavoriteMissing || isVehicleEmpty) &&
              <View style={[tw`border p-4 rounded-lg mt-4`, { backgroundColor: theme.colors.background.subtle, borderColor: theme.colors.border.default }]}>
                <Text style={[tw`font-HKGrotesk-SemiBold`, { color: theme.colors.text.primary }]}>Favorite vehicle not found</Text>
                <Text style={[tw`font-HKGrotesk-Regular`, { color: theme.colors.text.secondary }]}>Pick a new favorite with the heart in the Garage</Text>
              </View>}

            {isVehicleFound && <FavoriteCarShowcase Make={vehicleWithoutStats.make} Model={vehicleWithoutStats.model} PlateNumber={vehicleWithoutStats.licensePlate} Year={vehicleWithoutStats.year} CarPhotoUri={`${savedSettings?.serverURL}${vehicleWithoutStats.imageLocation}`} Mileage={vehicleWithStats.lastReportedOdometer} CarID={favoriteCarId} vehicleName={`${vehicleWithoutStats.make} ${vehicleWithoutStats.model}`} />}
          </AnimatedSection>

          {isVehicleFound &&
            <>
              {/* Engine hours aren't a distance */}
              {!vehicleWithoutStats.useHours && <DriveStatsRow carId={favoriteCarId} isElectric={!!vehicleWithoutStats.isElectric} />}

              <AnimatedSection delay={120}>
                <GroupActionButtons vehicleName={`${vehicleWithoutStats.make} ${vehicleWithoutStats.model}`} />
              </AnimatedSection>

              <AnimatedSection delay={180}>
                <View style={tw`-mt-3`}>
                  <NextReminderCard carId={favoriteCarId} />
                </View>
              </AnimatedSection>
            </>}
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}