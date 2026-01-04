import { useState, useEffect } from 'react'
import { View, Text, StyleSheet, Pressable, ActivityIndicator } from 'react-native'
import { useRouter } from 'expo-router'
import { SafeAreaView } from 'react-native-safe-area-context'
import { X } from 'lucide-react-native'
import { colors, spacing, textStyles } from '@/core/theme'
import { Card, UserAchievement } from '@/types'
import { useStore } from '@/store/slices'
import { deckService } from '@/features/deck/deckService'
import { historyService } from '@/features/history/historyService'
import { achievementService } from '@/features/gamification/achievementService'
import { calculateXP } from '@/features/gamification/xpCalculator'
import { GAME_CONFIG } from '@/constants/config'
import { SwipeCard } from '@/components/game/SwipeCard'
import { ComboCounter } from '@/components/game/ComboCounter'
import { LivesHUD } from '@/components/game/LiveHUD'
import { AchievementUnlockModal } from '@/components/game/AchievementUnlockModal'
import { useSounds } from '@/core/hooks/useSounds'
import { useScreenShake } from '@/core/hooks/useScreenShake'
import { logger } from '@/utils/logger'

export default function SwipeGameScreen() {
  const router = useRouter()
  const { play } = useSounds()
  const { trigger: triggerShake, animatedStyle: shakeStyle } = useScreenShake()

  const loadout = useStore((state) => state.loadout)
  const comboCount = useStore((state) => state.comboCount)
  const hardcoreMode = useStore((state) => state.hardcoreMode)
  const livesRemaining = useStore((state) => state.livesRemaining)
  const maxLives = useStore((state) => state.maxLives)

  const incrementCombo = useStore((state) => state.incrementCombo)
  const resetCombo = useStore((state) => state.resetCombo)
  const loseLife = useStore((state) => state.loseLife)
  const addXP = useStore((state) => state.addXP)
  const updateSessionStats = useStore((state) => state.updateSessionStats)

  const [cards, setCards] = useState<Card[]>([])
  const [currentCardIndex, setCurrentCardIndex] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [unlockedAchievement, setUnlockedAchievement] = useState<UserAchievement | null>(null)
  const [showAchievementModal, setShowAchievementModal] = useState(false)

  useEffect(() => {
    loadCards()
  }, [])

  useEffect(() => {
    // End session if no lives in hardcore mode
    if (hardcoreMode && livesRemaining === 0) {
      handleSessionEnd()
    }
  }, [livesRemaining, hardcoreMode])

  const loadCards = async (): Promise<void> => {
    if (!loadout) {
      router.back()
      return
    }

    try {
      setIsLoading(true)
      setError(null)

      // Try cache first
      const cached = await deckService.getCachedCards(loadout, loadout.sessionLength)

      if (cached.length >= loadout.sessionLength) {
        setCards(cached)
        logger.info('Using cached cards', { count: cached.length })
      } else {
        // Generate new cards
        const generated = await deckService.generateNewCards(loadout, loadout.sessionLength)
        setCards(generated)

        // Save to history
        for (const card of generated) {
          await historyService.saveCard(card)
        }

        logger.info('Generated new cards', { count: generated.length })
      }
    } catch (err) {
      logger.error('Failed to load cards', { error: err })
      setError('Failed to load cards. Please try again.')

      // Fallback to bundled cards
      try {
        const bundled = await deckService.getBundledCards(loadout, loadout.sessionLength)
        if (bundled.length > 0) {
          setCards(bundled)
          setError(null)
        }
      } catch {
        // Unable to load any cards
      }
    } finally {
      setIsLoading(false)
    }
  }

  const checkAchievements = async (): Promise<void> => {
    try {
      const userId = 'default_user' // TODO: Get from auth

      // Get current stats (simplified - should come from profileService)
      const stats = {
        totalSessions: 1,
        totalCardsSwiped: currentCardIndex + 1,
        totalCorrect: 0, // Should track this
        totalWrong: 0,
        accuracy: 0,
        bestCombo: comboCount,
        currentStreak: 0,
        longestStreak: 0,
        averageSessionDuration: 0,
        topLanguages: [],
        topicMastery: [],
      }

      const newAchievements = await achievementService.checkAchievements(userId, stats)

      if (newAchievements.length > 0) {
        // Show first achievement (can queue multiple later)
        const achievement = newAchievements[0]
        setUnlockedAchievement(achievement)
        setShowAchievementModal(true)

        // Award XP
        addXP(achievement.xpReward)

        logger.info('Achievement unlocked', {
          achievementId: achievement.achievementId,
          xpReward: achievement.xpReward,
        })
      }
    } catch (error) {
      logger.error('Failed to check achievements', { error })
    }
  }

  const handleSwipeRight = (): void => {
    // Correct answer
    play('correct')
    incrementCombo()

    const xp = calculateXP({
      baseXP: GAME_CONFIG.BASE_XP,
      combo: comboCount,
      difficulty: loadout?.difficulty || 'mixed',
      isSpeedBonus: false,
    })

    addXP(xp)
    checkAchievements()
    proceedToNext()
  }

  const handleSwipeLeft = (): void => {
    // Wrong answer or "Don't know"
    play('wrong')
    resetCombo()

    // Lose life in hardcore mode
    if (hardcoreMode) {
      loseLife()
      triggerShake()
    }

    updateSessionStats({ wrong: 1 })
    proceedToNext()
  }

  const proceedToNext = (): void => {
    if (currentCardIndex >= cards.length - 1) {
      // Session complete
      handleSessionEnd()
    } else {
      setCurrentCardIndex((prev) => prev + 1)
    }
  }

  const handleSessionEnd = (): void => {
    checkAchievements()
    router.replace('/game/summary')
  }

  const handleClose = (): void => {
    router.back()
  }

  const handleAchievementModalClose = (): void => {
    setShowAchievementModal(false)
    setUnlockedAchievement(null)
  }

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.neon.green} />
          <Text style={textStyles.bodyBase}>Generating cards...</Text>
        </View>
      </SafeAreaView>
    )
  }

  if (error || cards.length === 0) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.errorContainer}>
          <Text style={textStyles.displayTitle}>Oops!</Text>
          <Text style={textStyles.bodyBase}>{error || 'No cards available'}</Text>
          <Pressable style={styles.retryButton} onPress={loadCards}>
            <Text style={styles.retryText}>Retry</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    )
  }

  const currentCard = cards[currentCardIndex]

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={[styles.content, shakeStyle]}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={handleClose} style={styles.closeButton}>
            <X size={24} color={colors.foreground.primary} />
          </Pressable>

          <View style={styles.headerCenter}>
            <Text style={textStyles.bodyBase}>
              {currentCardIndex + 1} / {cards.length}
            </Text>
          </View>

          <View style={styles.headerRight}>
            <LivesHUD
              livesRemaining={livesRemaining}
              maxLives={maxLives}
              hardcoreMode={hardcoreMode}
            />
          </View>
        </View>

        {/* Combo Counter */}
        {comboCount > 0 && (
          <View style={styles.comboContainer}>
            <ComboCounter combo={comboCount} />
          </View>
        )}

        {/* Progress Bar */}
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              { width: `${((currentCardIndex + 1) / cards.length) * 100}%` },
            ]}
          />
        </View>

        {/* Card */}
        <View style={styles.cardContainer}>
          <SwipeCard
            card={currentCard}
            onSwipeLeft={handleSwipeLeft}
            onSwipeRight={handleSwipeRight}
          />
        </View>

        {/* Instructions */}
        <Text style={styles.instructions}>Swipe or use arrow keys</Text>
      </View>

      {/* Achievement Unlock Modal */}
      <AchievementUnlockModal
        achievement={unlockedAchievement}
        visible={showAchievementModal}
        onClose={handleAchievementModalClose}
      />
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
    gap: spacing[4],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  closeButton: {
    padding: spacing[2],
    width: 40,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerRight: {
    width: 120,
    alignItems: 'flex-end',
  },
  comboContainer: {
    alignItems: 'center',
  },
  progressBar: {
    height: 4,
    backgroundColor: colors.background.tertiary,
    borderRadius: 9999,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.neon.green,
  },
  cardContainer: {
    flex: 1,
    justifyContent: 'center',
    paddingVertical: spacing[8],
  },
  instructions: {
    textAlign: 'center',
    fontSize: 12,
    color: colors.foreground.tertiary,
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
  retryButton: {
    paddingHorizontal: spacing[6],
    paddingVertical: spacing[3],
    backgroundColor: colors.neon.green,
    borderRadius: 12,
  },
  retryText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.background.primary,
  },
})
