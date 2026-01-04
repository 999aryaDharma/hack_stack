import { Modal, View, Text, StyleSheet, Pressable } from 'react-native'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withSequence,
  withTiming,
} from 'react-native-reanimated'
import { useEffect } from 'react'
import { Trophy } from 'lucide-react-native'
import ConfettiCannon from 'react-native-confetti-cannon'
import { colors, spacing, textStyles, shadows } from '@/core/theme'
import { UserAchievement } from '@/types'
import { useHaptics } from '@/core/hooks/useHaptics'
import { useSounds } from '@/core/hooks/useSounds'

interface AchievementUnlockModalProps {
  achievement: UserAchievement | null
  visible: boolean
  onClose: () => void
}

export function AchievementUnlockModal({
  achievement,
  visible,
  onClose,
}: AchievementUnlockModalProps) {
  const scale = useSharedValue(0)
  const opacity = useSharedValue(0)
  const { trigger } = useHaptics()
  const { play } = useSounds()

  useEffect(() => {
    if (visible && achievement) {
      trigger('success')
      play('achievement_unlock')

      scale.value = withSequence(withSpring(1.1, { damping: 8 }), withSpring(1, { damping: 12 }))
      opacity.value = withTiming(1, { duration: 300 })
    } else {
      scale.value = 0
      opacity.value = 0
    }
  }, [visible, achievement])

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }))

  if (!achievement) return null

  const getRarityColor = (): string => {
    switch (achievement.rarity) {
      case 'legendary':
        return colors.neon.purple
      case 'epic':
        return colors.neon.blue
      case 'rare':
        return colors.neon.yellow
      default:
        return colors.neon.green
    }
  }

  const getRarityLabel = (): string => {
    return achievement.rarity.toUpperCase()
  }

  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        {visible && (
          <ConfettiCannon
            count={100}
            origin={{ x: 0, y: 0 }}
            colors={[colors.neon.green, colors.neon.blue, colors.neon.yellow, colors.neon.purple]}
            fallSpeed={3000}
            fadeOut
            autoStart
          />
        )}

        <Animated.View style={[styles.container, animatedStyle]}>
          {/* Badge */}
          <View style={[styles.badge, shadows.glowYellow, { borderColor: getRarityColor() }]}>
            <Trophy size={48} color={getRarityColor()} />
          </View>

          {/* Title */}
          <View style={styles.titleSection}>
            <Text style={[textStyles.displayLabel, { color: getRarityColor() }]}>
              {getRarityLabel()}
            </Text>
            <Text style={textStyles.displayTitle}>Achievement Unlocked!</Text>
            <Text style={[textStyles.displaySubtitle, styles.achievementName]}>
              {achievement.name}
            </Text>
          </View>

          {/* Description */}
          <View style={styles.descriptionSection}>
            <Text style={textStyles.bodyBase}>{achievement.description}</Text>
          </View>

          {/* XP Reward */}
          <View style={styles.rewardSection}>
            <Text style={styles.rewardLabel}>Reward</Text>
            <Text style={[styles.rewardValue, { color: getRarityColor() }]}>
              +{achievement.xpReward} XP
            </Text>
          </View>

          {/* Close Button */}
          <Pressable style={styles.closeButton} onPress={onClose}>
            <Text style={styles.closeButtonText}>Continue</Text>
          </Pressable>
        </Animated.View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing[4],
  },
  container: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: colors.background.secondary,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: colors.border,
    padding: spacing[6],
    alignItems: 'center',
    gap: spacing[4],
  },
  badge: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.background.tertiary,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing[2],
  },
  titleSection: {
    alignItems: 'center',
    gap: spacing[1],
  },
  achievementName: {
    textAlign: 'center',
    marginTop: spacing[2],
  },
  descriptionSection: {
    width: '100%',
    padding: spacing[3],
    backgroundColor: colors.background.tertiary,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  rewardSection: {
    alignItems: 'center',
    gap: spacing[1],
    marginTop: spacing[2],
  },
  rewardLabel: {
    fontSize: 12,
    color: colors.foreground.secondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  rewardValue: {
    fontSize: 32,
    fontWeight: '900',
  },
  closeButton: {
    width: '100%',
    backgroundColor: colors.neon.green,
    paddingVertical: spacing[3],
    borderRadius: 12,
    alignItems: 'center',
    marginTop: spacing[2],
  },
  closeButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.background.primary,
  },
})
