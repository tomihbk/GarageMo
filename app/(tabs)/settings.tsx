import React, { useState } from "react"
import { router } from "expo-router"
import { useTranslation } from "react-i18next"
import { View, Text, ScrollView, Modal, Platform, Linking, Keyboard } from "react-native"
import tw from "~/tw.config"
import i18n from "~/i18n/i18n.config"
import { Palette, ArrowRight, Languages, BadgeInfo, Scale, Settings2, Server, GitBranch, ArrowLeft, ShieldCheck, LogOut } from 'lucide-react-native'
import useThemeStore from "~/stores/themeStore"
import SettingRow from "~/components/SettingRow"
import GlobalStateStore from "~/stores/globalStateStore"
import { Flag } from "~/assets/flags/"
import ServerSettings from "~/components/ServerSettings"
import ServerCompatibility from "~/components/ServerCompatibility"
import { useTheme } from "~/hooks/useTheme"
import ServerSettingsStore from "~/stores/serverSettingsStore"
import useOnboardingStore from "~/stores/onboardingStore"
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context"
import { KeyboardAwareScrollView } from "react-native-keyboard-controller"
import ModalSafeArea from "~/components/ui/ModalSafeArea"
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs"
import AnimatedPressable from "~/components/Animations/AnimatedPressable"
import AnimatedSection from "~/components/Animations/AnimatedSection"
import { useAnalytics } from "~/utils/Analytics"
import { APP } from "~/constants/app"
import { DEMO_BANNER_INSET, useExitDemo } from "~/components/DemoBanner"
import { getTabBarBottom } from "~/constants/app"

// Language picker is not part of the MVP (translations incomplete): set to true to bring it back
const SHOW_LANGUAGE_PICKER = false
// The app's own repository is still private: set to true once it is open source
const SHOW_GITHUB_REPO = true

const RATE_URL = Platform.OS === "ios" ? APP.APP_STORE_REVIEW : APP.PLAY_STORE

