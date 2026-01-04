import { useState, useEffect } from 'react'
import { View, Text, StyleSheet, ScrollView, Pressable, ActivityIndicator } from 'react-native'
import { useRouter } from 'expo-router'
import { SafeAreaView } from 'react-native-safe-area-context'
import { ArrowLeft, Trophy, Lock } from 'lucide-react-native'
import { colors, spacing, textStyles } from '@/core/theme'
import { UserAchievement, AchievementCategory } from '@/types'
import { achievementService } from '@/features/gamification/achievementService'
import { logger } from '@/utils/logger'

const CATEGORIES: { value: AchievementCategory; label: string }[] = [
  { value: 'progress', label: 'Progress' },
  { value: 'skill', label: 'Skill' },
  { value: 'streak', label: 'Streak' },
  { value: 'mastery', label: 'Mastery' },
  { value: 'social', label: 'Social' },
]

export default function AchievementsScreen() {
  const router = useRouter()
  const [achievements, setAchievements] = useState<UserAchievement[]>([])
  const [selectedCategory, setSelectedCategory] = useState<AchievementCategory | 'all'>('all')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadAchievements()
  }, [])

  const loadAchievements = async (): Promise<void> => {
    try {
      setLoading(true)
      const userId = 'default_user' // TODO: Get from auth
      const allAchievements = await achievementService.getUserAchievements(userId)
      setAchievements(allAchievements)
      logger.info('Achievements loaded', { count: allAchievements.length })
    } catch (error) {
      logger.error('Failed to load achievements', { error })
    } finally {
      setLoading(false)
    }
  }

  const filteredAchievements =
    selectedCategory === 'all'
      ? achievements
      : achievements.filter((a) => a.category === selectedCategory)

  const unlockedCount = achievements.filter((a) => a.isUnlocked).length
  const totalCount = achievements.length
  const percentage = totalCount > 0 ? Math.round((unlockedCount / totalCount) * 100) : 0

  const getRarityColor = (rarity: string): string => {
    switch (rarity) {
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

  const renderAchievementCard = (achievement: UserAchievement) => {
    const rarityColor = getRarityColor(achievement.rarity)
    const isLocked = !achievement.isUnlocked

    return (
      <View key={achievement.id} style={[styles.achievementCard, isLocked && styles.lockedCard]}>
        <View
          style={[
            styles.iconContainer,
            { borderColor: rarityColor },
            isLocked && styles.lockedIcon,
          ]}
        >
          {isLocked ? (
            <Lock size={24} color={colors.foreground.tertiary} />
          ) : (
            <Trophy size={24} color={rarityColor} />
          )}
        </View>

        <View style={styles.achievementInfo}>
          <View style={styles.achievementHeader}>
            <Text style={[textStyles.bodyLarge, isLocked && styles.lockedText]}>
              {achievement.name}
            </Text>
            <Text style={[styles.rarityBadge, { color: rarityColor }]}>
              {achievement.rarity.toUpperCase()}
            </Text>
          </View>

          <Text style={[textStyles.bodySmall, isLocked && styles.lockedText]}>
            {achievement.description}
          </Text>

          {/* Progress Bar */}
          {!achievement.isUnlocked && achievement.progressTarget > 0 && (
            <View style={styles.progressContainer}>
              <View style={styles.progressBar}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${(achievement.progressCurrent / achievement.progressTarget) * 100}%`,
                      backgroundColor: rarityColor,
                    },
                  ]}
                />
              </View>
              <Text style={styles.progressText}>
                {achievement.progressCurrent} / {achievement.progressTarget}
              </Text>
            </View>
          )}

          {/* XP Reward */}
          <View style={styles.rewardContainer}>
            <Text style={styles.rewardText}>Reward: +{achievement.xpReward} XP</Text>
            {achievement.unlockedAt && (
              <Text style={styles.unlockedDate}>
                Unlocked: {new Date(achievement.unlockedAt).toLocaleDateString()}
              </Text>
            )}
          </View>
        </View>
      </View>
    )
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.neon.green} />
          <Text style={textStyles.bodyBase}>Loading achievements...</Text>
        </View>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backButton}>
            <ArrowLeft size={24} color={colors.foreground.primary} />
          </Pressable>
          <Text style={textStyles.displayTitle}>Achievements</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Stats Summary */}
        <View style={styles.statsCard}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{unlockedCount}</Text>
            <Text style={styles.statLabel}>Unlocked</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{totalCount}</Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{percentage}%</Text>
            <Text style={styles.statLabel}>Complete</Text>
          </View>
        </View>

        {/* Category Filter */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
          <Pressable
            style={[styles.filterButton, selectedCategory === 'all' && styles.filterButtonActive]}
            onPress={() => setSelectedCategory('all')}
          >
            <Text
              style={[
                styles.filterButtonText,
                selectedCategory === 'all' && styles.filterButtonTextActive,
              ]}
            >
              All
            </Text>
          </Pressable>

          {CATEGORIES.map((category) => (
            <Pressable
              key={category.value}
              style={[
                styles.filterButton,
                selectedCategory === category.value && styles.filterButtonActive,
              ]}
              onPress={() => setSelectedCategory(category.value)}
            >
              <Text
                style={[
                  styles.filterButtonText,
                  selectedCategory === category.value && styles.filterButtonTextActive,
                ]}
              >
                {category.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Achievements List */}
        <View style={styles.achievementsList}>
          {filteredAchievements.length === 0 ? (
            <View style={styles.emptyState}>
              <Trophy size={48} color={colors.foreground.tertiary} />
              <Text style={textStyles.bodyBase}>No achievements in this category</Text>
            </View>
          ) : (
            filteredAchievements.map(renderAchievementCard)
          )}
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
    paddingBottom: spacing[20],
    gap: spacing[4],
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing[4],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    padding: spacing[2],
  },
  statsCard: {
    flexDirection: 'row',
    backgroundColor: colors.background.secondary,
    padding: spacing[4],
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'space-around',
  },
  statItem: {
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
  statDivider: {
    width: 1,
    backgroundColor: colors.border,
  },
  filterScroll: {
    flexGrow: 0,
  },
  filterButton: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    borderRadius: 9999,
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: spacing[2],
  },
  filterButtonActive: {
    backgroundColor: colors.neon.green,
    borderColor: colors.neon.green,
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.foreground.secondary,
  },
  filterButtonTextActive: {
    color: colors.background.primary,
  },
  achievementsList: {
    gap: spacing[3],
  },
  achievementCard: {
    flexDirection: 'row',
    backgroundColor: colors.background.secondary,
    padding: spacing[4],
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing[3],
  },
  lockedCard: {
    opacity: 0.6,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.background.tertiary,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockedIcon: {
    borderColor: colors.border,
  },
  achievementInfo: {
    flex: 1,
    gap: spacing[2],
  },
  achievementHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rarityBadge: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },
  lockedText: {
    color: colors.foreground.tertiary,
  },
  progressContainer: {
    gap: spacing[1],
  },
  progressBar: {
    height: 6,
    backgroundColor: colors.background.tertiary,
    borderRadius: 9999,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 9999,
  },
  progressText: {
    fontSize: 11,
    color: colors.foreground.tertiary,
  },
  rewardContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rewardText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.neon.yellow,
  },
  unlockedDate: {
    fontSize: 11,
    color: colors.foreground.tertiary,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing[8],
    gap: spacing[2],
  },
})
