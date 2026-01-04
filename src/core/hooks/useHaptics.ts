import * as Haptics from 'expo-haptics'
import { useStore } from '@/store/slices'

type HapticType = 'light' | 'medium' | 'heavy' | 'rigid' | 'success' | 'error' | 'warning'

const HAPTIC_MAP: Record<HapticType, () => Promise<void>> = {
  light: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
  medium: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium),
  heavy: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy),
  rigid: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Rigid),
  success: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
  error: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error),
  warning: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning),
}

export function useHaptics() {
  const hapticsEnabled = useStore((state) => state.hapticsEnabled)

  const trigger = async (type: HapticType): Promise<void> => {
    if (!hapticsEnabled) {
      return
    }

    try {
      const hapticFn = HAPTIC_MAP[type]
      await hapticFn()
    } catch (error) {
      console.warn('Haptic feedback failed:', error)
    }
  }

  return { trigger }
}
