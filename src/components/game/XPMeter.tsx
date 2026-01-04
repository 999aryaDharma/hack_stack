import { View, Text, StyleSheet } from 'react-native'
import Animated, { useAnimatedStyle, withTiming, useSharedValue } from 'react-native-reanimated'
import { useEffect } from 'react'
import { LinearGradient } from 'expo-linear-gradient'
import { colors, typography, spacing, shadows } from '@/core/theme'

interface XPMeterProps {
  currentXP: number
  maxXP: number
  level: number
}

export function XPMeter({ currentXP, maxXP, level }: XPMeterProps) {
  const progress = (currentXP / maxXP) * 100
  const animatedWidth = useSharedValue(0)

  useEffect(() => {
    animatedWidth.value = withTiming(progress, { duration: 800 })
  }, [progress])

  const animatedStyle = useAnimatedStyle(() => ({
    width: `${animatedWidth.value}%`,
  }))

  return (
    <View style={styles.container}>
      {/* Level Badge */}
      <View style={[styles.levelBadge, shadows.glowBlue]}>
        <Text style={styles.levelText}>{level}</Text>
        <View style={styles.lvLabel}>
          <Text style={styles.lvText}>LV</Text>
        </View>
      </View>

      {/* XP Bar */}
      <View style={styles.barContainer}>
        <View style={styles.labelRow}>
          <Text style={styles.labelText}>XP Progress</Text>
          <Text style={styles.valueText}>
            {currentXP}/{maxXP}
          </Text>
        </View>

        <View style={styles.barTrack}>
          <Animated.View style={[styles.barFill, animatedStyle]}>
            <LinearGradient
              colors={[colors.neon.green, colors.neon.blue]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.gradient}
            />
          </Animated.View>
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
  },
  levelBadge: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: colors.background.tertiary,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  levelText: {
    fontFamily: typography.fontFamily.display,
    fontSize: typography.fontSize.lg,
    fontWeight: '700',
    color: colors.neon.blue,
  },
  lvLabel: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.neon.purple,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lvText: {
    fontSize: 6,
    fontWeight: '700',
    color: colors.background.primary,
  },
  barContainer: {
    flex: 1,
    gap: spacing[1],
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  labelText: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.fontSize.xs,
    color: colors.foreground.secondary,
  },
  valueText: {
    fontFamily: typography.fontFamily.code,
    fontSize: typography.fontSize.xs,
    color: colors.neon.green,
  },
  barTrack: {
    height: 12,
    backgroundColor: colors.background.tertiary,
    borderRadius: 9999,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  barFill: {
    height: '100%',
    borderRadius: 9999,
    overflow: 'hidden',
  },
  gradient: {
    flex: 1,
  },
})
