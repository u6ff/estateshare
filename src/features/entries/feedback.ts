// Phase 2, task 04 (Lab 07, Step C): short vibrations that tell the user what happened.
// Each call is wrapped in try/catch: a phone with no vibration motor (or the web) still works.
import * as Haptics from 'expo-haptics';

// The phone's "success" vibration: the entry was saved.
export async function successFeedback() {
  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  } catch {
    // No vibration motor: the app still works without it.
  }
}

// The phone's "error" vibration: the form has a mistake to fix.
export async function errorFeedback() {
  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
  } catch {
    // No vibration motor: the app still works without it.
  }
}
