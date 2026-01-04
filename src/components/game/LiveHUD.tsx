import { View, StyleSheet } from 'react-native'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated'
import { useEffect } from 'react'
import { Heart } from 'lucide-react-native'
import { colors, spacing } from '@/core/theme'

interface LivesHUDProps {
  livesRemaining: number
  maxLives: number
  hardcoreMode: boolean
}

export function LivesHUD({ livesRemaining, maxLives, hardcoreMode }: LivesHUDProps) {
  const scale = useSharedValue(1)

  useEffect(() => {
    if (hardcoreMode) {
      // Pulse animation when life is lost
      scale.value = withSequence(withSpring(1.3, { damping: 8 }), withSpring(1, { damping: 12 }))
    }
  }, [livesRemaining, hardcoreMode])

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }))

  if (!hardcoreMode) {
    return null
  }

  return (
    <Animated.View style={[styles.container, animatedStyle]}>
      {Array.from({ length: maxLives }).map((_, index) => {
        const isActive = index < livesRemaining
        const isLost = index >= livesRemaining

        return (
          <View key={index} style={styles.heartContainer}>
            <Heart
              size={24}
              color={isActive ? colors.neon.red : colors.foreground.tertiary}
              fill={isActive ? colors.neon.red : 'transparent'}
              style={[isLost && styles.lostHeart]}
            />
          </View>
        )
      })}
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: spacing[2],
    backgroundColor: colors.background.secondary,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: colors.border,
  },
  heartContainer: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lostHeart: {
    opacity: 0.3,
  },
})
