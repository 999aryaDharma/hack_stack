import { useState } from 'react'
import { View, Text, Pressable, StyleSheet, Dimensions, ScrollView } from 'react-native'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  withSpring,
} from 'react-native-reanimated'
import { Bug, Check, X } from 'lucide-react-native'
import { Card } from '@/types'
import { colors, typography, spacing } from '@/core/theme'
import { useHaptics } from '@/core/hooks/useHaptics'
import { Badge } from '../ui/Badge'

const { width: SCREEN_WIDTH } = Dimensions.get('window')

interface BugHunterCardProps {
  card: Card
  onSwipeLeft: () => void
  onSwipeRight: () => void
}

export function BugHunterCard({ card, onSwipeLeft, onSwipeRight }: BugHunterCardProps) {
  const [selectedOption, setSelectedOption] = useState<string | null>(null)
  const [revealed, setRevealed] = useState(false)
  const { trigger } = useHaptics()
  const scale = useSharedValue(1)

  const handleOptionSelect = (option: string): void => {
    if (revealed) return

    trigger('light')
    setSelectedOption(option)

    // Auto reveal after selection
    setTimeout(() => {
      setRevealed(true)
      trigger('medium')

      // Auto proceed after showing result
      setTimeout(() => {
        const isCorrect = option === card.content.answer
        if (isCorrect) {
          onSwipeRight()
        } else {
          onSwipeLeft()
        }
      }, 2000)
    }, 300)
  }

  const isCorrectAnswer = (option: string): boolean => {
    return option === card.content.answer
  }

  const getOptionStyle = (option: string) => {
    if (!revealed) {
      return selectedOption === option ? styles.optionSelected : styles.option
    }

    if (isCorrectAnswer(option)) {
      return [styles.option, styles.optionCorrect]
    }

    if (selectedOption === option && !isCorrectAnswer(option)) {
      return [styles.option, styles.optionWrong]
    }

    return styles.option
  }

  const getOptionIcon = (option: string) => {
    if (!revealed) return null

    if (isCorrectAnswer(option)) {
      return <Check size={20} color={colors.neon.green} />
    }

    if (selectedOption === option && !isCorrectAnswer(option)) {
      return <X size={20} color={colors.neon.red} />
    }

    return null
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
            <Bug size={20} color={colors.neon.purple} />
            <Badge label="Bug Hunter" color="purple" size="sm" />
          </View>
          <Badge label={card.difficulty} color={getDifficultyColor()} size="sm" />
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Code Block */}
          <View style={styles.codeBlock}>
            {card.content.question.split('\n').map((line, index) => (
              <View key={index} style={styles.codeLine}>
                <Text style={styles.lineNumber}>{index + 1}</Text>
                <Text style={styles.codeText}>{line}</Text>
              </View>
            ))}
          </View>

          {/* Options */}
          <View style={styles.optionsContainer}>
            <Text style={styles.optionsLabel}>Find the bug:</Text>
            {card.content.options?.map((option, index) => (
              <Pressable
                key={index}
                style={getOptionStyle(option)}
                onPress={() => handleOptionSelect(option)}
                disabled={revealed}
              >
                <View style={styles.optionContent}>
                  <View style={styles.optionBullet}>
                    <Text style={styles.optionBulletText}>{String.fromCharCode(65 + index)}</Text>
                  </View>
                  <Text style={styles.optionText}>{option}</Text>
                  {getOptionIcon(option)}
                </View>
              </Pressable>
            ))}
          </View>

          {/* Explanation (shown after reveal) */}
          {revealed && (
            <View style={styles.explanationContainer}>
              <Text style={styles.explanationLabel}>Explanation:</Text>
              <Text style={styles.explanationText}>{card.content.explanation}</Text>
            </View>
          )}

          {/* Topic */}
          <View style={styles.footer}>
            <Text style={styles.topicText}>{card.topic}</Text>
          </View>
        </ScrollView>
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
  scrollContent: {
    paddingBottom: spacing[4],
  },
  codeBlock: {
    backgroundColor: colors.code.background,
    margin: spacing[4],
    marginTop: 0,
    padding: spacing[4],
    borderRadius: 12,
  },
  codeLine: {
    flexDirection: 'row',
    gap: spacing[3],
  },
  lineNumber: {
    fontFamily: typography.fontFamily.code,
    fontSize: typography.fontSize.sm,
    color: colors.foreground.tertiary,
    width: 20,
    textAlign: 'right',
  },
  codeText: {
    flex: 1,
    fontFamily: typography.fontFamily.code,
    fontSize: typography.fontSize.sm,
    color: colors.code.text,
    lineHeight: typography.fontSize.sm * 1.5,
  },
  optionsContainer: {
    marginHorizontal: spacing[4],
    gap: spacing[2],
  },
  optionsLabel: {
    fontFamily: typography.fontFamily.sansSemiBold,
    fontSize: typography.fontSize.sm,
    color: colors.foreground.secondary,
    marginBottom: spacing[1],
  },
  option: {
    backgroundColor: colors.background.tertiary,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.border,
    padding: spacing[3],
  },
  optionSelected: {
    backgroundColor: `${colors.neon.blue}20`,
    borderColor: colors.neon.blue,
  },
  optionCorrect: {
    backgroundColor: `${colors.neon.green}20`,
    borderColor: colors.neon.green,
  },
  optionWrong: {
    backgroundColor: `${colors.neon.red}20`,
    borderColor: colors.neon.red,
  },
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  optionBullet: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.neon.purple,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionBulletText: {
    fontFamily: typography.fontFamily.display,
    fontSize: typography.fontSize.xs,
    color: colors.background.primary,
    fontWeight: '700',
  },
  optionText: {
    flex: 1,
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.fontSize.sm,
    color: colors.foreground.primary,
  },
  explanationContainer: {
    marginHorizontal: spacing[4],
    marginTop: spacing[3],
    padding: spacing[3],
    backgroundColor: `${colors.neon.blue}10`,
    borderRadius: 12,
    gap: spacing[1],
  },
  explanationLabel: {
    fontFamily: typography.fontFamily.sansSemiBold,
    fontSize: typography.fontSize.xs,
    color: colors.neon.blue,
    textTransform: 'uppercase',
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
    marginTop: spacing[2],
  },
  topicText: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.fontSize.sm,
    color: colors.foreground.secondary,
  },
})
