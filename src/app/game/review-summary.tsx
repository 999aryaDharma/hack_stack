import { View, Text, StyleSheet, Pressable } from 'react-native'
import { useRouter } from 'expo-router'
import { SafeAreaView } from 'react-native-safe-area-context'
import { RotateCcw, Home, TrendingUp, Award } from 'lucide-react-native'
import { colors, spacing, textStyles, shadows } from '@/core/theme'
import { useStore } from '@/store/slices'
import { Button } from '@/components/ui/Button'

export default function ReviewSummaryScreen() {
  const router = useRouter()

  const sessionStats = useStore((state) => state.sessionStats)
  const comboCount = useStore((state) => state.comboCount)

  const total = sessionStats.correct + sessionStats.wrong + sessionStats.skipped
  const accuracy = total > 0 ? Math.round((sessionStats.correct / total) * 100) : 0

  const getMasteryImprovement = (): number => {
    // Calculate mastery improvement based on performance
    // This is a simplified calculation
    return Math.round((sessionStats.correct / Math.max(total, 1)) * 10)
  }

  const getPerformanceRating = (): string => {
    if (accuracy >= 90) return 'Excellent'
    if (accuracy >= 75) return 'Great'
    if (accuracy >= 60) return 'Good'
    if (accuracy >= 50) return 'Fair'
    return 'Needs Practice'
  }

  const getRatingColor = (): string => {
    if (accuracy >= 90) return colors.neon.purple
    if (accuracy >= 75) return colors.neon.green
    if (accuracy >= 60) return colors.neon.blue
    if (accuracy >= 50) return colors.neon.yellow
    return colors.neon.red
  }

  const masteryImprovement = getMasteryImprovement()
  const performanceRating = getPerformanceRating()
  const ratingColor = getRatingColor()

  const handleContinueReview = (): void => {
    router.replace('/game/swipe')
  }

  const handleBackToDungeon = (): void => {
    router.replace('/(tabs)/dungeon')
  }

  const handleHome = (): void => {
    router.replace('/')
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.content}>
        {/* Performance Badge */}
        <View style={[styles.performanceBadge, shadows.glowYellow]}>
          <Award size={32} color={ratingColor} />
          <Text style={[styles.performanceText, { color: ratingColor }]}>{performanceRating}</Text>
        </View>

        {/* Title */}
        <View style={styles.titleSection}>
          <Text style={textStyles.displayTitle}>Review Complete!</Text>
          <Text style={textStyles.bodyBase}>
            {sessionStats.correct} / {total} cards reviewed correctly
          </Text>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{accuracy}%</Text>
            <Text style={styles.statLabel}>Accuracy</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{comboCount}x</Text>
            <Text style={styles.statLabel}>Max Combo</Text>
          </View>
          <View style={styles.statCard}>
            <TrendingUp size={24} color={colors.neon.green} />
            <Text style={styles.statValue}>+{masteryImprovement}%</Text>
            <Text style={styles.statLabel}>Mastery</Text>
          </View>
        </View>

        {/* Progress Summary */}
        <View style={styles.progressSection}>
          <Text style={textStyles.displaySubtitle}>Progress Summary</Text>

          <View style={styles.progressCard}>
            <View style={styles.progressItem}>
              <View style={[styles.progressDot, { backgroundColor: colors.neon.green }]} />
              <Text style={styles.progressText}>{sessionStats.correct} cards mastered</Text>
            </View>

            <View style={styles.progressItem}>
              <View style={[styles.progressDot, { backgroundColor: colors.neon.yellow }]} />
              <Text style={styles.progressText}>{sessionStats.wrong} cards need more practice</Text>
            </View>

            {sessionStats.skipped > 0 && (
              <View style={styles.progressItem}>
                <View style={[styles.progressDot, { backgroundColor: colors.neon.blue }]} />
                <Text style={styles.progressText}>{sessionStats.skipped} cards skipped</Text>
              </View>
            )}
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actions}>
          <Button
            title="Continue Reviewing"
            onPress={handleContinueReview}
            icon={<RotateCcw size={20} color={colors.background.primary} />}
            style={{ width: '100%' }}
          />

          <View style={styles.secondaryActions}>
            <Pressable style={styles.secondaryButton} onPress={handleBackToDungeon}>
              <Text style={styles.secondaryButtonText}>Back to Dungeon</Text>
            </Pressable>

            <Pressable style={styles.secondaryButton} onPress={handleHome}>
              <Home size={20} color={colors.foreground.primary} />
              <Text style={styles.secondaryButtonText}>Home</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  content: {
    flex: 1,
    padding: spacing[4],
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing[6],
  },
  performanceBadge: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.background.tertiary,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[2],
  },
  performanceText: {
    fontSize: 18,
    fontWeight: '700',
  },
  titleSection: {
    alignItems: 'center',
    gap: spacing[2],
  },
  statsGrid: {
    width: '100%',
    flexDirection: 'row',
    gap: spacing[3],
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.background.secondary,
    padding: spacing[4],
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    gap: spacing[1],
  },
  statValue: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.neon.green,
  },
  statLabel: {
    fontSize: 12,
    color: colors.foreground.secondary,
  },
  progressSection: {
    width: '100%',
    gap: spacing[3],
  },
  progressCard: {
    backgroundColor: colors.background.secondary,
    padding: spacing[4],
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing[3],
  },
  progressItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
  },
  progressDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  progressText: {
    fontSize: 14,
    color: colors.foreground.primary,
  },
  actions: {
    width: '100%',
    gap: spacing[3],
  },
  secondaryActions: {
    flexDirection: 'row',
    gap: spacing[3],
  },
  secondaryButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[2],
    paddingVertical: spacing[3],
    borderRadius: 12,
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border,
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.foreground.primary,
  },
})
