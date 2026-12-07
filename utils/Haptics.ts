import * as Haptics from "expo-haptics"
import { Platform } from "react-native"
import GlobalStateStore from "~/stores/globalStateStore"

// Respects the App Preferences switch; a phone without a vibration motor just ignores it
const run = (feedback: () => Promise<void>) => {
  if (GlobalStateStore.getState().hapticsEnabled) feedback().catch(() => {})
}

// Android's generic vibration is barely felt on many phones, so use the phone's own tuned haptics there
const android = Platform.OS === "android"

export const haptics = {
  tap: () => run(() => android ? Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Virtual_Key) : Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  // A fuller, softer thud than tap: the hand-off from onboarding into the app
  welcome: () => run(() => android ? Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Long_Press) : Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)),
  success: () => run(() => android ? Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Confirm) : Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
  error: () => run(() => android ? Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Reject) : Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)),
}
