import { create } from "zustand"
import * as SecureStore from "expo-secure-store"

// Credentials live in the OS keystore (Android Keystore / iOS Keychain) and are excluded from Android backups by the expo-secure-store plugin.
// SECURE_KEY is only the entry name, not a secret: the encryption key is generated and held by the OS.
// Stored as one JSON blob so other auth fields (e.g. an API key) can be added later without a new entry.
const SECURE_KEY = "server-settings"

interface ServerSettings {
  serverURL: string
  username: string
  password: string
}

interface ServerSettingsStoreProp {
  settings: ServerSettings | null
  getSettings: () => ServerSettings | null
  setSettings: (settings: ServerSettings) => void
  clearSettings: () => void
}

const loadSettings = (): ServerSettings | null => {
  try {
    const stored = SecureStore.getItem(SECURE_KEY)
    return stored ? JSON.parse(stored) : null
  } catch {
    // Keystore unavailable or entry unreadable (e.g. restored on another device): user re-enters server settings.
    return null
  }
}

const ServerSettingsStore = create<ServerSettingsStoreProp>()((set, get) => ({
  settings: loadSettings(),

  getSettings: () => get().settings,

  setSettings: (settings) => {
    SecureStore.setItem(SECURE_KEY, JSON.stringify(settings))
    set({ settings })
  },

  clearSettings: () => {
    SecureStore.deleteItemAsync(SECURE_KEY)
    set({ settings: null })
  },
}))

export default ServerSettingsStore
