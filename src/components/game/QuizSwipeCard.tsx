import { View, Text, StyleSheet, Dimensions } from 'react-native'
import Animated, {
  useAnimatedStyle,
  interpolate,
  Extrapolation,
  useSharedValue,
  withSpring,
  runOnJS,
} from 'react-native-reanimated'
import { GestureDetector, Gesture } from 'react-native-gesture-handler'
import { Check, X } from 'lucide-react-native'
import { Card } from '@/types'
import { colors, typography, spacing } from '@/core/theme'
import { useHaptics } from '@/core/hooks/useHaptics'
import { Badge } from '../ui/Badge'

const { width: SCREEN_WIDTH } = Dimensions.get('window')
const SWIPE_THRESHOLD = 80

interface QuizSwipeCardProps {
  card: Card
  onSwipeLeft: () => void
  onSwipeRight: () => void
}

export function QuizSwipeCard({ card, onSwipeLeft, onSwipeRight }: QuizSwipeCardProps) {
  const { trigger } = useHaptics()

  const translateX = useSharedValue(0)
  const translateY = useSharedValue(0)
  const rotation = useSharedValue(0)

  const handleSwipeStart = (): void => {
    trigger('light')
  }

  const handleSwipeLeft = (): void => {
    trigger('heavy')
    onSwipeLeft()
  }

  const handleSwipeRight = (): void => {
    trigger('medium')
    onSwipeRight()
  }

  const gesture = Gesture.Pan()
    .onStart(() => {
      runOnJS(handleSwipeStart)()
    })
    .onUpdate((event) => {
      translateX.value = event.translationX
      translateY.value = event.translationY
      rotation.value = event.translationX * 0.1
    })
    .onEnd((event) => {
      const velocityX = event.velocityX

      // Swipe Right (Correct)
      if (translateX.value > SWIPE_THRESHOLD || velocityX > 1000) {
        translateX.value = withSpring(800, { damping: 15, velocity: velocityX })
        rotation.value = withSpring(45)
        runOnJS(handleSwipeRight)()
      }
      // Swipe Left (Wrong)
      else if (translateX.value < -SWIPE_THRESHOLD || velocityX < -1000) {
        translateX.value = withSpring(-800, { damping: 15, velocity: velocityX })
        rotation.value = withSpring(-45)
        runOnJS(handleSwipeLeft)()
      }
      // Snap back
      else {
        translateX.value = withSpring(0)
        translateY.value = withSpring(0)
        rotation.value = withSpring(0)
      }
    })

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { rotate: `${rotation.value}deg` },
    ],
  }))

  const leftIndicatorStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      translateX.value,
      [-SCREEN_WIDTH / 2, 0],
      [1, 0],
      Extrapolation.CLAMP
    )
    const scale = interpolate(translateX.value, [-80, 0], [1, 0.5], Extrapolation.CLAMP)
    return { opacity, transform: [{ scale }] }
  })

  const rightIndicatorStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      translateX.value,
      [0, SCREEN_WIDTH / 2],
      [0, 1],
      Extrapolation.CLAMP
    )
    const scale = interpolate(translateX.value, [0, 80], [0.5, 1], Extrapolation.CLAMP)
    return { opacity, transform: [{ scale }] }
  })

  const glowStyle = useAnimatedStyle(() => {
    const greenOpacity = interpolate(translateX.value, [0, 80], [0, 0.3], Extrapolation.CLAMP)
    const redOpacity = interpolate(translateX.value, [-80, 0], [0.3, 0], Extrapolation.CLAMP)

    if (translateX.value > 0) {
      return { backgroundColor: colors.neon.green, opacity: greenOpacity }
    }
    return { backgroundColor: colors.neon.red, opacity: redOpacity }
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

  const getTypeLabel = (): string => {
    switch (card.type) {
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
    <GestureDetector gesture={gesture}>
      <Animated.View style={[styles.container, animatedStyle]}>
        {/* Swipe indicators */}
        <Animated.View style={[styles.indicator, styles.leftIndicator, leftIndicatorStyle]}>
          <View style={[styles.indicatorCircle, { borderColor: colors.neon.red }]}>
            <X size={32} color={colors.neon.red} />
          </View>
        </Animated.View>

        <Animated.View style={[styles.indicator, styles.rightIndicator, rightIndicatorStyle]}>
          <View style={[styles.indicatorCircle, { borderColor: colors.neon.green }]}>
            <Check size={32} color={colors.neon.green} />
          </View>
        </Animated.View>

        {/* Glow background */}
        <Animated.View style={[styles.glowBackground, glowStyle]} />

        {/* Card content */}
        <View style={styles.card}>
          {/* Header */}
          <View style={styles.header}>
            <Badge label={getTypeLabel()} color="purple" />
            <Badge label={card.difficulty} color={getDifficultyColor()} />
          </View>

          {/* Question */}
          <View style={styles.questionBlock}>
            <Text style={styles.questionText}>{card.content.question}</Text>
          </View>

          {/* Options (for bug_hunter) */}
          {card.content.options && card.content.options.length > 0 && (
            <View style={styles.optionsContainer}>
              {card.content.options.map((option, index) => (
                <View key={index} style={styles.optionItem}>
                  <View style={styles.optionBullet}>
                    <Text style={styles.optionBulletText}>{String.fromCharCode(65 + index)}</Text>
                  </View>
                  <Text style={styles.optionText}>{option}</Text>
                </View>
              ))}
            </View>
          )}

          {/* Topic */}
          <View style={styles.topicContainer}>
            <Text style={styles.topicText}>{card.topic}</Text>
          </View>

          {/* Swipe hints */}
          <View style={styles.hintsRow}>
            <View style={styles.hint}>
              <Text style={styles.hintText}>← Swipe</Text>
              <Text style={[styles.hintLabel, { color: colors.neon.red }]}>FALSE</Text>
            </View>
            <View style={styles.hint}>
              <Text style={[styles.hintLabel, { color: colors.neon.green }]}>TRUE</Text>
              <Text style={styles.hintText}>Swipe →</Text>
            </View>
          </View>
        </View>
      </Animated.View>
    </GestureDetector>
  )
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  glowBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 24,
  },
  card: {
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
  questionBlock: {
    backgroundColor: colors.code.background,
    margin: spacing[4],
    marginTop: 0,
    marginBottom: spacing[3],
    padding: spacing[4],
    borderRadius: 12,
    minHeight: 120,
  },
  questionText: {
    fontFamily: typography.fontFamily.code,
    fontSize: typography.fontSize.sm,
    color: colors.code.text,
    lineHeight: typography.fontSize.sm * typography.lineHeight.relaxed,
  },
  optionsContainer: {
    marginHorizontal: spacing[4],
    marginBottom: spacing[3],
    gap: spacing[2],
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing[2],
    padding: spacing[3],
    backgroundColor: colors.background.tertiary,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  optionBullet: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.neon.blue,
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
    lineHeight: typography.fontSize.sm * typography.lineHeight.normal,
  },
  topicContainer: {
    paddingHorizontal: spacing[4],
    paddingBottom: spacing[4],
  },
  topicText: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.fontSize.sm,
    color: colors.foreground.secondary,
  },
  hintsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: spacing[4],
    paddingTop: spacing[2],
    borderTopWidth: 1,
    borderTopColor: `${colors.border}50`,
  },
  hint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  hintText: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.fontSize.xs,
    color: colors.foreground.tertiary,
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
    marginTop: -32,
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
})
