import { create } from "zustand"
import type { RimType } from "~/components/Rim"

// In memory only: the finish screen shows the rim the welcome screen picked
const useWelcomeRimStore = create<{ rimType: RimType, setRimType: (rimType: RimType) => void }>()((set) => ({
  rimType: "mesh",
  setRimType: (rimType) => set({ rimType }),
}))

export default useWelcomeRimStore
