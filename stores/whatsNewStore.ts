import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"
import { LATEST_WHATS_NEW_ID } from "~/constants/whatsNew"
import { zustandStorage } from "./zustandStorage"

interface WhatsNewStoreState {
  lastSeenId: number
  markAllSeen: () => void
}

const useWhatsNewStore = create<WhatsNewStoreState>()(
  persist(
    (set) => ({
      lastSeenId: 0,
      markAllSeen: () => set({ lastSeenId: LATEST_WHATS_NEW_ID }),
    }),
    {
      name: "whats-new-storage",
      storage: createJSONStorage(() => zustandStorage),
    },
  ),
)

export default useWhatsNewStore
