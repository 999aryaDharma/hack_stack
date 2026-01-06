import { View, Text, StyleSheet, Dimensions } from 'react-native'
import Animated, { useAnimatedStyle, interpolate, Extrapolation } from 'react-native-reanimated'
import { GestureDetector } from 'react-native-gesture-handler'
import { ThumbsUp, ThumbsDown } from 'lucide-react-native'
import { Card } from '@/types'
import { colors, typography, spacing } from '@/core/theme'
import { useSwipeGesture } from '@/core/hooks/useSwipeGesture'
import { useHaptics } from '@/core/hooks/useHaptics'
import { Badge } from '../ui/Badge'

const { width: SCREEN_WIDTH } = Dimensions.get('window')

interface RefactorSwipeCardProps {
  card: Card
  onSwipeLeft: () => void
  onSwipeRight: () => void
}

export function RefactorSwipeCard({ card, onSwipeLeft, onSwipeRight }: RefactorSwipeCardProps) {
  const { trigger } = useHaptics()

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

  const { gesture, animatedStyle, translateX } = useSwipeGesture({
    onSwipeLeft: handleSwipeLeft,
    onSwipeRight: handleSwipeRight,
    onSwipeStart: handleSwipeStart,
  })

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

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View style={[styles.container, animatedStyle]}>
        {/* Swipe indicators */}
        <Animated.View style={[styles.indicator, styles.leftIndicator, leftIndicatorStyle]}>
          <View style={[styles.indicatorCircle, { borderColor: colors.neon.red }]}>
            <ThumbsDown size={32} color={colors.neon.red} />
          </View>
          <Text style={[styles.indicatorText, { color: colors.neon.red }]}>BAD CODE</Text>
        </Animated.View>

        <Animated.View style={[styles.indicator, styles.rightIndicator, rightIndicatorStyle]}>
          <View style={[styles.indicatorCircle, { borderColor: colors.neon.green }]}>
            <ThumbsUp size={32} color={colors.neon.green} />
          </View>
          <Text style={[styles.indicatorText, { color: colors.neon.green }]}>GOOD CODE</Text>
        </Animated.View>

        {/* Glow background */}
        <Animated.View style={[styles.glowBackground, glowStyle]} />

        {/* Card content */}
        <View style={styles.card}>
          {/* Header */}
          <View style={styles.header}>
            <Badge label="Refactor" color="yellow" />
            <Badge label={card.difficulty} color={getDifficultyColor()} />
          </View>

          {/* Question */}
          <View style={styles.questionBlock}>
            <Text style={styles.questionLabel}>Is this code clean?</Text>
            <Text style={styles.questionText}>{card.content.question}</Text>
          </View>

          {/* Topic */}
          <View style={styles.topicContainer}>
            <Text style={styles.topicText}>{card.topic}</Text>
          </View>

          {/* Swipe hints */}
          <View style={styles.hintsRow}>
            <View style={styles.hint}>
              <ThumbsDown size={16} color={colors.neon.red} />
              <Text style={[styles.hintLabel, { color: colors.neon.red }]}>BAD</Text>
            </View>
            <View style={styles.hint}>
              <Text style={[styles.hintLabel, { color: colors.neon.green }]}>GOOD</Text>
              <ThumbsUp size={16} color={colors.neon.green} />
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
    padding: spacing[4],
    borderRadius: 12,
    minHeight: 200,
    gap: spacing[3],
  },
  questionLabel: {
    fontFamily: typography.fontFamily.display,
    fontSize: typography.fontSize.sm,
    color: colors.neon.yellow,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  questionText: {
    fontFamily: typography.fontFamily.code,
    fontSize: typography.fontSize.sm,
    color: colors.code.text,
    lineHeight: typography.fontSize.sm * 1.5,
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
