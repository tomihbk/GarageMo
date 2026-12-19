import React from "react"
import { Redirect, Stack, Tabs } from "expo-router"
import { Home, Warehouse, Settings } from 'lucide-react-native'
import { View } from 'react-native'
import "../../i18n/i18n.config"
import useThemeStore from "~/stores/themeStore"
import tw from "~/tw.config"
import { useDeviceContext } from "twrnc"
import { useTheme } from "~/hooks/useTheme"
import useOnboardingStore, { CURRENT_SETUP_VERSION } from "~/stores/onboardingStore"
import DemoBanner from "~/components/DemoBanner"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { TAB_BAR, getTabBarBottom } from "~/constants/app"

export default function TabLayout() {
  const globalStoreThemeColor = useThemeStore((color) => color.colorScheme)
  const { colorScheme: colorSchemeStore } = useThemeStore()
  const theme = useTheme()
  const insets = useSafeAreaInsets()

  const { setupVersion, steps } = useOnboardingStore()
  const setupComplete = setupVersion >= CURRENT_SETUP_VERSION

  useDeviceContext(tw, {
    observeDeviceColorSchemeChanges: false,
    initialColorScheme: globalStoreThemeColor,
  })

  if (!setupComplete) {
    if (!steps.index) return <Redirect href="/(onboarding)" />
    if (!steps.server) return <Redirect href="/(onboarding)/server" />
    if (!steps["favorite-vehicle"]) return <Redirect href="/(onboarding)/favorite-vehicle" />
    if (!steps.preferences) return <Redirect href="/(onboarding)/preferences" />

    return <Redirect href="/(onboarding)/finish" />
  }

  return (
    <>
      <Stack.Screen options={{
        statusBarStyle: colorSchemeStore == 'light' ? 'dark' : 'light',
        contentStyle: {
          backgroundColor: theme.colors.background.default, // Deap layer of UI that was overbleeding when transitioning between pages
        }
      }} />
      <Tabs
        screenOptions={{
          // tabBarActiveTintColor: '#000',
          // tabBarInactiveTintColor: '#fff',
          animation: "shift",
          sceneStyle: { backgroundColor: theme.colors.background.default }, // Body background color colorSchemeStore == 'light' ? '#fafafa' : '#121212'
          headerShown: false,
          // Floating pill: screens scroll underneath it. Dark mode has no shadow to lift it, so a thin border outlines it
          tabBarBackground: () =>
            <View
              style={[tw`h-full rounded-full shadow-md shadow-slate-900/50`,
              { elevation: colorSchemeStore === 'light' ? 6 : 0, backgroundColor: theme.colors.surface.card, borderWidth: colorSchemeStore === 'dark' ? 1 : 0, borderColor: theme.colors.border.default }]} />,
          tabBarStyle: {
            position: 'absolute',
            bottom: getTabBarBottom(insets.bottom),
            marginHorizontal: 32,
            height: TAB_BAR.HEIGHT,
            paddingBottom: 0,
            shadowColor: 'transparent',
            borderColor: 'transparent',
            borderTopWidth: 0,
            borderWidth: 0,
            elevation: 0,
          },
          // React Navigation pins icon and label to the top inside a 28px icon box: centre them so top and bottom gaps match
          tabBarItemStyle: { margin: 4, borderRadius: 999, overflow: 'hidden', justifyContent: 'center' },
          tabBarIconStyle: { height: TAB_BAR.ICON },
          tabBarActiveBackgroundColor: theme.colors.brand.primary + '1A',
          tabBarLabelStyle: {
            fontFamily: "HankenGrotesk-Bold",
            fontSize: TAB_BAR.LABEL,
            marginTop: 2,
          }
        }}>
        <Tabs.Screen
          name="index"
          options={{
            title: "Home",
            tabBarIcon: ({ color }) => <Home size={TAB_BAR.ICON} color={color} />,
          }} />
        <Tabs.Screen
          name="garage"
          options={{
            title: "Garage",
            tabBarIcon: ({ color }) => <Warehouse size={TAB_BAR.ICON} color={color} />,
          }} />
        <Tabs.Screen
          name="settings"
          options={{
            title: "Settings",
            tabBarIcon: ({ color }) => <Settings size={TAB_BAR.ICON} color={color} />,
          }} />
      </Tabs>
      <DemoBanner />
    </>
  )
}