import { useState, useEffect } from 'react'
import { View, Text, TextInput, StyleSheet, Pressable } from 'react-native'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  withSequence,
} from 'react-native-reanimated'
import { Zap, Check, X } from 'lucide-react-native'
import { Card } from '@/types'
import { colors, typography, spacing } from '@/core/theme'
import { useHaptics } from '@/core/hooks/useHaptics'
import { Badge } from '../ui/Badge'

interface SyntaxSpeedCardProps {
  card: Card
  onSwipeLeft: () => void
  onSwipeRight: () => void
}

export function SyntaxSpeedCard({ card, onSwipeLeft, onSwipeRight }: SyntaxSpeedCardProps) {
  const timeLimit = card.content.timeLimit || 10
  const [userAnswer, setUserAnswer] = useState('')
  const [timeLeft, setTimeLeft] = useState(timeLimit)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [isCorrect, setIsCorrect] = useState(false)
  const { trigger } = useHaptics()

  const scale = useSharedValue(1)
  const progressWidth = useSharedValue(100)

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          handleTimeout()
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    const percentage = (timeLeft / timeLimit) * 100
    progressWidth.value = withTiming(percentage, { duration: 1000 })
  }, [timeLeft, timeLimit])

  const handleTimeout = (): void => {
    if (isSubmitted) return

    trigger('error')
    setIsSubmitted(true)
    setIsCorrect(false)

    setTimeout(() => {
      onSwipeLeft()
    }, 2000)
  }

  const handleSubmit = (): void => {
    if (isSubmitted) return

    const correct = userAnswer.trim().toLowerCase() === card.content.answer.toLowerCase()
    setIsCorrect(correct)
    setIsSubmitted(true)

    if (correct) {
      trigger('success')
      scale.value = withSequence(
        withTiming(1.1, { duration: 100 }),
        withTiming(1, { duration: 100 })
      )
      setTimeout(() => {
        onSwipeRight()
      }, 1500)
    } else {
      trigger('error')
      setTimeout(() => {
        onSwipeLeft()
      }, 2000)
    }
  }

  const progressAnimatedStyle = useAnimatedStyle(() => ({
    width: `${progressWidth.value}%`,
  }))

  const getProgressColor = (): string => {
    if (timeLeft <= 3) return colors.neon.red
    if (timeLeft <= 6) return colors.neon.yellow
    return colors.neon.green
  }

  const getDifficultyColor = (): 'green' | 'yellow' | 'red' => {
    switch (card.difficulty) {
      case 'easy':
        return 'green'
      case 'mixed':
        return 'yellow'
      case 'hard':
        return 'red'
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Zap size={20} color={colors.neon.yellow} />
            <Badge label="Syntax Speed" color="yellow" size="sm" />
          </View>
          <Badge label={card.difficulty} color={getDifficultyColor()} size="sm" />
        </View>

        {/* Timer */}
        <View style={styles.timerContainer}>
          <View style={styles.timerBar}>
            <Animated.View
              style={[
                styles.timerProgress,
                progressAnimatedStyle,
                { backgroundColor: getProgressColor() },
              ]}
            />
          </View>
          <Text style={[styles.timerText, { color: getProgressColor() }]}>{timeLeft}s</Text>
        </View>

        {/* Question */}
        <View style={styles.questionBlock}>
          <Text style={styles.questionText}>{card.content.question}</Text>
        </View>

        {/* Input */}
        {!isSubmitted ? (
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              value={userAnswer}
              onChangeText={setUserAnswer}
              placeholder="Type answer..."
              placeholderTextColor={colors.foreground.tertiary}
              autoFocus
              autoCapitalize="none"
              autoCorrect={false}
              onSubmitEditing={handleSubmit}
            />
            <Pressable
              style={[styles.submitButton, !userAnswer && styles.submitButtonDisabled]}
              onPress={handleSubmit}
              disabled={!userAnswer || isSubmitted}
            >
              <Text style={styles.submitButtonText}>Submit</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.resultContainer}>
            {isCorrect ? (
              <View style={styles.resultCorrect}>
                <Check size={32} color={colors.neon.green} />
                <Text style={styles.resultText}>Correct!</Text>
                <Text style={styles.resultAnswer}>{card.content.answer}</Text>
              </View>
            ) : (
              <View style={styles.resultWrong}>
                <X size={32} color={colors.neon.red} />
                <Text style={styles.resultText}>{timeLeft === 0 ? "Time's Up!" : 'Incorrect'}</Text>
                <Text style={styles.resultLabel}>Answer:</Text>
                <Text style={styles.resultAnswer}>{card.content.answer}</Text>
              </View>
            )}

            {/* Explanation */}
            <View style={styles.explanationContainer}>
              <Text style={styles.explanationText}>{card.content.explanation}</Text>
            </View>
          </View>
        )}

        {/* Topic */}
        <View style={styles.footer}>
          <Text style={styles.topicText}>{card.topic}</Text>
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: '100%',
  },
  card: {
    flex: 1,
    backgroundColor: colors.background.secondary,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing[4],
    borderBottomWidth: 1,
    borderBottomColor: `${colors.border}50`,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  timerContainer: {
    padding: spacing[4],
    paddingTop: spacing[3],
    paddingBottom: spacing[3],
    gap: spacing[2],
  },
  timerBar: {
    height: 8,
    backgroundColor: colors.background.tertiary,
    borderRadius: 9999,
    overflow: 'hidden',
  },
  timerProgress: {
    height: '100%',
    borderRadius: 9999,
  },
  timerText: {
    fontFamily: typography.fontFamily.display,
    fontSize: typography.fontSize.lg,
    fontWeight: '700',
    textAlign: 'center',
  },
  questionBlock: {
    backgroundColor: colors.code.background,
    margin: spacing[4],
    marginTop: 0,
    padding: spacing[4],
    borderRadius: 12,
    minHeight: 100,
  },
  questionText: {
    fontFamily: typography.fontFamily.code,
    fontSize: typography.fontSize.sm,
    color: colors.code.text,
    lineHeight: typography.fontSize.sm * 1.5,
  },
  inputContainer: {
    marginHorizontal: spacing[4],
    gap: spacing[3],
  },
  input: {
    backgroundColor: colors.background.tertiary,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.border,
    padding: spacing[4],
    fontFamily: typography.fontFamily.code,
    fontSize: typography.fontSize.md,
    color: colors.foreground.primary,
  },
  submitButton: {
    backgroundColor: colors.neon.yellow,
    borderRadius: 12,
    padding: spacing[4],
    alignItems: 'center',
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitButtonText: {
    fontFamily: typography.fontFamily.display,
    fontSize: typography.fontSize.md,
    fontWeight: '700',
    color: colors.background.primary,
  },
  resultContainer: {
    marginHorizontal: spacing[4],
    gap: spacing[3],
  },
  resultCorrect: {
    backgroundColor: `${colors.neon.green}20`,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.neon.green,
    padding: spacing[4],
    alignItems: 'center',
    gap: spacing[2],
  },
  resultWrong: {
    backgroundColor: `${colors.neon.red}20`,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.neon.red,
    padding: spacing[4],
    alignItems: 'center',
    gap: spacing[2],
  },
  resultText: {
    fontFamily: typography.fontFamily.display,
    fontSize: typography.fontSize.lg,
    fontWeight: '700',
    color: colors.foreground.primary,
  },
  resultLabel: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.fontSize.sm,
    color: colors.foreground.secondary,
  },
  resultAnswer: {
    fontFamily: typography.fontFamily.code,
    fontSize: typography.fontSize.md,
    fontWeight: '700',
    color: colors.neon.green,
  },
  explanationContainer: {
    padding: spacing[3],
    backgroundColor: colors.background.tertiary,
    borderRadius: 12,
  },
  explanationText: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.fontSize.sm,
    color: colors.foreground.primary,
    lineHeight: typography.fontSize.sm * 1.5,
  },
  footer: {
    padding: spacing[4],
    paddingTop: spacing[2],
    marginTop: 'auto',
  },
  topicText: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.fontSize.sm,
    color: colors.foreground.secondary,
  },
})
