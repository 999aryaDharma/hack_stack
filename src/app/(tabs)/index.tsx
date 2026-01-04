import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native'
import { useRouter } from 'expo-router'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Play, Settings } from 'lucide-react-native'
import { colors, spacing, textStyles } from '@/core/theme'
import { useStore } from '@/store/slices'

export default function HomeScreen() {
  const router = useRouter()
  const currentXP = useStore((state) => state.currentXP)
  const currentLevel = useStore((state) => state.currentLevel)

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={textStyles.displayTitle}>HackStack</Text>
            <Text style={textStyles.bodySmall}>Level Up Your Code</Text>
          </View>
          <Pressable style={styles.settingsButton}>
            <Settings size={24} color={colors.foreground.secondary} />
          </Pressable>
        </View>

        {/* Level & XP Section */}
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

        {/* Quick Stats */}
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>7</Text>
            <Text style={styles.statLabel}>Streak</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>87%</Text>
            <Text style={styles.statLabel}>Accuracy</Text>
          </View>
        </View>

        {/* Main CTA */}
        <Pressable style={styles.mainButton} onPress={() => router.push('/game/loadout')}>
          <Play size={24} color={colors.background.primary} />
          <Text style={styles.mainButtonText}>Start Quick Session</Text>
        </Pressable>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <Pressable style={styles.actionButton}>
            <Text style={styles.actionButtonText}>Custom Loadout</Text>
          </Pressable>
          <Pressable style={styles.actionButton}>
            <Text style={styles.actionButtonText}>Review Deck</Text>
          </Pressable>
        </View>

        {/* Recent Topics */}
        <View style={styles.recentSection}>
          <Text style={textStyles.displaySubtitle}>Recent Topics</Text>
          <View style={styles.topicList}>
            <View style={styles.topicItem}>
              <Text style={textStyles.bodyBase}>JavaScript Arrays</Text>
              <Text style={styles.topicProgress}>75%</Text>
            </View>
            <View style={styles.topicItem}>
              <Text style={textStyles.bodyBase}>Python Async</Text>
              <Text style={styles.topicProgress}>60%</Text>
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
  statsGrid: {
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
    fontSize: 32,
    fontWeight: '700',
    color: colors.neon.green,
  },
  statLabel: {
    fontSize: 12,
    color: colors.foreground.secondary,
  },
  mainButton: {
    backgroundColor: colors.neon.green,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[2],
    paddingVertical: spacing[4],
    borderRadius: 12,
  },
  mainButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.background.primary,
  },
  quickActions: {
    flexDirection: 'row',
    gap: spacing[3],
  },
  actionButton: {
    flex: 1,
    backgroundColor: colors.background.secondary,
    paddingVertical: spacing[3],
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.foreground.primary,
  },
  recentSection: {
    gap: spacing[3],
  },
  topicList: {
    gap: spacing[2],
  },
  topicItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.background.secondary,
    padding: spacing[3],
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  topicProgress: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.neon.blue,
  },
})