const Settings = () => {
  const { t } = useTranslation()
  const theme = useTheme()

  const tabBarHeight = useBottomTabBarHeight()
  // The screen skips the bottom safe area, which the floating tab bar sits above
  const insets = useSafeAreaInsets()
  const analytics = useAnalytics()
  const isDemo = ServerSettingsStore((state) => state.isDemo)
  const confirmExitDemo = useExitDemo()


  const languageData: Record<string, string> = {
    en: "English",
    fr: "French",
    es: "Spanish",
    de: "German",
  }

  const [modalLanguageVisible, setModalLanguageVisibile] = useState(false)
  const [modalServerVisible, setModalServerVisible] = useState(false)

  const resetAppSetup = () => {
    useOnboardingStore.getState().reset()
    ServerSettingsStore.getState().clearSettings()
    GlobalStateStore.getState().setFavoriteCar(0)
    GlobalStateStore.getState().setPreferredCurrencySymbol("USD")
    GlobalStateStore.getState().setPreferredDistanceMeasurement("km")
    GlobalStateStore.getState().setPreferredDLiquidMeasurement("L")
    GlobalStateStore.getState().setUseUSMPG(false)
    GlobalStateStore.getState().setUseUKMPG(false)
    useThemeStore.getState().setColorScheme("system")
  }

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={tw`flex-1`}>
      <AnimatedSection>
        <Text style={[tw`w-5/12 text-2xl font-HKGrotesk-Black px-5 mb-3`, { color: theme.colors.text.primary }]}>{t("Settings")}</Text>
      </AnimatedSection>
      <ScrollView showsVerticalScrollIndicator={false} style={tw`px-5`} contentContainerStyle={{ paddingBottom: getTabBarBottom(insets.bottom) + tabBarHeight + 30 + (isDemo ? DEMO_BANNER_INSET : 0) }}>

        <AnimatedSection delay={60}>
          <Text style={[tw`font-HKGrotesk-Regular mb-1`, { color: theme.colors.text.primary }]}>Personalisation</Text>
          <View style={[tw`flex flex-col border rounded-2xl`, { backgroundColor: theme.colors.background.subtle, borderColor: theme.colors.brand.primary + "60" }]}>
            <SettingRow
              icon={<Palette size={20} color={theme.colors.text.primary} />}
              label="Theme"
              onPress={() => router.navigate("/settings/theme")}
              color={theme.colors.text.primary}>
              <ArrowRight size={20} color={theme.colors.text.primary} />
            </SettingRow>

            {SHOW_LANGUAGE_PICKER && <SettingRow
              icon={<Languages size={20} color={theme.colors.text.primary} />}
              label="Language"
              onPress={() => setModalLanguageVisibile(!modalLanguageVisible)}
              color={theme.colors.text.primary}>
              <ArrowRight size={20} color={theme.colors.text.primary} />
              <Modal
                animationType="slide"
                visible={modalLanguageVisible}
                hardwareAccelerated={true}
                onRequestClose={() => {
                  setModalLanguageVisibile(!modalLanguageVisible)
                }}>
                <ModalSafeArea style={[tw`flex flex-col p-5 h-full`, { backgroundColor: theme.colors.background.default }]}>
                  <View style={tw`flex flex-row flex-wrap justify-between items-start`}>
                    <ArrowLeft color={theme.colors.text.primary} style={tw`w-full p-4 pl-0`}
                      onPress={() => { setModalLanguageVisibile(!modalLanguageVisible) }} />
                    <Text style={[tw`text-2xl mb-5 w-5/6 font-HKGrotesk-Bold`, { color: theme.colors.text.primary }]} numberOfLines={1}>Language Settings</Text>
                  </View>
                  <ScrollView showsVerticalScrollIndicator={false}>
                    {Object.keys(i18n.services.resourceStore.data)
                      .map((lang) => (
                        <SettingRow
                          key={lang}
                          icon={Flag(lang, { width: 40 })}
                          label={languageData[lang]}
                          onPress={() => {
                            i18n.changeLanguage(lang)
                            analytics.settingChanged("language", lang)
                            setModalLanguageVisibile(!modalLanguageVisible)
                          }}
                          color={i18n.language == lang ? "#2563eb" : "#a6cdff"}
                          style={tw.style(
                            i18n.language === lang
                              ? "border-2 py-7 mb-4"
                              : "py-7 mb-4",
                            { backgroundColor: theme.colors.background.subtle, borderColor: theme.colors.brand.primary }
                          )}
                        />
                      ))}
                  </ScrollView>
                </ModalSafeArea>
              </Modal>
            </SettingRow>}
          </View>
        </AnimatedSection>

        <AnimatedSection delay={120}>
          <Text style={[tw`font-HKGrotesk-Regular mt-4 mb-1`, { color: theme.colors.text.primary }]}>Preferences</Text>
          <View style={[tw`flex flex-col border rounded-2xl`, { backgroundColor: theme.colors.background.subtle, borderColor: theme.colors.brand.primary + "60" }]}>

            <SettingRow
              icon={<Settings2 size={20} color={theme.colors.text.primary} />}
              label="App Preferences"
              onPress={() => router.navigate("/settings/preferences")}
              color={theme.colors.text.primary}>
              <ArrowRight size={20} color={theme.colors.text.primary} />
            </SettingRow>


            {isDemo ? <SettingRow
              icon={<LogOut size={20} color={theme.colors.text.primary} />}
              label="Exit Demo App"
              onPress={confirmExitDemo}
              color={theme.colors.text.primary}>
              <ArrowRight size={20} color={theme.colors.text.primary} />
            </SettingRow> : <SettingRow
              icon={<Server size={20} color={theme.colors.text.primary} />}
              label="Server Settings"
              onPress={() => setModalServerVisible(!modalServerVisible)}
              color={theme.colors.text.primary}>
              <ArrowRight size={20} color={theme.colors.text.primary} />
              <Modal
                animationType="slide"
                visible={modalServerVisible}
                hardwareAccelerated={true}
                // Some phones send back to the modal instead of closing the keyboard first
                onRequestClose={() => Keyboard.isVisible() ? Keyboard.dismiss() : setModalServerVisible(false)}>

                <ModalSafeArea edges={["top", "left", "right"]} style={[tw`flex flex-col px-5 h-full`, { backgroundColor: theme.colors.background.default }]}>
                  <View style={tw`flex-row items-center h-14 -mx-5 mb-2`}>
                    <AnimatedPressable hitSlop={10} accessibilityLabel="Navigate up" onPress={() => setModalServerVisible(false)} style={tw`w-14 h-14 items-center justify-center`}>
                      <ArrowLeft size={24} color={theme.colors.text.primary} />
                    </AnimatedPressable>
                    <Text style={[tw`flex-1 ml-2 mr-5 text-xl font-HKGrotesk-Medium`, { color: theme.colors.text.primary }]} numberOfLines={1}>Server Settings</Text>
                  </View>
                  {/* Lets the fields scroll above the keyboard, down to Save */}
                  <KeyboardAwareScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} bottomOffset={24} contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}>
                    <ServerCompatibility />
                    <ServerSettings requireSuccessfulTest onSave={() => { setModalServerVisible(!modalServerVisible) }} />
                  </KeyboardAwareScrollView>
                </ModalSafeArea>
              </Modal>
            </SettingRow>}
          </View>
        </AnimatedSection>

        <AnimatedSection delay={180}>
          <Text style={[tw`font-HKGrotesk-Regular mt-4 mb-1`, { color: theme.colors.text.primary }]}>More</Text>
          <View style={[tw`flex flex-col border rounded-2xl`, { backgroundColor: theme.colors.background.subtle, borderColor: theme.colors.brand.primary + "60" }]}>

            <SettingRow
              icon={<BadgeInfo size={20} color={theme.colors.text.primary} />}
              label="About"
              onPress={() => {
                router.navigate("/settings/about")
                analytics.linkOpened("about")
              }}
              color={theme.colors.text.primary}>
              <ArrowRight size={20} color={theme.colors.text.primary} />
            </SettingRow>
            <SettingRow
              icon={<Scale size={20} color={theme.colors.text.primary} />}
              label="Licenses"
              onPress={() => {
                router.navigate("/settings/licenses")
                analytics.linkOpened("licenses")
              }}
              color={theme.colors.text.primary}>
              <ArrowRight size={20} color={theme.colors.text.primary} />
            </SettingRow>

            {!!APP.PRIVACY_URL && <SettingRow
              icon={<ShieldCheck size={20} color={theme.colors.text.primary} />}
              label="Privacy Policy"
              onPress={() => Linking.openURL(APP.PRIVACY_URL)}
              color={theme.colors.text.primary}>
              <ArrowRight size={20} color={theme.colors.text.primary} />
            </SettingRow>}

            {SHOW_GITHUB_REPO && <SettingRow
              icon={<GitBranch size={20} color={theme.colors.text.primary} />}
              label="GitHub"
              onPress={() => {
                analytics.linkOpened("github")
                Linking.openURL(APP.GITHUB)
              }}
              color={theme.colors.text.primary}>
              <ArrowRight size={20} color={theme.colors.text.primary} />
            </SettingRow>}
          </View>
        </AnimatedSection>

        {__DEV__ && (
          <AnimatedPressable style={[tw`mt-6 p-2 rounded-full border`, { backgroundColor: theme.colors.background.default, color: theme.colors.text.primary, borderColor: theme.colors.brand.primary + "60" }]} onPress={resetAppSetup}>
            <Text style={[tw`text-lg font-HKGrotesk-Medium text-center`, { color: theme.colors.text.primary }]}>Reset app setup</Text>
          </AnimatedPressable>
        )}

        {/* The https link opens the store app, or the browser without it */}
        {!!RATE_URL && <AnimatedSection delay={240}>
          <AnimatedPressable style={[tw`mt-6 p-2 rounded-full border`, { backgroundColor: theme.colors.background.default, color: theme.colors.text.primary, borderColor: theme.colors.brand.primary + "60" }]} onPress={() => {
            analytics.linkOpened("rate_app")
            Linking.openURL(RATE_URL)
          }}>
            <View style={tw`flex flex-row items-center justify-center`}>
              <Text style={[tw`text-lg font-HKGrotesk-Medium text-center`, { color: theme.colors.text.primary }]}>{Platform.OS === "ios" ? "Rate App on App Store" : "Rate App on PlayStore"}</Text>
              <ArrowRight size={20} color={theme.colors.text.primary} />
            </View>
          </AnimatedPressable>
        </AnimatedSection>}
      </ScrollView>
    </SafeAreaView>
  )
}

export default Settings