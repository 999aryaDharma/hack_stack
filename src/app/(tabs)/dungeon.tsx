import { useState, useEffect } from 'react'
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native'
import { useRouter } from 'expo-router'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Swords, Clock, CheckCircle, TrendingUp } from 'lucide-react-native'
import { colors, spacing, textStyles, shadows } from '@/core/theme'
import { dungeonService } from '@/features/dungeon/dungeonService'
import { Card } from '@/types'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'

interface DungeonStats {
  totalCards: number
  dueToday: number
  overdue: number
  mastered: number
  byLanguage: Record<string, number>
  byTopic: Record<string, number>
}

export default function DungeonScreen() {
  const router = useRouter()
  const [stats, setStats] = useState<DungeonStats | null>(null)
  const [dueCards, setDueCards] = useState<Card[]>([])
  const [overdueCards, setOverdueCards] = useState<Card[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDungeonData()
  }, [])

  const loadDungeonData = async (): Promise<void> => {
    setLoading(true)
    try {
      const [dungeonStats, due, overdue] = await Promise.all([
        dungeonService.getDungeonStats(),
        dungeonService.getDueCards(5),
        dungeonService.getOverdueCards(),
      ])

      setStats(dungeonStats)
      setDueCards(due)
      setOverdueCards(overdue)
    } catch (error) {
      console.error('Failed to load dungeon data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleQuickReview = (): void => {
    if (dueCards.length === 0) return
    router.push({
      pathname: '/game/swipe',
      params: { mode: 'review', cards: JSON.stringify(dueCards.slice(0, 5)) },
    })
  }

  const handleBossRush = (): void => {
    if (overdueCards.length === 0) return
    router.push({
      pathname: '/game/swipe',
      params: { mode: 'review', cards: JSON.stringify(overdueCards) },
    })
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.neon.purple} />
          <Text style={textStyles.bodyBase}>Loading dungeon...</Text>
        </View>
      </SafeAreaView>
    )
  }

  if (!stats) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.errorContainer}>
          <Text style={textStyles.displayTitle}>Error</Text>
          <Text style={textStyles.bodyBase}>Failed to load dungeon data</Text>
          <Button title="Retry" onPress={loadDungeonData} />
        </View>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={textStyles.displayTitle}>Review Dungeon</Text>
        <Text style={textStyles.bodySmall}>Master your failed cards through spaced repetition</Text>

        <View style={styles.statsGrid}>
          <View style={[styles.statCard, shadows.md]}>
            <Swords size={24} color={colors.neon.red} />
            <Text style={styles.statValue}>{stats.totalCards}</Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>

          <View style={[styles.statCard, shadows.md]}>
            <Clock size={24} color={colors.neon.yellow} />
            <Text style={styles.statValue}>{stats.dueToday}</Text>
            <Text style={styles.statLabel}>Due Today</Text>
          </View>

          <View style={[styles.statCard, shadows.md]}>
            <TrendingUp size={24} color={colors.neon.red} />
            <Text style={styles.statValue}>{stats.overdue}</Text>
            <Text style={styles.statLabel}>Overdue</Text>
          </View>

          <View style={[styles.statCard, shadows.md]}>
            <CheckCircle size={24} color={colors.neon.green} />
            <Text style={styles.statValue}>{stats.mastered}</Text>
            <Text style={styles.statLabel}>Mastered</Text>
          </View>
        </View>

        {stats.dueToday > 0 && (
          <View style={[styles.actionCard, shadows.md]}>
            <View style={styles.actionHeader}>
              <Text style={textStyles.displaySubtitle}>Quick Review</Text>
              <Badge label={`${stats.dueToday} cards`} color="blue" />
            </View>
            <Text style={textStyles.bodySmall}>
              Review cards due today to maintain your progress
            </Text>
            <Button
              title="Start Review"
              onPress={handleQuickReview}
              icon={<Clock size={20} color={colors.background.primary} />}
              style={{ marginTop: spacing[3] }}
            />
          </View>
        )}

        {stats.overdue > 0 && (
          <View style={[styles.actionCard, styles.overdueCard, shadows.md]}>
            <View style={styles.actionHeader}>
              <Text style={textStyles.displaySubtitle}>Boss Rush</Text>
              <Badge label={`${stats.overdue} cards`} color="red" />
            </View>
            <Text style={textStyles.bodySmall}>
              Tackle overdue cards to prevent knowledge decay
            </Text>
            <Button
              title="Start Boss Rush"
              onPress={handleBossRush}
              variant="secondary"
              icon={<Swords size={20} color={colors.foreground.primary} />}
              style={{ marginTop: spacing[3] }}
            />
          </View>
        )}

        {stats.totalCards === 0 && (
          <View style={styles.emptyState}>
            <Text style={textStyles.displaySubtitle}>No cards in dungeon</Text>
            <Text style={textStyles.bodyBase}>Cards you get wrong will appear here for review</Text>
          </View>
        )}

        {Object.keys(stats.byLanguage).length > 0 && (
          <View style={styles.section}>
            <Text style={textStyles.displaySubtitle}>By Language</Text>
            <View style={styles.tagGrid}>
              {Object.entries(stats.byLanguage).map(([language, count]) => (
                <View key={language} style={styles.tag}>
                  <Text style={styles.tagLabel}>{language}</Text>
                  <Text style={styles.tagCount}>{count}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {Object.keys(stats.byTopic).length > 0 && (
          <View style={styles.section}>
            <Text style={textStyles.displaySubtitle}>By Topic</Text>
            <View style={styles.tagGrid}>
              {Object.entries(stats.byTopic)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 10)
                .map(([topic, count]) => (
                  <View key={topic} style={styles.tag}>
                    <Text style={styles.tagLabel}>{topic}</Text>
                    <Text style={styles.tagCount}>{count}</Text>
                  </View>
                ))}
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  content: {
    padding: spacing[4],
    gap: spacing[6],
    paddingBottom: spacing[20],
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing[4],
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing[4],
    padding: spacing[4],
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
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    gap: spacing[2],
  },
  statValue: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.foreground.primary,
  },
  statLabel: {
    fontSize: 12,
    color: colors.foreground.secondary,
  },
  actionCard: {
    backgroundColor: colors.background.secondary,
    padding: spacing[4],
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing[2],
  },
  overdueCard: {
    borderColor: `${colors.neon.red}50`,
    backgroundColor: `${colors.neon.red}05`,
  },
  actionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  emptyState: {
    padding: spacing[8],
    alignItems: 'center',
    gap: spacing[2],
  },
  section: {
    gap: spacing[3],
  },
  tagGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[2],
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    borderRadius: 9999,
    backgroundColor: colors.background.tertiary,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tagLabel: {
    fontSize: 12,
    color: colors.foreground.primary,
  },
  tagCount: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.neon.purple,
  },
})
