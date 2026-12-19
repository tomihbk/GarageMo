import React, { useState } from "react"
import { useTranslation } from "react-i18next"
import { View, Text, ScrollView, Modal, Platform, Linking, Keyboard } from "react-native"
import tw from "~/tw.config"
import i18n from "~/i18n/i18n.config"
import { Palette, ArrowRight, Languages, BadgeInfo, Scale, Settings2, Server, GitBranch, ArrowLeft, ShieldCheck, LogOut } from 'lucide-react-native'
import useThemeStore from "~/stores/themeStore"
import SettingRow from "~/components/SettingRow"
import GlobalStateStore, { FuelUnit, selectFuelUnit } from "~/stores/globalStateStore"
import ModernSwitch from "~/components/ModernSwitch"
import { Flag } from "~/assets/flags/"
import CurrencySelector from "~/components/CurrencySelector"
import ServerSettings from "~/components/ServerSettings"
import ServerCompatibility from "~/components/ServerCompatibility"
import AboutScreen from "~/components/AboutPage"
import LicensesScreen from "~/components/LicencePage"
import ThemeSetting from "~/components/ThemeSettings"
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
import { TAB_BAR } from "~/constants/app"

// Language picker is not part of the MVP (translations incomplete): set to true to bring it back
const SHOW_LANGUAGE_PICKER = false
// The app's own repository is still private: set to true once it is open source
const SHOW_GITHUB_REPO = true

const FUEL_UNITS: { unit: FuelUnit, label: string }[] = [
  { unit: "liters", label: "L" },
  { unit: "us-gallons", label: "US gal" },
  { unit: "uk-gallons", label: "UK gal" },
]

