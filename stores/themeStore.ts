// themeStore.ts
import { Appearance } from "react-native"
import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"
import { zustandStorage } from "./zustandStorage"
import { themes, Theme } from "~/stores/globalThemes"
import tw from "~/tw.config"

export type ThemePreference = "light" | "dark" | "system"

interface ThemeState {
  // What the user picked; colorScheme is what is actually shown
  preference: ThemePreference
  colorScheme: "light" | "dark"
  theme: Theme
  setColorScheme: (preference: ThemePreference) => void
}

const resolve = (preference: ThemePreference) =>
  preference === "system" ? (Appearance.getColorScheme() === "dark" ? "dark" : "light") : preference

const useThemeStore = create<ThemeState>()(
  persist<ThemeState, [], [], { preference: ThemePreference }>(
    (set) => ({
      preference: "system",
      colorScheme: resolve("system"),
      theme: themes[resolve("system")],
      setColorScheme: (preference) => {
        // Native dialogs (delete confirmations) follow the app's theme, not the phone's. First, so "system" reads the phone's theme again
        Appearance.setColorScheme(preference === "system" ? null : preference)
        const scheme = resolve(preference)
        // Before the store update, so screens re-rendering for it already get the right dark: classes.
        // twrnc's own hooks use this method but leave it out of the types; they only apply it in an effect, too late
        ;(tw as typeof tw & { setColorScheme: (scheme: "light" | "dark") => void }).setColorScheme(scheme)
        set({ preference, colorScheme: scheme, theme: themes[scheme] })
      },
    }),
    {
      name: "app-theme-setting",
      storage: createJSONStorage(() => zustandStorage),
      version: 1,
      partialize: (state) => ({ preference: state.preference }),
      // Installs from before the System option keep the theme they picked
      migrate: (persisted, version) => {
        const state = persisted as { preference: ThemePreference, colorScheme?: "light" | "dark" }
        return version === 0 ? { preference: state.colorScheme ?? "light" } : state
      },
      onRehydrateStorage: () => (state) => state?.setColorScheme(state.preference),
    },
  ),
)

Appearance.addChangeListener(() => {
  const { preference, setColorScheme } = useThemeStore.getState()
  if (preference === "system") setColorScheme("system")
})

export default useThemeStore
