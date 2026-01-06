import { useState, useEffect, useCallback } from 'react'
import { View, Text, StyleSheet, Pressable, ActivityIndicator } from 'react-native'
import { useRouter } from 'expo-router'
import { SafeAreaView } from 'react-native-safe-area-context'
import { X } from 'lucide-react-native'
import { colors, spacing, textStyles } from '@/core/theme'
import { Card } from '@/types'
import { useStore } from '@/store/slices'
import { deckService } from '@/features/deck/deckService'
import { historyService } from '@/features/history/historyService'
import { dungeonService } from '@/features/dungeon/dungeonService'
import { calculateXP } from '@/features/gamification/xpCalculator'
import { GAME_CONFIG } from '@/constants/config'
import { CardRouter } from '@/components/game/CardRouter'
import { ComboCounter } from '@/components/game/ComboCounter'
import { LivesHUD } from '@/components/game/LiveHUD'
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
  const [isProcessingSwipe, setIsProcessingSwipe] = useState(false)

  useEffect(() => {
    loadCards()
  }, [])

  useEffect(() => {
    if (hardcoreMode && livesRemaining === 0) {
      handleSessionEnd()
    }
  }, [livesRemaining, hardcoreMode])

  const loadCards = async (): Promise<void> => {
    if (!loadout) {
      logger.warn('No loadout found, redirecting back')
      router.back()
      return
    }

    try {
      setIsLoading(true)
      setError(null)

      logger.info('Loading cards with loadout', { loadout })
      const loadedCards = await deckService.loadCards(loadout)

      if (loadedCards.length === 0) {
        throw new Error('No cards available for this loadout')
      }

      setCards(loadedCards)
      logger.info('Cards loaded successfully', { count: loadedCards.length })

      // Save cards to history
      for (const card of loadedCards) {
        try {
          await historyService.saveCard(card)
        } catch (historyError) {
          logger.warn('Failed to save card to history', { error: historyError, cardId: card.id })
        }
      }
    } catch (err) {
      logger.error('Failed to load cards', { error: err })
      setError(err instanceof Error ? err.message : 'Failed to load cards. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleSwipeRight = async (): Promise<void> => {
    if (isProcessingSwipe) return
    setIsProcessingSwipe(true)

    try {
      play('correct')
      incrementCombo()

      const xp = calculateXP({
        baseXP: GAME_CONFIG.BASE_XP,
        combo: comboCount,
        difficulty: loadout?.difficulty || 'mixed',
        isSpeedBonus: false,
      })

      addXP(xp)
      logger.debug('Swipe right - Correct', { xp, combo: comboCount })

      await new Promise((resolve) => setTimeout(resolve, 300))
      proceedToNext()
    } finally {
      setIsProcessingSwipe(false)
    }
  }

  const handleSwipeLeft = async (): Promise<void> => {
    if (isProcessingSwipe) return
    setIsProcessingSwipe(true)

    try {
      play('wrong')
      resetCombo()

      // Add to Dungeon (SRS)
      const currentCard = cards[currentCardIndex]
      if (currentCard) {
        try {
          await dungeonService.addToDungeon(currentCard)
        } catch (error) {
          logger.warn('Failed to add wrong card to dungeon', { error, cardId: currentCard.id })
        }
      }

      if (hardcoreMode) {
        loseLife()
        triggerShake()
      }

      updateSessionStats({ wrong: 1 })
      logger.debug('Swipe left - Wrong', { hardcoreMode, livesRemaining })

      await new Promise((resolve) => setTimeout(resolve, 300))

      if (hardcoreMode && livesRemaining - 1 <= 0) {
        handleSessionEnd()
      } else {
        proceedToNext()
      }
    } finally {
      setIsProcessingSwipe(false)
    }
  }

  const proceedToNext = (): void => {
    const nextIndex = currentCardIndex + 1
    logger.debug('Proceeding to next card', {
      currentIndex: currentCardIndex,
      nextIndex,
      totalCards: cards.length,
    })

    if (nextIndex >= cards.length) {
      logger.info('Session complete')
      handleSessionEnd()
    } else {
      setCurrentCardIndex(nextIndex)
    }
  }

  const handleSessionEnd = (): void => {
    logger.info('Ending session', {
      cardsCompleted: currentCardIndex + 1,
      totalCards: cards.length,
    })
    router.replace('/game/summary')
  }

  const handleClose = (): void => {
    router.back()
  }

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.neon.green} />
          <Text style={textStyles.bodyBase}>Loading cards...</Text>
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
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    )
  }

  const currentCard = cards[currentCardIndex]
  const progress = ((currentCardIndex + 1) / cards.length) * 100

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
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>

        {/* Card */}
        <View style={styles.cardContainer} key={currentCard.id}>
          <CardRouter
            card={currentCard}
            onSwipeLeft={handleSwipeLeft}
            onSwipeRight={handleSwipeRight}
          />
        </View>

        {/* Instructions */}
        <Text style={styles.instructions}>Swipe to answer</Text>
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
  backButton: {
    paddingHorizontal: spacing[6],
    paddingVertical: spacing[3],
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.foreground.primary,
  },
})
