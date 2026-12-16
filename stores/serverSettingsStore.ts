import { create } from "zustand"
import * as SecureStore from "expo-secure-store"
import { DEMO } from "~/constants/app"

// Credentials live in the OS keystore (Android Keystore / iOS Keychain) and are excluded from Android backups by the expo-secure-store plugin.
// SECURE_KEY is only the entry name, not a secret: the encryption key is generated and held by the OS.
// Stored as one JSON blob so auth fields can be added without a new entry.
const SECURE_KEY = "server-settings"

// Settings saved before API keys have no authType: they use the password
export type AuthType = "password" | "apiKey"

export interface ServerSettings {
  serverURL: string
  authType?: AuthType
  username: string
  password: string
  apiKey?: string
}

interface ServerSettingsStoreProp {
  settings: ServerSettings | null
  isDemo: boolean
  getSettings: () => ServerSettings | null
  setSettings: (settings: ServerSettings) => void
  startDemo: () => void
  clearSettings: () => void
}

const DEMO_SETTINGS: ServerSettings = { serverURL: DEMO.SERVER_URL, username: DEMO.USERNAME, password: DEMO.PASSWORD }

const loadSettings = (): Pick<ServerSettingsStoreProp, "settings" | "isDemo"> => {
  try {
    const stored = SecureStore.getItem(SECURE_KEY)
    const parsed = stored ? JSON.parse(stored) : null
    // Demo mode keeps only a marker, so changed demo credentials reach users with an app update
    return parsed?.demo ? { settings: DEMO_SETTINGS, isDemo: true } : { settings: parsed, isDemo: false }
  } catch {
    // Keystore unavailable or entry unreadable (e.g. restored on another device): user re-enters server settings.
    return { settings: null, isDemo: false }
  }
}

const ServerSettingsStore = create<ServerSettingsStoreProp>()((set, get) => ({
  ...loadSettings(),

  getSettings: () => get().settings,

  setSettings: (settings) => {
    SecureStore.setItem(SECURE_KEY, JSON.stringify(settings))
    set({ settings, isDemo: false })
  },

  startDemo: () => {
    SecureStore.setItem(SECURE_KEY, JSON.stringify({ demo: true }))
    set({ settings: DEMO_SETTINGS, isDemo: true })
  },

  clearSettings: () => {
    SecureStore.deleteItemAsync(SECURE_KEY)
    set({ settings: null, isDemo: false })
  },
}))

export default ServerSettingsStore
