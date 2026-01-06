import { useState, useEffect } from 'react'
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native'
import { useRouter } from 'expo-router'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Settings, Trophy, BookOpen } from 'lucide-react-native'
import { colors, spacing, textStyles } from '@/core/theme'
import { useStore } from '@/store/slices'
import { sessionService } from '@/features/deck/sessionService'
import { logger } from '@/utils/logger'

export default function ProfileScreen() {
  const router = useRouter()
  const currentXP = useStore((state) => state.currentXP)
  const currentLevel = useStore((state) => state.currentLevel)

  const [stats, setStats] = useState({
    totalSessions: 0,
    totalCards: 0,
    totalCorrect: 0,
    averageAccuracy: 0,
    averageDuration: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async (): Promise<void> => {
    try {
      setLoading(true)
      const userId = 'default_user'
      const sessionStats = await sessionService.getSessionStats(userId)
      setStats(sessionStats)
      logger.info('Profile stats loaded', { stats: sessionStats })
    } catch (error) {
      logger.error('Failed to load profile stats', { error })
    } finally {
      setLoading(false)
    }
  }

  const getXPForNextLevel = (): number => {
    return Math.floor(100 * Math.pow(currentLevel + 1, 1.5))
  }

  const xpForNextLevel = getXPForNextLevel()
  const xpProgress = currentXP > 0 ? (currentXP / xpForNextLevel) * 100 : 0

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={textStyles.displayTitle}>Profile</Text>
            <Text style={textStyles.bodySmall}>Track your learning progress</Text>
          </View>
          <Pressable style={styles.settingsButton} onPress={() => router.push('/settings')}>
            <Settings size={24} color={colors.foreground.secondary} />
          </Pressable>
        </View>

        {/* Level Section */}
        <View style={styles.levelSection}>
          <Text style={textStyles.displayHero}>Level {currentLevel}</Text>
          <Text style={textStyles.bodyBase}>Junior Developer</Text>

          <View style={styles.xpBar}>
            <View style={styles.xpBarTrack}>
              <View style={[styles.xpBarFill, { width: `${xpProgress}%` }]} />
            </View>
            <Text style={textStyles.caption}>
              {currentXP} / {xpForNextLevel} XP
            </Text>
          </View>
        </View>

        {/* Quick Stats */}
        <View style={styles.section}>
          <Text style={textStyles.displaySubtitle}>Statistics</Text>

          {stats.totalSessions === 0 ? (
            <View style={styles.emptyState}>
              <BookOpen size={48} color={colors.foreground.tertiary} />
              <Text style={textStyles.bodyBase}>No sessions completed yet</Text>
              <Text style={textStyles.bodySmall}>Start playing to see your stats</Text>
            </View>
          ) : (
            <View style={styles.statsGrid}>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>{stats.totalSessions}</Text>
                <Text style={styles.statLabel}>Sessions</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>{stats.averageAccuracy}%</Text>
                <Text style={styles.statLabel}>Avg Accuracy</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>{stats.totalCards}</Text>
                <Text style={styles.statLabel}>Total Cards</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>{stats.totalCorrect}</Text>
                <Text style={styles.statLabel}>Correct</Text>
              </View>
            </View>
          )}
        </View>

        {/* Achievements Button */}
        <Pressable
          style={styles.achievementsButton}
          onPress={() => router.push('/game/achievement')}
        >
          <Trophy size={24} color={colors.neon.yellow} />
          <View style={styles.achievementsContent}>
            <Text style={styles.achievementsTitle}>Achievements</Text>
            <Text style={styles.achievementsSubtitle}>View your unlocked achievements</Text>
          </View>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  scrollContent: {
    padding: spacing[4],
    gap: spacing[6],
    paddingBottom: spacing[20],
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  settingsButton: {
    padding: spacing[2],
  },
  levelSection: {
    alignItems: 'center',
    gap: spacing[2],
  },
  xpBar: {
    width: '100%',
    gap: spacing[1],
    marginTop: spacing[4],
  },
  xpBarTrack: {
    height: 12,
    backgroundColor: colors.background.tertiary,
    borderRadius: 9999,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  xpBarFill: {
    height: '100%',
    backgroundColor: colors.neon.green,
  },
  section: {
    gap: spacing[3],
  },
  emptyState: {
    padding: spacing[8],
    alignItems: 'center',
    gap: spacing[2],
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[3],
  },
  statCard: {
    width: '48%',
    backgroundColor: colors.background.secondary,
    padding: spacing[4],
    borderRadius: 12,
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
  achievementsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    backgroundColor: colors.background.secondary,
    padding: spacing[4],
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  achievementsContent: {
    flex: 1,
  },
  achievementsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.foreground.primary,
  },
  achievementsSubtitle: {
    fontSize: 12,
    color: colors.foreground.secondary,
  },
})
