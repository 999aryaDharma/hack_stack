import { useEffect, useState } from 'react'
import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { useFonts, Orbitron_700Bold, Orbitron_900Black } from '@expo-google-fonts/orbitron'
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter'
import {
  JetBrainsMono_400Regular,
  JetBrainsMono_500Medium,
  JetBrainsMono_700Bold,
} from '@expo-google-fonts/jetbrains-mono'
import { runMigrations } from '@/core/db/migration'
import { logger } from '@/utils/logger'
import { OfflineIndicator } from '@/components/ui/OfflineIndicator'
import { notificationService } from '@/features/notifications/notificationService'
import { achievementService } from '@/features/gamification/achievementService'

export default function RootLayout() {
  const [isReady, setIsReady] = useState(false)

  const [fontsLoaded] = useFonts({
    Orbitron_700Bold,
    Orbitron_900Black,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    JetBrainsMono_400Regular,
    JetBrainsMono_500Medium,
    JetBrainsMono_700Bold,
  })

  useEffect(() => {
    async function prepare(): Promise<void> {
      try {
        logger.info('Starting app initialization')

        // Run database migrations
        await runMigrations()
        logger.info('Database migrations completed')

        // Initialize notification service
        const notifInitialized = await notificationService.initialize()
        logger.info('Notification service initialized', { success: notifInitialized })

        // Initialize achievements for default user
        const userId = 'default_user' // TODO: Get from auth
        await achievementService.initializeAchievements(userId)
        logger.info('Achievements initialized')

        setIsReady(true)
      } catch (error) {
        logger.error('Failed to initialize app', { error })
        // Still set ready to true to allow app to open
        setIsReady(true)
      }
    }

    prepare()
  }, [])

  if (!fontsLoaded || !isReady) {
    return null
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar style="light" />

      {/* Offline Indicator - Shows at top of all screens */}
      <OfflineIndicator />

      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: {
            backgroundColor: '#0D1117',
          },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="game" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false }} />
        <Stack.Screen name="settings" options={{ headerShown: false }} />
        <Stack.Screen name="achievements" options={{ headerShown: false }} />
      </Stack>
    </GestureHandlerRootView>
  )
}
