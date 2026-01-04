import { useEffect } from 'react'
import { View, StyleSheet, ViewStyle } from 'react-native'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  interpolate,
} from 'react-native-reanimated'
import { colors, spacing } from '@/core/theme'

interface LoadingSkeletonProps {
  width?: number | string
  height?: number
  borderRadius?: number
  style?: ViewStyle
}

export function LoadingSkeleton({
  width = '100%',
  height = 20,
  borderRadius = 8,
  style,
}: LoadingSkeletonProps) {
  const animationValue = useSharedValue(0)

  useEffect(() => {
    animationValue.value = withRepeat(withTiming(1, { duration: 1500 }), -1, false)
  }, [])

  const animatedStyle = useAnimatedStyle(() => {
    const opacity = interpolate(animationValue.value, [0, 0.5, 1], [0.3, 0.6, 0.3])

    return { opacity }
  })

  const containerStyle = {
    width,
    height,
    borderRadius,
  } as const

  return (
    <View style={[styles.container, containerStyle as ViewStyle, style]}>
      <Animated.View style={[styles.shimmer, animatedStyle]} />
    </View>
  )
}

interface SkeletonCardProps {
  style?: ViewStyle
}

export function SkeletonCard({ style }: SkeletonCardProps) {
  return (
    <View style={[styles.card, style]}>
      <View style={styles.cardHeader}>
        <LoadingSkeleton width={80} height={24} borderRadius={12} />
        <LoadingSkeleton width={60} height={24} borderRadius={12} />
      </View>

      <LoadingSkeleton
        width="100%"
        height={120}
        borderRadius={12}
        style={{ marginVertical: spacing[3] }}
      />

      <LoadingSkeleton width="60%" height={16} borderRadius={8} />

      <View style={styles.cardFooter}>
        <LoadingSkeleton width={100} height={14} borderRadius={8} />
        <LoadingSkeleton width={100} height={14} borderRadius={8} />
      </View>
    </View>
  )
}

interface SkeletonListProps {
  count?: number
  style?: ViewStyle
}

export function SkeletonList({ count = 3, style }: SkeletonListProps) {
  return (
    <View style={[styles.list, style]}>
      {Array.from({ length: count }).map((_, index) => (
        <View key={index} style={styles.listItem}>
          <LoadingSkeleton width={48} height={48} borderRadius={24} />
          <View style={styles.listItemContent}>
            <LoadingSkeleton width="70%" height={18} borderRadius={8} />
            <LoadingSkeleton
              width="50%"
              height={14}
              borderRadius={8}
              style={{ marginTop: spacing[1] }}
            />
          </View>
        </View>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background.tertiary,
    overflow: 'hidden',
  },
  shimmer: {
    width: '100%',
    height: '100%',
    backgroundColor: colors.foreground.tertiary,
  },
  card: {
    backgroundColor: colors.background.secondary,
    padding: spacing[4],
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing[3],
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing[2],
  },
  list: {
    gap: spacing[3],
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    backgroundColor: colors.background.secondary,
    padding: spacing[3],
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  listItemContent: {
    flex: 1,
  },
})
