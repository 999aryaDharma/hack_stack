import { useSharedValue, useAnimatedStyle, runOnJS, withSpring } from 'react-native-reanimated'
import { Gesture } from 'react-native-gesture-handler'
import { SWIPE_CONFIG } from '@/constants/config'

interface UseSwipeGestureProps {
  onSwipeLeft: () => void
  onSwipeRight: () => void
  onSwipeStart?: () => void
}

export function useSwipeGesture({ onSwipeLeft, onSwipeRight, onSwipeStart }: UseSwipeGestureProps) {
  const translateX = useSharedValue(0)
  const translateY = useSharedValue(0)
  const rotation = useSharedValue(0)

  const gesture = Gesture.Pan()
    .onStart(() => {
      if (onSwipeStart) {
        runOnJS(onSwipeStart)()
      }
    })
    .onUpdate((event) => {
      translateX.value = event.translationX
      translateY.value = event.translationY
      rotation.value = event.translationX * 0.1
    })
    .onEnd((event) => {
      const velocityX = event.velocityX

      // Swipe Right (Correct)
      if (
        translateX.value > SWIPE_CONFIG.THRESHOLD ||
        velocityX > SWIPE_CONFIG.VELOCITY_THRESHOLD
      ) {
        translateX.value = withSpring(800, { damping: 15, velocity: velocityX })
        rotation.value = withSpring(45)
        runOnJS(onSwipeRight)()
      }
      // Swipe Left (Wrong)
      else if (
        translateX.value < -SWIPE_CONFIG.THRESHOLD ||
        velocityX < -SWIPE_CONFIG.VELOCITY_THRESHOLD
      ) {
        translateX.value = withSpring(-800, { damping: 15, velocity: velocityX })
        rotation.value = withSpring(-45)
        runOnJS(onSwipeLeft)()
      }
      // Snap back
      else {
        translateX.value = withSpring(0)
        translateY.value = withSpring(0)
        rotation.value = withSpring(0)
      }
    })

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { rotate: `${rotation.value}deg` },
    ],
  }))

  const reset = (): void => {
    translateX.value = 0
    translateY.value = 0
    rotation.value = 0
  }

  return { gesture, animatedStyle, reset, translateX }
}
