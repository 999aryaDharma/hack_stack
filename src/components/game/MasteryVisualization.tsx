import { View, Text, StyleSheet } from 'react-native'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated'
import { useEffect } from 'react'
import { TrendingUp, Award, Target } from 'lucide-react-native'
import { colors, spacing, typography } from '@/core/theme'

interface MasteryProgressProps {
  language: string
  topic: string
  masteryScore: number // 0-100
  cardsReviewed: number
  lastPracticed?: number
  showDetails?: boolean
}

export function MasteryProgress({
  language,
  topic,
  masteryScore,
  cardsReviewed,
  lastPracticed,
  showDetails = false,
}: MasteryProgressProps) {
  const progressWidth = useSharedValue(0)

  useEffect(() => {
    progressWidth.value = withSpring(masteryScore, {
      damping: 15,
      stiffness: 100,
    })
  }, [masteryScore])

  const animatedStyle = useAnimatedStyle(() => ({
    width: `${progressWidth.value}%`,
  }))

  const getMasteryLevel = (): string => {
    if (masteryScore >= 90) return 'Master'
    if (masteryScore >= 75) return 'Advanced'
    if (masteryScore >= 50) return 'Intermediate'
    if (masteryScore >= 25) return 'Beginner'
    return 'Novice'
  }

  const getMasteryColor = (): string => {
    if (masteryScore >= 90) return colors.neon.purple
    if (masteryScore >= 75) return colors.neon.green
    if (masteryScore >= 50) return colors.neon.blue
    if (masteryScore >= 25) return colors.neon.yellow
    return colors.neon.red
  }

  const masteryLevel = getMasteryLevel()
  const masteryColor = getMasteryColor()

  const formatLastPracticed = (): string => {
    if (!lastPracticed) return 'Never'

    const now = Date.now()
    const diff = now - lastPracticed
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))

    if (days === 0) return 'Today'
    if (days === 1) return 'Yesterday'
    if (days < 7) return `${days} days ago`
    if (days < 30) return `${Math.floor(days / 7)} weeks ago`
    return `${Math.floor(days / 30)} months ago`
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleSection}>
          <Text style={styles.language}>{language}</Text>
          <Text style={styles.topic}>{topic}</Text>
        </View>
        <View style={[styles.levelBadge, { backgroundColor: `${masteryColor}20` }]}>
          <Text style={[styles.levelText, { color: masteryColor }]}>{masteryLevel}</Text>
        </View>
      </View>

      <View style={styles.progressSection}>
        <View style={styles.progressBarContainer}>
          <View style={styles.progressBarTrack}>
            <Animated.View
              style={[styles.progressBarFill, animatedStyle, { backgroundColor: masteryColor }]}
            />
          </View>
          <Text style={styles.progressText}>{masteryScore}%</Text>
        </View>

        {showDetails && (
          <View style={styles.detailsSection}>
            <View style={styles.detailItem}>
              <Target size={16} color={colors.foreground.secondary} />
              <Text style={styles.detailText}>{cardsReviewed} cards reviewed</Text>
            </View>
            <View style={styles.detailItem}>
              <TrendingUp size={16} color={colors.foreground.secondary} />
              <Text style={styles.detailText}>Last: {formatLastPracticed()}</Text>
            </View>
          </View>
        )}
      </View>
    </View>
  )
}

interface OverallMasteryProps {
  overallScore: number
  totalTopics: number
  masteredTopics: number
}

