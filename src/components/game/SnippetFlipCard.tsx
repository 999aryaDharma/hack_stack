import { useState } from 'react'
import { View, Text, StyleSheet, Pressable, Dimensions, ScrollView } from 'react-native'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  interpolate,
  runOnJS,
} from 'react-native-reanimated'
import { GestureDetector, Gesture } from 'react-native-gesture-handler'
import { Eye, EyeOff, ArrowLeft, ArrowRight } from 'lucide-react-native'
import { Card } from '@/types'
import { colors, typography, spacing } from '@/core/theme'
import { useHaptics } from '@/core/hooks/useHaptics'
import { Badge } from '../ui/Badge'

const { width: SCREEN_WIDTH } = Dimensions.get('window')
const SWIPE_THRESHOLD = 120

interface SnippetFlipCardProps {
  card: Card
  onSwipeLeft: () => void
  onSwipeRight: () => void
}

export function SnippetFlipCard({ card, onSwipeLeft, onSwipeRight }: SnippetFlipCardProps) {
  const [isFlipped, setIsFlipped] = useState(false)
  const { trigger } = useHaptics()

  const rotateY = useSharedValue(0)
  const translateX = useSharedValue(0)
  const translateY = useSharedValue(0)

  const handleFlip = (): void => {
    const newValue = isFlipped ? 0 : 180
    rotateY.value = withTiming(newValue, { duration: 300 })
    setIsFlipped(!isFlipped)
    trigger('light')
  }

  const gesture = Gesture.Pan()
    .onUpdate((event) => {
      // Only allow swipe when card is flipped
      if (isFlipped) {
        translateX.value = event.translationX
        translateY.value = event.translationY
      }
    })
    .onEnd((event) => {
      if (!isFlipped) {
        // Reset if not flipped
        translateX.value = withTiming(0)
        translateY.value = withTiming(0)
        return
      }

      const velocityX = event.velocityX

      if (translateX.value < -SWIPE_THRESHOLD) {
        // Swipe Left
        translateX.value = withTiming(-SCREEN_WIDTH * 1.5)
        runOnJS(onSwipeLeft)()
      } else if (translateX.value > SWIPE_THRESHOLD) {
        // Swipe Right
        translateX.value = withTiming(SCREEN_WIDTH * 1.5)
        runOnJS(onSwipeRight)()
      } else {
        // Snap back
        translateX.value = withTiming(0)
        translateY.value = withTiming(0)
      }
    })

  const frontAnimatedStyle = useAnimatedStyle(() => {
    const rotate = interpolate(rotateY.value, [0, 180], [0, 180])
    const opacity = interpolate(rotateY.value, [0, 90, 180], [1, 0, 0])

    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { rotateY: `${rotate}deg` },
      ],
      opacity,
    }
  })

  const backAnimatedStyle = useAnimatedStyle(() => {
    const rotate = interpolate(rotateY.value, [0, 180], [180, 360])
    const opacity = interpolate(rotateY.value, [0, 90, 180], [0, 0, 1])

    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { rotateY: `${rotate}deg` },
      ],
      opacity,
    }
  })

  const leftIndicatorStyle = useAnimatedStyle(() => {
    const opacity = interpolate(translateX.value, [-SCREEN_WIDTH / 2, 0], [1, 0])
    return { opacity }
  })

  const rightIndicatorStyle = useAnimatedStyle(() => {
    const opacity = interpolate(translateX.value, [0, SCREEN_WIDTH / 2], [0, 1])
    return { opacity }
  })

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
    <GestureDetector gesture={gesture}>
      <View style={styles.container}>
        {/* Swipe indicators (only visible when flipped) */}
        {isFlipped && (
          <>
            <Animated.View style={[styles.indicator, styles.leftIndicator, leftIndicatorStyle]}>
              <View style={[styles.indicatorCircle, { borderColor: colors.neon.red }]}>
                <ArrowLeft size={32} color={colors.neon.red} />
              </View>
              <Text style={[styles.indicatorText, { color: colors.neon.red }]}>Don't Know</Text>
            </Animated.View>

            <Animated.View style={[styles.indicator, styles.rightIndicator, rightIndicatorStyle]}>
              <View style={[styles.indicatorCircle, { borderColor: colors.neon.green }]}>
                <ArrowRight size={32} color={colors.neon.green} />
              </View>
              <Text style={[styles.indicatorText, { color: colors.neon.green }]}>I Know This</Text>
            </Animated.View>
          </>
        )}

        {/* Front Side - Question */}
        <Animated.View style={[styles.cardSide, styles.front, frontAnimatedStyle]}>
          <View style={styles.card}>
            {/* Header */}
            <View style={styles.header}>
              <Badge label={card.language} color="blue" />
              <Badge label={card.difficulty} color={getDifficultyColor()} />
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>
              {/* Code block */}
              <View style={styles.codeBlock}>
                <Text style={styles.codeText}>{card.content.question}</Text>
              </View>

              {/* Topic */}
              <View style={styles.topicContainer}>
                <Text style={styles.topicText}>{card.topic}</Text>
              </View>
            </ScrollView>

            {/* Tap to Flip Hint */}
            <Pressable style={styles.flipButton} onPress={handleFlip}>
              <Eye size={20} color={colors.neon.blue} />
              <Text style={styles.flipButtonText}>Tap to reveal answer</Text>
            </Pressable>
          </View>
        </Animated.View>

        {/* Back Side - Answer */}
        <Animated.View style={[styles.cardSide, styles.back, backAnimatedStyle]}>
          <View style={styles.card}>
            {/* Header */}
            <View style={styles.header}>
              <Badge label="Answer" color="green" />
              <Pressable onPress={handleFlip}>
                <EyeOff size={20} color={colors.foreground.secondary} />
              </Pressable>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>
              {/* Answer */}
              <View style={styles.answerBlock}>
                <Text style={styles.answerLabel}>Output:</Text>
                <Text style={styles.answerText}>{card.content.answer}</Text>
              </View>

              {/* Explanation */}
              <View style={styles.explanationBlock}>
                <Text style={styles.explanationLabel}>Explanation:</Text>
                <Text style={styles.explanationText}>{card.content.explanation}</Text>
              </View>
            </ScrollView>

            {/* Swipe hints */}
            <View style={styles.hintsRow}>
              <View style={styles.hint}>
                <ArrowLeft size={16} color={colors.neon.red} />
                <Text style={[styles.hintLabel, { color: colors.neon.red }]}>Don't Know</Text>
              </View>
              <View style={styles.hint}>
                <Text style={[styles.hintLabel, { color: colors.neon.green }]}>I Know This</Text>
                <ArrowRight size={16} color={colors.neon.green} />
              </View>
            </View>
          </View>
        </Animated.View>
      </View>
    </GestureDetector>
  )
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: '100%',
    position: 'relative',
  },
  cardSide: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    backfaceVisibility: 'hidden',
  },
  front: {
    zIndex: 2,
  },
  back: {
    zIndex: 1,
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
  scrollContent: {
    flexGrow: 1,
  },
  codeBlock: {
    backgroundColor: colors.code.background,
    margin: spacing[4],
    marginTop: 0,
    marginBottom: spacing[3],
    padding: spacing[4],
    borderRadius: 12,
    flex: 1,
  },
  codeText: {
    fontFamily: typography.fontFamily.code,
    fontSize: typography.fontSize.sm,
    color: colors.code.text,
    lineHeight: typography.fontSize.sm * typography.lineHeight.relaxed,
  },
  topicContainer: {
    paddingHorizontal: spacing[4],
    paddingBottom: spacing[3],
  },
  topicText: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.fontSize.sm,
    color: colors.foreground.secondary,
  },
  flipButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[2],
    padding: spacing[3],
    marginHorizontal: spacing[4],
    marginBottom: spacing[4],
    backgroundColor: `${colors.neon.blue}20`,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: `${colors.neon.blue}50`,
  },
  flipButtonText: {
    fontFamily: typography.fontFamily.sansSemiBold,
    fontSize: typography.fontSize.sm,
    color: colors.neon.blue,
    fontWeight: '600',
  },
  answerBlock: {
    margin: spacing[4],
    marginTop: 0,
    padding: spacing[4],
    backgroundColor: `${colors.neon.green}20`,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: `${colors.neon.green}50`,
    gap: spacing[2],
  },
  answerLabel: {
    fontFamily: typography.fontFamily.display,
    fontSize: typography.fontSize.xs,
    color: colors.neon.green,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  answerText: {
    fontFamily: typography.fontFamily.codeBold,
    fontSize: typography.fontSize.md,
    color: colors.neon.green,
    lineHeight: typography.fontSize.md * typography.lineHeight.relaxed,
  },
  explanationBlock: {
    marginHorizontal: spacing[4],
    marginBottom: spacing[3],
    gap: spacing[2],
  },
  explanationLabel: {
    fontFamily: typography.fontFamily.sansSemiBold,
    fontSize: typography.fontSize.xs,
    color: colors.foreground.secondary,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  explanationText: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.fontSize.sm,
    color: colors.foreground.primary,
    lineHeight: typography.fontSize.sm * typography.lineHeight.normal,
  },
  hintsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: spacing[4],
    paddingTop: spacing[2],
    borderTopWidth: 1,
    borderTopColor: `${colors.border}50`,
    marginTop: 'auto',
  },
  hint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  hintLabel: {
    fontFamily: typography.fontFamily.display,
    fontSize: typography.fontSize.xs,
    fontWeight: '700',
  },
  indicator: {
    position: 'absolute',
    top: '50%',
    zIndex: 20,
    marginTop: -60,
    alignItems: 'center',
    gap: spacing[2],
  },
  leftIndicator: {
    right: spacing[4],
  },
  rightIndicator: {
    left: spacing[4],
  },
  indicatorCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: `${colors.background.secondary}80`,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  indicatorText: {
    fontFamily: typography.fontFamily.display,
    fontSize: typography.fontSize.xs,
    fontWeight: '700',
  },
})
