import { Text, StyleSheet } from 'react-native'
import Animated, {
  useAnimatedStyle,
  withSpring,
  withSequence,
  useSharedValue,
} from 'react-native-reanimated'
import { useEffect } from 'react'
import { Flame } from 'lucide-react-native'
import { colors, typography, spacing } from '@/core/theme'

interface ComboCounterProps {
  combo: number
  isActive?: boolean
}

export function ComboCounter({ combo, isActive = true }: ComboCounterProps) {
  const scale = useSharedValue(1)

  useEffect(() => {
    if (combo > 0) {
      scale.value = withSequence(withSpring(1.2, { damping: 8 }), withSpring(1, { damping: 12 }))
    }
  }, [combo])

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }))

  const getComboColor = (): string => {
    if (combo >= 10) return colors.neon.purple
    if (combo >= 5) return colors.neon.yellow
    return colors.neon.green
  }

  const color = getComboColor()
  const isFireMode = combo >= 5

  if (!isActive || combo === 0) {
    return null
  }

  return (
    <Animated.View style={[styles.container, animatedStyle, { borderColor: `${color}50` }]}>
      <Flame size={16} color={color} fill={isFireMode ? color : 'transparent'} />
      <Text style={[styles.text, { color }]}>{combo}x</Text>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[1],
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1.5],
    borderRadius: 9999,
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
  },
  text: {
    fontFamily: typography.fontFamily.display,
    fontSize: typography.fontSize.sm,
    fontWeight: '700',
  },
})
