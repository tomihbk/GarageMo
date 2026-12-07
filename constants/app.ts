import Constants from "expo-constants"

// Name, version and package id come from app.json, so a rename or a release bump only happens there
const PACKAGE_ID =
  Constants.expoConfig?.android?.package ?? "com.berinfo.garagemo"
const WEBSITE = "https://berinfo.ch/garagemo"

export const APP = {
  NAME: Constants.expoConfig?.name ?? "GarageMo",
  VERSION: Constants.expoConfig?.version ?? "unknown",
  PACKAGE_ID,
  SUPPORT_EMAIL: "info@berinfo.ch",
  PLAY_STORE: `https://play.google.com/store/apps/details?id=${PACKAGE_ID}`,
  GITHUB: "https://github.com/tomihbk/Lugelogger-Companion",
  WEBSITE,
  // The Settings privacy row stays hidden while this is empty
  PRIVACY_URL: `${WEBSITE}/privacy.html`,
} as const

export const DEMO = {
  SERVER_URL: "https://demo.berinfo.ch",
  USERNAME: process.env.EXPO_PUBLIC_DEMO_USERNAME ?? "",
  PASSWORD: process.env.EXPO_PUBLIC_DEMO_PASSWORD ?? "",
  RESET_HOURS: 6,
} as const

// Floating tab bar: its height and its gap above the bottom safe area
export const TAB_BAR = {
  HEIGHT: 55,
  LIFT: 10,
} as const

export const LUBELOGGER = {
  WEBSITE: "https://lubelogger.com",
  GITHUB: "https://github.com/hargata/lubelog",
  DOCS: "https://docs.lubelogger.com",
} as const
