import Constants from "expo-constants"

// Name, version and package id come from app.config.ts, so a rename or a release bump only happens there
const PACKAGE_ID =
  Constants.expoConfig?.android?.package ?? "com.example.garagemo"
const WEBSITE = "https://berinfo.ch/garagemo"

export const APP = {
  NAME: Constants.expoConfig?.name ?? "GarageMo",
  VERSION: Constants.expoConfig?.version ?? "unknown",
  PACKAGE_ID,
  SUPPORT_EMAIL: "info@berinfo.ch",
  PLAY_STORE: `https://play.google.com/store/apps/details?id=${PACKAGE_ID}`,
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
