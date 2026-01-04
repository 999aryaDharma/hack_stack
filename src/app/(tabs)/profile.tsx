import { View, Text, StyleSheet } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { colors, textStyles, spacing } from '@/core/theme'
import { useStore } from '@/store/slices'

export default function ProfileScreen() {
  const currentXP = useStore((state) => state.currentXP)
  const currentLevel = useStore((state) => state.currentLevel)

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.content}>
        <Text style={textStyles.displayTitle}>Profile</Text>
        <Text style={textStyles.displayHero}>Level {currentLevel}</Text>
        <Text style={textStyles.bodyBase}>{currentXP} XP</Text>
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
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing[4],
    gap: spacing[2],
  },
})
