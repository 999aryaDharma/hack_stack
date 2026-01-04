import { View, Text, StyleSheet, Pressable } from 'react-native'
import { useRouter } from 'expo-router'
import { SafeAreaView } from 'react-native-safe-area-context'
import { RotateCcw, Home, Trophy } from 'lucide-react-native'
import { colors, spacing, textStyles, shadows } from '@/core/theme'
import { useStore } from '@/store/slices'
import { Button } from '@/components/ui/Button'

export default function SummaryScreen() {
  const router = useRouter()

  const sessionStats = useStore((state) => state.sessionStats)
  const comboCount = useStore((state) => state.comboCount)
  const endSession = useStore((state) => state.endSession)

  const total = sessionStats.correct + sessionStats.wrong + sessionStats.skipped
  const accuracy = total > 0 ? Math.round((sessionStats.correct / total) * 100) : 0

  const getGrade = (): string => {
    if (accuracy >= 90) return 'S'
    if (accuracy >= 80) return 'A'
    if (accuracy >= 70) return 'B'
    if (accuracy >= 60) return 'C'
    return 'D'
  }

  const getGradeColor = (): string => {
    const grade = getGrade()
    switch (grade) {
      case 'S':
        return colors.neon.yellow
      case 'A':
        return colors.neon.green
      case 'B':
        return colors.neon.blue
      case 'C':
        return colors.neon.purple
      default:
        return colors.foreground.secondary
    }
  }

  const handlePlayAgain = (): void => {
    endSession()
    router.replace('/game/loadout')
  }

  const handleHome = (): void => {
    endSession()
    router.replace('/')
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.content}>
        {/* Grade Badge */}
        <View style={[styles.gradeBadge, shadows.glowYellow]}>
          <Trophy size={32} color={getGradeColor()} />
          <Text style={[styles.gradeText, { color: getGradeColor() }]}>{getGrade()}</Text>
        </View>

        {/* Title */}
        <View style={styles.titleSection}>
          <Text style={textStyles.displayTitle}>Run Complete!</Text>
          <Text style={textStyles.bodyBase}>
            {sessionStats.correct} / {total} correct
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
            <Text style={styles.statValue}>+350</Text>
            <Text style={styles.statLabel}>XP Earned</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>1,250</Text>
            <Text style={styles.statLabel}>Score</Text>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actions}>
          <Button
            title="Play Again"
            onPress={handlePlayAgain}
            icon={<RotateCcw size={20} color={colors.background.primary} />}
            style={{ width: '100%' }}
          />
          <Pressable style={styles.secondaryButton} onPress={handleHome}>
            <Home size={20} color={colors.foreground.primary} />
            <Text style={styles.secondaryButtonText}>Back to Home</Text>
          </Pressable>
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
    gap: spacing[8],
  },
  gradeBadge: {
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
  gradeText: {
    fontSize: 48,
    fontWeight: '900',
  },
  titleSection: {
    alignItems: 'center',
    gap: spacing[2],
  },
  statsGrid: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[3],
  },
  statCard: {
    width: '48%',
    backgroundColor: colors.background.secondary,
    padding: spacing[4],
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    gap: spacing[1],
  },
  statValue: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.neon.green,
  },
  statLabel: {
    fontSize: 12,
    color: colors.foreground.secondary,
  },
  actions: {
    width: '100%',
    gap: spacing[3],
  },
  secondaryButton: {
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
    fontSize: 16,
    fontWeight: '600',
    color: colors.foreground.primary,
  },
})
