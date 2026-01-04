import { View, Text, StyleSheet } from 'react-native'
import { colors, typography, spacing } from '@/core/theme'

type BadgeColor = 'green' | 'blue' | 'yellow' | 'red' | 'purple'
type BadgeVariant = 'filled' | 'outline'
type BadgeSize = 'sm' | 'md'

interface BadgeProps {
  label: string
  color: BadgeColor
  variant?: BadgeVariant
  size?: BadgeSize
}

export function Badge({ label, color, variant = 'outline', size = 'md' }: BadgeProps) {
  const colorValue = colors.neon[color]
  const bgColor = variant === 'filled' ? colorValue : `${colorValue}20`

  const sizeStyle =
    size === 'sm'
      ? { paddingHorizontal: spacing[2], paddingVertical: spacing[0.5] }
      : { paddingHorizontal: spacing[3], paddingVertical: spacing[1] }

  return (
    <View
      style={[
        styles.badge,
        sizeStyle,
        {
          backgroundColor: bgColor,
          borderColor: `${colorValue}50`,
        },
      ]}
    >
      <Text
        style={[
          styles.text,
          size === 'sm' && styles.textSm,
          { color: variant === 'filled' ? colors.background.primary : colorValue },
        ]}
      >
        {label}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: 9999,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  text: {
    fontFamily: typography.fontFamily.codeMedium,
    fontSize: typography.fontSize.xs,
    textTransform: 'uppercase',
    letterSpacing: typography.letterSpacing.wide,
  },
  textSm: {
    fontSize: typography.fontSize['2xs'],
  },
})
