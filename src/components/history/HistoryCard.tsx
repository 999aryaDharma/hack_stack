import { useState } from 'react'
import { View, Text, Pressable, StyleSheet } from 'react-native'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  interpolate,
} from 'react-native-reanimated'
import { Card } from '@/types'
import { colors, typography, spacing } from '@/core/theme'
import { Badge } from '@/components/ui/Badge'

interface HistoryCardProps {
  card: Card
  onPress?: () => void
}

export function HistoryCard({ card, onPress }: HistoryCardProps) {
  const [isFlipped, setIsFlipped] = useState(false)
  const rotateValue = useSharedValue(0)

  const handleFlip = (): void => {
    const newRotate = isFlipped ? 0 : 180
    rotateValue.value = withSpring(newRotate, {
      damping: 15,
      stiffness: 80,
    })
    setIsFlipped(!isFlipped)
  }

  const handlePress = (): void => {
    if (onPress) {
      onPress()
    } else {
      handleFlip()
    }
  }

  const frontAnimatedStyle = useAnimatedStyle(() => {
    const rotateY = interpolate(rotateValue.value, [0, 180], [0, 180])

    return {
      transform: [{ rotateY: `${rotateY}deg` }],
      backfaceVisibility: 'hidden' as const,
    }
  })

  const backAnimatedStyle = useAnimatedStyle(() => {
    const rotateY = interpolate(rotateValue.value, [0, 180], [180, 360])

    return {
      transform: [{ rotateY: `${rotateY}deg` }],
      backfaceVisibility: 'hidden' as const,
    }
  })

  const getDifficultyColor = (): 'green' | 'yellow' | 'red' => {
    switch (card.difficulty) {
      case 'easy':
        return 'green'
      case 'mixed':
        return 'yellow'
      case 'hard':
        return 'red'
      default:
        return 'yellow'
    }
  }

  const getTypeLabel = (): string => {
    switch (card.type) {
      case 'snippet':
        return 'Snippet'
      case 'bug_hunter':
        return 'Bug Hunter'
      case 'refactor':
        return 'Refactor'
      case 'syntax_speed':
        return 'Syntax Speed'
      default:
        return card.type
    }
  }

  return (
    <Pressable onPress={handlePress} style={styles.container}>
      <View style={styles.cardWrapper}>
        <Animated.View style={[styles.card, styles.cardFront, frontAnimatedStyle]}>
          <View style={styles.header}>
            <Badge label={card.language} color="blue" size="sm" />
            <Badge label={card.difficulty} color={getDifficultyColor()} size="sm" />
          </View>

          <View style={styles.content}>
            <Text style={styles.typeLabel}>{getTypeLabel()}</Text>
            <Text style={styles.topic}>{card.topic}</Text>
            <Text style={styles.question} numberOfLines={6}>
              {card.content.question}
            </Text>
          </View>

          <View style={styles.footer}>
            <Text style={styles.hint}>Tap to reveal answer</Text>
          </View>
        </Animated.View>

        <Animated.View style={[styles.card, styles.cardBack, backAnimatedStyle]}>
          <View style={styles.header}>
            <Badge label="Answer" color="green" size="sm" />
            <Badge label={card.difficulty} color={getDifficultyColor()} size="sm" />
          </View>

          <View style={styles.content}>
            <Text style={styles.answer}>{card.content.answer}</Text>

            {card.content.explanation && (
              <View style={styles.explanationSection}>
                <Text style={styles.explanationLabel}>Explanation:</Text>
                <Text style={styles.explanation}>{card.content.explanation}</Text>
              </View>
            )}

            {card.content.wrongFeedback && (
              <View style={styles.feedbackSection}>
                <Text style={styles.feedbackLabel}>Common Mistake:</Text>
                <Text style={styles.feedback}>{card.content.wrongFeedback}</Text>
              </View>
            )}
          </View>

          <View style={styles.footer}>
            <Text style={styles.hint}>Tap to flip back</Text>
          </View>
        </Animated.View>
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing[3],
  },
  cardWrapper: {
    position: 'relative',
    height: 280,
  },
  card: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    backgroundColor: colors.background.secondary,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing[4],
    justifyContent: 'space-between',
  },
  cardFront: {
    zIndex: 2,
  },
  cardBack: {
    zIndex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    paddingVertical: spacing[3],
    gap: spacing[2],
  },
  typeLabel: {
    fontFamily: typography.fontFamily.codeMedium,
    fontSize: typography.fontSize.xs,
    color: colors.neon.purple,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  topic: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.fontSize.sm,
    color: colors.foreground.secondary,
  },
  question: {
    fontFamily: typography.fontFamily.code,
    fontSize: typography.fontSize.sm,
    color: colors.foreground.primary,
    lineHeight: typography.fontSize.sm * 1.5,
  },
  answer: {
    fontFamily: typography.fontFamily.code,
    fontSize: typography.fontSize.md,
    color: colors.neon.green,
    fontWeight: '700',
    marginBottom: spacing[3],
  },
  explanationSection: {
    gap: spacing[1],
  },
  explanationLabel: {
    fontFamily: typography.fontFamily.sansSemiBold,
    fontSize: typography.fontSize.xs,
    color: colors.foreground.secondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  explanation: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.fontSize.sm,
    color: colors.foreground.primary,
    lineHeight: typography.fontSize.sm * 1.5,
  },
  feedbackSection: {
    marginTop: spacing[2],
    gap: spacing[1],
  },
  feedbackLabel: {
    fontFamily: typography.fontFamily.sansSemiBold,
    fontSize: typography.fontSize.xs,
    color: colors.foreground.secondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  feedback: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.fontSize.sm,
    color: colors.neon.red,
    fontStyle: 'italic',
    lineHeight: typography.fontSize.sm * 1.5,
  },
  footer: {
    alignItems: 'center',
  },
  hint: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.fontSize.xs,
    color: colors.foreground.tertiary,
  },
})
