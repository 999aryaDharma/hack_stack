import { useSharedValue, useAnimatedStyle, withSequence, withTiming } from 'react-native-reanimated'

export function useScreenShake() {
  const shakeX = useSharedValue(0)

  const trigger = (): void => {
    shakeX.value = withSequence(
      withTiming(10, { duration: 50 }),
      withTiming(-10, { duration: 50 }),
      withTiming(10, { duration: 50 }),
      withTiming(-10, { duration: 50 }),
      withTiming(0, { duration: 50 })
    )
  }

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeX.value }],
  }))

  return { trigger, animatedStyle }
}
