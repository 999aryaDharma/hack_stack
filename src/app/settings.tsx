import { useState } from 'react'
import { View, Text, StyleSheet, ScrollView, Pressable, Switch, Alert } from 'react-native'
import { useRouter } from 'expo-router'
import { SafeAreaView } from 'react-native-safe-area-context'
import {
  ArrowLeft,
  Volume2,
  VolumeX,
  Vibrate,
  Bell,
  BellOff,
  Trash2,
  RotateCcw,
  Zap,
} from 'lucide-react-native'
import { colors, spacing, textStyles } from '@/core/theme'
import { useStore } from '@/store/slices'
import { deckService } from '@/features/deck/deckService'
import { logger } from '@/utils/logger'

export default function SettingsScreen() {
  const router = useRouter()
  const [clearing, setClearing] = useState(false)

  const soundEnabled = useStore((state) => state.soundEnabled)
  const hapticsEnabled = useStore((state) => state.hapticsEnabled)
  const notificationsEnabled = useStore((state) => state.notificationsEnabled)
  const hardcoreMode = useStore((state) => state.hardcoreMode)

  const toggleSound = useStore((state) => state.toggleSound)
  const toggleHaptics = useStore((state) => state.toggleHaptics)
  const toggleNotifications = useStore((state) => state.toggleNotifications)
  const toggleHardcoreMode = useStore((state) => state.toggleHardcoreMode)
  const resetGame = useStore((state) => state.resetGame)

  const handleClearCache = async (): Promise<void> => {
    Alert.alert(
      'Clear Cache',
      'This will delete all cached cards. Bundled cards will remain. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            try {
              setClearing(true)
              await deckService.clearOldCache()
              Alert.alert('Success', 'Cache cleared successfully')
              logger.info('Cache cleared successfully')
            } catch (error) {
              Alert.alert('Error', 'Failed to clear cache')
              logger.error('Failed to clear cache', { error })
            } finally {
              setClearing(false)
            }
          },
        },
      ]
    )
  }

  const handleResetProgress = (): void => {
    Alert.alert(
      'Reset Progress',
      'This will reset ALL your progress including XP, level, and achievements. This action cannot be undone!',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            resetGame()
            Alert.alert('Success', 'Progress reset successfully')
            logger.info('Progress reset')
            router.replace('/')
          },
        },
      ]
    )
  }

  const handleHardcoreModeToggle = (): void => {
    if (!hardcoreMode) {
      Alert.alert(
        'Hardcore Mode',
        'In Hardcore Mode, you only have 3 lives per session. Wrong answers will cost you a life. Are you ready for the challenge?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Enable',
            onPress: () => {
              toggleHardcoreMode()
              logger.info('Hardcore mode enabled')
            },
          },
        ]
      )
    } else {
      toggleHardcoreMode()
      logger.info('Hardcore mode disabled')
    }
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backButton}>
            <ArrowLeft size={24} color={colors.foreground.primary} />
          </Pressable>
          <Text style={textStyles.displayTitle}>Settings</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Audio & Haptics Section */}
        <View style={styles.section}>
          <Text style={textStyles.displaySubtitle}>Audio & Haptics</Text>

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              {soundEnabled ? (
                <Volume2 size={24} color={colors.neon.blue} />
              ) : (
                <VolumeX size={24} color={colors.foreground.tertiary} />
              )}
              <View style={styles.settingText}>
                <Text style={textStyles.bodyLarge}>Sound Effects</Text>
                <Text style={textStyles.bodySmall}>Play sounds during gameplay</Text>
              </View>
            </View>
            <Switch
              value={soundEnabled}
              onValueChange={toggleSound}
              trackColor={{ false: colors.border, true: colors.neon.green }}
              thumbColor={colors.foreground.primary}
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Vibrate size={24} color={colors.neon.blue} />
              <View style={styles.settingText}>
                <Text style={textStyles.bodyLarge}>Haptic Feedback</Text>
                <Text style={textStyles.bodySmall}>Vibrate on interactions</Text>
              </View>
            </View>
            <Switch
              value={hapticsEnabled}
              onValueChange={toggleHaptics}
              trackColor={{ false: colors.border, true: colors.neon.green }}
              thumbColor={colors.foreground.primary}
            />
          </View>
        </View>

        {/* Notifications Section */}
        <View style={styles.section}>
          <Text style={textStyles.displaySubtitle}>Notifications</Text>

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              {notificationsEnabled ? (
                <Bell size={24} color={colors.neon.blue} />
              ) : (
                <BellOff size={24} color={colors.foreground.tertiary} />
              )}
              <View style={styles.settingText}>
                <Text style={textStyles.bodyLarge}>Daily Reminders</Text>
                <Text style={textStyles.bodySmall}>Get notified for review sessions</Text>
              </View>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={toggleNotifications}
              trackColor={{ false: colors.border, true: colors.neon.green }}
              thumbColor={colors.foreground.primary}
            />
          </View>
        </View>

        {/* Gameplay Section */}
        <View style={styles.section}>
          <Text style={textStyles.displaySubtitle}>Gameplay</Text>

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Zap size={24} color={hardcoreMode ? colors.neon.red : colors.foreground.tertiary} />
              <View style={styles.settingText}>
                <Text style={textStyles.bodyLarge}>Hardcore Mode</Text>
                <Text style={textStyles.bodySmall}>Only 3 lives per session</Text>
              </View>
            </View>
            <Switch
              value={hardcoreMode}
              onValueChange={handleHardcoreModeToggle}
              trackColor={{ false: colors.border, true: colors.neon.red }}
              thumbColor={colors.foreground.primary}
            />
          </View>
        </View>

        {/* Data Management Section */}
        <View style={styles.section}>
          <Text style={textStyles.displaySubtitle}>Data Management</Text>

          <Pressable style={styles.actionButton} onPress={handleClearCache} disabled={clearing}>
            <Trash2 size={20} color={colors.neon.yellow} />
            <Text style={[styles.actionButtonText, { color: colors.neon.yellow }]}>
              {clearing ? 'Clearing...' : 'Clear Cache'}
            </Text>
          </Pressable>

          <Pressable style={styles.actionButton} onPress={handleResetProgress}>
            <RotateCcw size={20} color={colors.neon.red} />
            <Text style={[styles.actionButtonText, { color: colors.neon.red }]}>
              Reset Progress
            </Text>
          </Pressable>
        </View>

        {/* App Info */}
        <View style={styles.appInfo}>
          <Text style={textStyles.bodySmall}>HackStack v1.0.0</Text>
          <Text style={textStyles.caption}>Personal Edition</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  scrollContent: {
    padding: spacing[4],
    paddingBottom: spacing[20],
    gap: spacing[6],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    padding: spacing[2],
  },
  section: {
    gap: spacing[3],
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.background.secondary,
    padding: spacing[4],
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    flex: 1,
  },
  settingText: {
    flex: 1,
    gap: spacing[0.5],
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[2],
    backgroundColor: colors.background.secondary,
    padding: spacing[4],
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  appInfo: {
    alignItems: 'center',
    gap: spacing[1],
    marginTop: spacing[4],
  },
})
