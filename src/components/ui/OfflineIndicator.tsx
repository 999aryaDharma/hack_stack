import { useEffect, useState } from 'react'
import { Text, StyleSheet } from 'react-native'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated'
import NetInfo from '@react-native-community/netinfo'
import { WifiOff, Wifi } from 'lucide-react-native'
import { colors, spacing, typography } from '@/core/theme'
import { logger } from '@/utils/logger'

export function OfflineIndicator() {
  const [isConnected, setIsConnected] = useState(true)
  const [showIndicator, setShowIndicator] = useState(false)
  const translateY = useSharedValue(-100)
  const opacity = useSharedValue(0)

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      const connected = state.isConnected ?? true
      setIsConnected(connected)

      if (!connected) {
        setShowIndicator(true)
        logger.info('Network disconnected')
      } else {
        // Hide after 2 seconds when reconnected
        setTimeout(() => {
          setShowIndicator(false)
        }, 2000)
        logger.info('Network reconnected')
      }
    })

    return () => unsubscribe()
  }, [])

  useEffect(() => {
    if (showIndicator) {
      translateY.value = withSpring(0, { damping: 15, stiffness: 150 })
      opacity.value = withTiming(1, { duration: 300 })
    } else {
      translateY.value = withSpring(-100, { damping: 15, stiffness: 150 })
      opacity.value = withTiming(0, { duration: 300 })
    }
  }, [showIndicator])

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }))

  if (!showIndicator) {
    return null
  }

  return (
    <Animated.View
      style={[
        styles.container,
        animatedStyle,
        { backgroundColor: isConnected ? colors.neon.green : colors.neon.red },
      ]}
    >
      {isConnected ? (
        <>
          <Wifi size={16} color={colors.background.primary} />
          <Text style={styles.text}>Back Online</Text>
        </>
      ) : (
        <>
          <WifiOff size={16} color={colors.background.primary} />
          <Text style={styles.text}>No Internet Connection</Text>
        </>
      )}
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[2],
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[4],
    zIndex: 9999,
  },
  text: {
    fontFamily: typography.fontFamily.sansSemiBold,
    fontSize: typography.fontSize.sm,
    color: colors.background.primary,
    fontWeight: '600',
  },
})
