import { Pressable, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated'
import { LinearGradient } from 'expo-linear-gradient'
import { colors, typography, spacing, shadows } from '@/core/theme'
import { useHaptics } from '@/core/hooks/useHaptics'

type ButtonVariant = 'primary' | 'secondary' | 'outline'
type ButtonSize = 'sm' | 'md' | 'lg'

interface ButtonProps {
  title: string
  onPress: () => void
  variant?: ButtonVariant
  size?: ButtonSize
  disabled?: boolean
  icon?: React.ReactNode
  style?: ViewStyle
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable)

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  icon,
  style,
}: ButtonProps) {
  const scale = useSharedValue(1)
  const { trigger } = useHaptics()

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }))

  const handlePressIn = (): void => {
    scale.value = withSpring(0.95, { damping: 15, stiffness: 150 })
    trigger('light')
  }

  const handlePressOut = (): void => {
    scale.value = withSpring(1, { damping: 15, stiffness: 150 })
  }

  const sizeStyles: Record<ButtonSize, ViewStyle> = {
    sm: { height: 40, paddingHorizontal: spacing[3] },
    md: { height: 48, paddingHorizontal: spacing[4] },
    lg: { height: 56, paddingHorizontal: spacing[6] },
  }

  const textSizeStyles: Record<ButtonSize, TextStyle> = {
    sm: { fontSize: typography.fontSize.sm },
    md: { fontSize: typography.fontSize.base },
    lg: { fontSize: typography.fontSize.lg },
  }

  if (variant === 'primary') {
    return (
      <AnimatedPressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled}
        style={[animatedStyle, shadows.glowGreen, style]}
      >
        <LinearGradient
          colors={[colors.neon.green, colors.neon.blue]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.button, sizeStyles[size]]}
        >
          {icon}
          <Text style={[styles.primaryText, textSizeStyles[size]]}>{title}</Text>
        </LinearGradient>
      </AnimatedPressable>
    )
  }

  if (variant === 'secondary') {
    return (
      <AnimatedPressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled}
        style={[animatedStyle, style]}
      >
        <Animated.View
          style={[
            styles.button,
            styles.secondaryButton,
            sizeStyles[size],
            disabled && styles.disabled,
          ]}
        >
          {icon}
          <Text style={[styles.secondaryText, textSizeStyles[size]]}>{title}</Text>
        </Animated.View>
      </AnimatedPressable>
    )
  }

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled}
      style={[animatedStyle, style]}
    >
      <Animated.View
        style={[styles.button, styles.outlineButton, sizeStyles[size], disabled && styles.disabled]}
      >
        {icon}
        <Text style={[styles.outlineText, textSizeStyles[size]]}>{title}</Text>
      </Animated.View>
    </AnimatedPressable>
  )
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    gap: spacing[2],
  },
  secondaryButton: {
    backgroundColor: colors.background.secondary,
  },
  outlineButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.border,
  },
  disabled: {
    opacity: 0.5,
  },
  primaryText: {
    fontFamily: typography.fontFamily.display,
    fontWeight: '700',
    color: colors.background.primary,
  },
  secondaryText: {
    fontFamily: typography.fontFamily.sansSemiBold,
    color: colors.foreground.primary,
  },
  outlineText: {
    fontFamily: typography.fontFamily.sansSemiBold,
    color: colors.foreground.primary,
  },
})