const Settings = () => {
  const { t } = useTranslation()
  const theme = useTheme()

  const { preference: colorSchemeStore, setColorScheme: setColorSchemeStore } = useThemeStore()
  const { preferredDistanceMeasurement, setPreferredDistanceMeasurement, setFuelUnit, setOptInCrashReports, optInCrashReports, preferredCurrencySymbol, hapticsEnabled, setHapticsEnabled } = GlobalStateStore((state) => state)
  const fuelUnit = GlobalStateStore(selectFuelUnit)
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
  const [modalThemeVisible, setModalThemeVisible] = useState(false)
  const [modalUserPrefVisible, setModalUserPrefVisible] = useState(false)
  const [modalServerVisible, setModalServerVisible] = useState(false)
  const [modalAboutVisible, setModalAboutVisible] = useState(false)
  const [modalLicenseVisible, setModalLicenseVisible] = useState(false)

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
      <ScrollView showsVerticalScrollIndicator={false} style={tw`px-5`} contentContainerStyle={{ paddingBottom: insets.bottom + tabBarHeight + TAB_BAR.LIFT + 30 + (isDemo ? DEMO_BANNER_INSET : 0) }}>

        <AnimatedSection delay={60}>
          <Text style={[tw`font-HKGrotesk-Regular mb-1`, { color: theme.colors.text.primary }]}>Personalisation</Text>
          <View style={[tw`flex flex-col border rounded-2xl`, { backgroundColor: theme.colors.background.subtle, borderColor: theme.colors.brand.primary + "60" }]}>
            <SettingRow
              icon={<Palette size={20} color={theme.colors.text.primary} />}
              label="Theme"
              onPress={() => setModalThemeVisible(!modalThemeVisible)}
              color={theme.colors.text.primary}>
              <ArrowRight size={20} color={theme.colors.text.primary} />
              <Modal
                animationType="slide"
                visible={modalThemeVisible}
                hardwareAccelerated={true}
                onRequestClose={() => {
                  setModalThemeVisible(!modalThemeVisible)
                }}>
                <ModalSafeArea style={[tw`flex flex-col flex-1 p-5`, { backgroundColor: theme.colors.background.default }]}>
                  <View style={tw`flex flex-row flex-wrap justify-between items-start`}>
                    <ArrowLeft color={theme.colors.text.primary} style={tw`w-full p-4 pl-0`}
                      onPress={() => { setModalThemeVisible(!modalThemeVisible) }} />
                    <Text style={[tw`text-2xl font-HKGrotesk-Bold mb-5 w-5/6`, { color: theme.colors.text.primary }]} numberOfLines={1}>Theme Settings</Text>
                  </View>
                  <ScrollView showsVerticalScrollIndicator={false}>
                    <ThemeSetting
                      colorSchemeStore={colorSchemeStore}
                      setColorSchemeStore={setColorSchemeStore}
                      setModalThemeVisible={setModalThemeVisible}
                      modalThemeVisible={modalThemeVisible}
                    />
                  </ScrollView>
                </ModalSafeArea>
              </Modal>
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
              onPress={() => setModalUserPrefVisible(!modalUserPrefVisible)}
              color={theme.colors.text.primary}>
              <ArrowRight size={20} color={theme.colors.text.primary} />
            </SettingRow>

            <Modal
              animationType="slide"
              visible={modalUserPrefVisible}
              hardwareAccelerated={true}
              onRequestClose={() => {
                setModalUserPrefVisible(!modalUserPrefVisible)
              }}>
              <ModalSafeArea style={[tw`flex flex-col p-5 h-full`, { backgroundColor: theme.colors.background.default }]}>
                <View style={tw`flex flex-row flex-wrap justify-between items-start`}>
                  <ArrowLeft color={theme.colors.text.primary} style={tw`w-full p-4 pl-0`}
                    onPress={() => { setModalUserPrefVisible(!modalUserPrefVisible) }} />
                  <Text style={[tw`text-2xl font-HKGrotesk-Bold mb-5 w-5/6`, { color: theme.colors.text.primary }]} numberOfLines={1}>User Preferences</Text>
                </View>

                <ScrollView showsVerticalScrollIndicator={false}>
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
                </ScrollView>
              </ModalSafeArea>
            </Modal>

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

                <ModalSafeArea edges={["top", "left", "right"]} style={[tw`flex flex-col p-5 pb-0 h-full`, { backgroundColor: theme.colors.background.default }]}>
                  <View style={tw`flex flex-row flex-wrap justify-between items-start`}>
                    <ArrowLeft color={theme.colors.text.primary} style={tw`w-full p-4 pl-0`}
                      onPress={() => { setModalServerVisible(!modalServerVisible) }} />
                    <Text style={[tw`text-2xl font-HKGrotesk-Bold mb-5 w-5/6`, { color: theme.colors.text.primary }]} numberOfLines={1}>Server Settings</Text>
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
                setModalAboutVisible(!modalAboutVisible)
                analytics.linkOpened("about")
              }}
              color={theme.colors.text.primary}>
              <ArrowRight size={20} color={theme.colors.text.primary} />
              <Modal
                animationType="slide"
                visible={modalAboutVisible}
                hardwareAccelerated={true}
                onRequestClose={() => {
                  setModalAboutVisible(!modalAboutVisible)
                }}>
                <ModalSafeArea edges={["top", "left", "right"]} style={[tw`flex flex-col p-5 pb-0 h-full`, { backgroundColor: theme.colors.background.default }]}>
                  <View style={tw`flex flex-row flex-wrap justify-between items-start`}>
                    <ArrowLeft color={theme.colors.text.primary} style={tw`w-full p-4 pl-0`}
                      onPress={() => { setModalAboutVisible(!modalAboutVisible) }} />
                    <Text style={[tw`text-2xl font-HKGrotesk-Bold mb-5 w-5/6`, { color: theme.colors.text.primary }]} numberOfLines={1}>About</Text>
                  </View>
                  <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom }}>
                    <AboutScreen />
                  </ScrollView>
                </ModalSafeArea>
              </Modal>
            </SettingRow>
            <SettingRow
              icon={<Scale size={20} color={theme.colors.text.primary} />}
              label="Licenses"
              onPress={() => {
                setModalLicenseVisible(!modalLicenseVisible)
                analytics.linkOpened("licenses")
              }}
              color={theme.colors.text.primary}>
              <ArrowRight size={20} color={theme.colors.text.primary} />
              <Modal
                animationType="slide"
                visible={modalLicenseVisible}
                hardwareAccelerated={true}
                onRequestClose={() => {
                  setModalLicenseVisible(!modalLicenseVisible)
                }}>
                <ModalSafeArea edges={["top", "left", "right"]} style={[tw`flex flex-col p-5 pb-0 h-full`, { backgroundColor: theme.colors.background.default }]}>
                  <View style={tw`flex flex-row flex-wrap justify-between items-start`}>
                    <ArrowLeft color={theme.colors.text.primary} style={tw`w-full p-4 pl-0`}
                      onPress={() => { setModalLicenseVisible(!modalLicenseVisible) }} />
                    <Text style={[tw`text-2xl font-HKGrotesk-Bold mb-5 w-5/6`, { color: theme.colors.text.primary }]} numberOfLines={1}>Licenses</Text>
                  </View>
                  <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom }}>
                    <LicensesScreen />
                  </ScrollView>
                </ModalSafeArea>
              </Modal>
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

        {/* Android only until the app is on the App Store (no App Store ID yet). The https link opens the Play Store app, or the browser without it */}
        {Platform.OS === 'android' && <AnimatedSection delay={240}>
          <AnimatedPressable style={[tw`mt-6 p-2 rounded-full border`, { backgroundColor: theme.colors.background.default, color: theme.colors.text.primary, borderColor: theme.colors.brand.primary + "60" }]} onPress={() => {
            analytics.linkOpened("rate_app")
            Linking.openURL(APP.PLAY_STORE)
          }}>
            <View style={tw`flex flex-row items-center justify-center`}>
              <Text style={[tw`text-lg font-HKGrotesk-Medium text-center`, { color: theme.colors.text.primary }]}>Rate App on PlayStore</Text>
              <ArrowRight size={20} color={theme.colors.text.primary} />
            </View>
          </AnimatedPressable>
        </AnimatedSection>}
      </ScrollView>
    </SafeAreaView>
  )
}

export default Settings