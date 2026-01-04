import { useState, useEffect } from 'react'
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native'
import { useRouter } from 'expo-router'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Settings, Trophy } from 'lucide-react-native'
import { colors, spacing, textStyles } from '@/core/theme'
import { useStore } from '@/store/slices'
import { MasteryProgress, OverallMastery } from '@/components/game/MasteryVisualization'
import { logger } from '@/utils/logger'

interface TopicMasteryData {
  language: string
  topic: string
  masteryScore: number
  cardsReviewed: number
  lastPracticed: number
}

export default function ProfileScreen() {
  const router = useRouter()
  const currentXP = useStore((state) => state.currentXP)
  const currentLevel = useStore((state) => state.currentLevel)

  const [topicMastery, setTopicMastery] = useState<TopicMasteryData[]>([])
  const [overallScore, setOverallScore] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadMasteryData()
  }, [])

  const loadMasteryData = async (): Promise<void> => {
    try {
      setLoading(true)

      // TODO: Fetch from database
      // This is mock data for now
      const mockData: TopicMasteryData[] = [
        {
          language: 'JavaScript',
          topic: 'Arrays',
          masteryScore: 85,
          cardsReviewed: 45,
          lastPracticed: Date.now() - 1000 * 60 * 60 * 24, // 1 day ago
        },
        {
          language: 'JavaScript',
          topic: 'Closures',
          masteryScore: 72,
          cardsReviewed: 32,
          lastPracticed: Date.now() - 1000 * 60 * 60 * 24 * 3, // 3 days ago
        },
        {
          language: 'Python',
          topic: 'Async/Await',
          masteryScore: 65,
          cardsReviewed: 28,
          lastPracticed: Date.now() - 1000 * 60 * 60 * 24 * 7, // 1 week ago
        },
        {
          language: 'TypeScript',
          topic: 'Generics',
          masteryScore: 45,
          cardsReviewed: 18,
          lastPracticed: Date.now() - 1000 * 60 * 60 * 24 * 14, // 2 weeks ago
        },
      ]

      setTopicMastery(mockData)

      // Calculate overall score
      const totalScore = mockData.reduce((sum, item) => sum + item.masteryScore, 0)
      const avgScore = mockData.length > 0 ? Math.round(totalScore / mockData.length) : 0
      setOverallScore(avgScore)

      logger.info('Mastery data loaded', { topicCount: mockData.length, overallScore: avgScore })
    } catch (error) {
      logger.error('Failed to load mastery data', { error })
    } finally {
      setLoading(false)
    }
  }

  const masteredTopics = topicMastery.filter((t) => t.masteryScore >= 90).length
  const totalTopics = topicMastery.length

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
              <View style={[styles.xpBarFill, { width: '65%' }]} />
            </View>
            <Text style={textStyles.caption}>{currentXP} / 3,162 XP</Text>
          </View>
        </View>

        {/* Overall Mastery */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={textStyles.displaySubtitle}>Overall Mastery</Text>
            <Pressable onPress={() => router.push('/achievements')}>
              <Trophy size={20} color={colors.neon.yellow} />
            </Pressable>
          </View>

          <OverallMastery
            overallScore={overallScore}
            totalTopics={totalTopics}
            masteredTopics={masteredTopics}
          />
        </View>

        {/* Topic Mastery */}
        <View style={styles.section}>
          <Text style={textStyles.displaySubtitle}>Topic Progress</Text>

          {loading ? (
            <View style={styles.loadingContainer}>
              <Text style={textStyles.bodySmall}>Loading mastery data...</Text>
            </View>
          ) : topicMastery.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={textStyles.bodyBase}>No topics practiced yet</Text>
              <Text style={textStyles.bodySmall}>Start a session to track your progress</Text>
            </View>
          ) : (
            <View style={styles.topicList}>
              {topicMastery.map((item, index) => (
                <MasteryProgress
                  key={index}
                  language={item.language}
                  topic={item.topic}
                  masteryScore={item.masteryScore}
                  cardsReviewed={item.cardsReviewed}
                  lastPracticed={item.lastPracticed}
                  showDetails
                />
              ))}
            </View>
          )}
        </View>

        {/* Quick Stats */}
        <View style={styles.section}>
          <Text style={textStyles.displaySubtitle}>Statistics</Text>

          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>7</Text>
              <Text style={styles.statLabel}>Day Streak</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>87%</Text>
              <Text style={styles.statLabel}>Avg Accuracy</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>156</Text>
              <Text style={styles.statLabel}>Total Sessions</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>2.4k</Text>
              <Text style={styles.statLabel}>Cards Swiped</Text>
            </View>
          </View>
        </View>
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
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  topicList: {
    gap: spacing[3],
  },
  loadingContainer: {
    padding: spacing[6],
    alignItems: 'center',
  },
  emptyState: {
    padding: spacing[6],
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
})