export function OverallMastery({ overallScore, totalTopics, masteredTopics }: OverallMasteryProps) {
  const progressWidth = useSharedValue(0)
  const scoreValue = useSharedValue(0)

  useEffect(() => {
    progressWidth.value = withSpring(overallScore, {
      damping: 15,
      stiffness: 100,
    })

    scoreValue.value = withTiming(overallScore, {
      duration: 1000,
    })
  }, [overallScore])

  const animatedProgressStyle = useAnimatedStyle(() => ({
    width: `${progressWidth.value}%`,
  }))

  const getMasteryTier = (): { title: string; color: string; icon: React.ReactNode } => {
    if (overallScore >= 90) {
      return {
        title: 'Grandmaster',
        color: colors.neon.purple,
        icon: <Award size={32} color={colors.neon.purple} />,
      }
    }
    if (overallScore >= 75) {
      return {
        title: 'Expert',
        color: colors.neon.green,
        icon: <Award size={32} color={colors.neon.green} />,
      }
    }
    if (overallScore >= 50) {
      return {
        title: 'Proficient',
        color: colors.neon.blue,
        icon: <Award size={32} color={colors.neon.blue} />,
      }
    }
    if (overallScore >= 25) {
      return {
        title: 'Learning',
        color: colors.neon.yellow,
        icon: <Award size={32} color={colors.neon.yellow} />,
      }
    }
    return {
      title: 'Beginner',
      color: colors.foreground.secondary,
      icon: <Award size={32} color={colors.foreground.secondary} />,
    }
  }

  const tier = getMasteryTier()

  return (
    <View style={styles.overallContainer}>
      <View style={styles.tierHeader}>
        <View style={[styles.tierIcon, { borderColor: tier.color }]}>{tier.icon}</View>
        <View style={styles.tierInfo}>
          <Text style={styles.tierTitle}>{tier.title}</Text>
          <Text style={styles.tierScore}>{overallScore}% Overall Mastery</Text>
        </View>
      </View>

      <View style={styles.overallProgressBar}>
        <Animated.View
          style={[
            styles.overallProgressFill,
            animatedProgressStyle,
            { backgroundColor: tier.color },
          ]}
        />
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{masteredTopics}</Text>
          <Text style={styles.statLabel}>Mastered</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{totalTopics - masteredTopics}</Text>
          <Text style={styles.statLabel}>In Progress</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{totalTopics}</Text>
          <Text style={styles.statLabel}>Total Topics</Text>
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background.secondary,
    padding: spacing[4],
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing[3],
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  titleSection: {
    flex: 1,
    gap: spacing[0.5],
  },
  language: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.foreground.secondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  topic: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.foreground.primary,
  },
  levelBadge: {
    paddingHorizontal: spacing[2],
    paddingVertical: spacing[1],
    borderRadius: 9999,
  },
  levelText: {
    fontSize: 12,
    fontWeight: '700',
  },
  progressSection: {
    gap: spacing[2],
  },
  progressBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  progressBarTrack: {
    flex: 1,
    height: 8,
    backgroundColor: colors.background.tertiary,
    borderRadius: 9999,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 9999,
  },
  progressText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.foreground.primary,
    minWidth: 40,
    textAlign: 'right',
  },
  detailsSection: {
    flexDirection: 'row',
    gap: spacing[4],
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[1],
  },
  detailText: {
    fontSize: 12,
    color: colors.foreground.secondary,
  },
  overallContainer: {
    backgroundColor: colors.background.secondary,
    padding: spacing[6],
    borderRadius: 16,
    borderWidth: 2,
    borderColor: colors.border,
    gap: spacing[4],
  },
  tierHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[4],
  },
  tierIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.background.tertiary,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tierInfo: {
    flex: 1,
    gap: spacing[1],
  },
  tierTitle: {
    fontSize: 24,
    fontWeight: '900',
    fontFamily: typography.fontFamily.display,
    color: colors.foreground.primary,
  },
  tierScore: {
    fontSize: 14,
    color: colors.foreground.secondary,
  },
  overallProgressBar: {
    height: 12,
    backgroundColor: colors.background.tertiary,
    borderRadius: 9999,
    overflow: 'hidden',
  },
  overallProgressFill: {
    height: '100%',
    borderRadius: 9999,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  statItem: {
    alignItems: 'center',
    gap: spacing[1],
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.neon.green,
  },
  statLabel: {
    fontSize: 12,
    color: colors.foreground.secondary,
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: colors.border,
  },
})
