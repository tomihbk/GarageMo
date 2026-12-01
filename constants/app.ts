import Constants from "expo-constants"

// Name, version and package id come from app.json, so a rename or a release bump only happens there
const PACKAGE_ID =
  Constants.expoConfig?.android?.package ?? "com.berinfo.garagemo"

export const APP = {
  NAME: Constants.expoConfig?.name ?? "GarageMo",
  VERSION: Constants.expoConfig?.version ?? "unknown",
  PACKAGE_ID,
  SUPPORT_EMAIL: "info@berinfo.ch",
  PLAY_STORE: `https://play.google.com/store/apps/details?id=${PACKAGE_ID}`,
  GITHUB: "https://github.com/tomihbk/Lugelogger-Companion",
  // TODO: fill once garagemo.ch and the privacy policy page are online (Play requires a privacy URL)
  WEBSITE: "",
  PRIVACY_URL: "",
} as const

export const LUBELOGGER = {
  GITHUB: "https://github.com/hargata/lubelog",
  DOCS: "https://docs.lubelogger.com",
} as const
