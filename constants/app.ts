import Constants from "expo-constants"
import { Platform } from "react-native"

// Name, version and package id come from app.config.ts, so a rename or a release bump only happens there
const PACKAGE_ID =
  Constants.expoConfig?.android?.package ?? "com.example.garagemo"
// Numeric Apple ID from App Store Connect (App Information). The iOS rate button stays hidden while this is empty
const APP_STORE_ID: string = "6849686043"
const WEBSITE = "https://berinfo.ch/garagemo"

export const APP = {
  NAME: Constants.expoConfig?.name ?? "GarageMo",
  VERSION: Constants.expoConfig?.version ?? "unknown",
  PACKAGE_ID,
  SUPPORT_EMAIL: "info@berinfo.ch",
  PLAY_STORE: `https://play.google.com/store/apps/details?id=${PACKAGE_ID}`,
  // Opens the App Store straight on the review form
  APP_STORE_REVIEW: APP_STORE_ID && `https://apps.apple.com/app/id${APP_STORE_ID}?action=write-review`,
  GITHUB: "https://github.com/tomihbk/GarageMo",
  WEBSITE,
  // The Settings privacy row stays hidden while this is empty
  PRIVACY_URL: `${WEBSITE}/privacy.html`,
} as const

const DEMO_SERVER_URL = process.env.EXPO_PUBLIC_DEMO_SERVER_URL ?? ""
const DEMO_USERNAME = process.env.EXPO_PUBLIC_DEMO_USERNAME ?? ""
const DEMO_PASSWORD = process.env.EXPO_PUBLIC_DEMO_PASSWORD ?? ""

export const DEMO = {
  SERVER_URL: DEMO_SERVER_URL,
  USERNAME: DEMO_USERNAME,
  PASSWORD: DEMO_PASSWORD,
  // Builds without a demo server (forks) don't offer the demo
  ENABLED: !!(DEMO_SERVER_URL && DEMO_USERNAME && DEMO_PASSWORD),
  RESET_HOURS: 6,
} as const

// Floating tab bar, sized like the native one on iOS
export const TAB_BAR = {
  HEIGHT: Platform.OS === "ios" ? 62 : 55,
  ICON: Platform.OS === "ios" ? 24 : 20,
  LABEL: Platform.OS === "ios" ? 12 : 11,
} as const

// Gap under the tab bar. The native iOS bar dips into the home indicator's safe area; iPhones with a home button have no inset to dip into
export const getTabBarBottom = (bottomInset: number) =>
  Platform.OS === "ios" ? Math.max(bottomInset - 13, 10) : bottomInset + 10

export const LUBELOGGER = {
  WEBSITE: "https://lubelogger.com",
  GITHUB: "https://github.com/hargata/lubelog",
  DOCS: "https://docs.lubelogger.com",
} as const
