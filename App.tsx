import React, { useEffect, useState } from 'react'
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native'
import { StatusBar } from 'expo-status-bar'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { SafeAreaProvider } from 'react-native-safe-area-context'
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
import { NavigationContainer } from '@react-navigation/native'
import { runMigrations } from './src/core/db/migration'
import { logger } from './src/utils/logger'
import { colors, spacing, textStyles } from './src/core/theme'
import { notificationService } from './src/features/notifications/notificationService'
import { achievementService } from './src/features/gamification/achievementService'

// Import your main navigation component
// If using Expo Router, this would be handled differently
// For now, we'll create a placeholder that shows initialization

interface AppState {
  isReady: boolean
  error: Error | null
}

export default function App(): React.ReactElement | null {
  const [appState, setAppState] = useState<AppState>({
    isReady: false,
    error: null,
  })

  const [fontsLoaded, fontError] = useFonts({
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
    async function initializeApp(): Promise<void> {
      try {
        logger.info('Starting HackStack initialization')

        // Wait for fonts to load
        if (!fontsLoaded && !fontError) {
          return
        }

        if (fontError) {
          throw new Error(`Font loading failed: ${fontError.message}`)
        }

        // Run database migrations
        logger.info('Running database migrations...')
        await runMigrations()
        logger.info('Database migrations completed')

        // Initialize notification service
        logger.info('Initializing notification service...')
        const notifInitialized = await notificationService.initialize()
        if (notifInitialized) {
          logger.info('Notification service initialized successfully')
        } else {
          logger.warn('Notification service initialization failed (permissions denied)')
        }

        // Initialize achievements for default user
        // TODO: Replace with actual user ID from auth when implemented
        const userId = 'default_user'
        logger.info('Initializing achievements...', { userId })
        await achievementService.initializeAchievements(userId)
        logger.info('Achievements initialized successfully')

        // App is ready
        setAppState({ isReady: true, error: null })
        logger.info('HackStack initialization completed successfully')
      } catch (error) {
        const appError = error instanceof Error ? error : new Error('Unknown initialization error')
        logger.error('App initialization failed', { error: appError })

        // Still set ready to true to allow app to open with limited functionality
        setAppState({ isReady: true, error: appError })
      }
    }

    initializeApp()
  }, [fontsLoaded, fontError])

  // Show loading screen while initializing
  if (!appState.isReady || !fontsLoaded) {
    return (
      <SafeAreaProvider>
        <GestureHandlerRootView style={styles.loadingContainer}>
          <StatusBar style="light" />
          <View style={styles.loadingContent}>
            <Text style={[textStyles.displayHero, styles.logo]}>HackStack</Text>
            <ActivityIndicator size="large" color={colors.neon.green} />
            <Text style={[textStyles.bodyBase, styles.loadingText]}>Initializing...</Text>
          </View>
        </GestureHandlerRootView>
      </SafeAreaProvider>
    )
  }

  // Show error screen if initialization failed critically
  if (appState.error) {
    return (
      <SafeAreaProvider>
        <GestureHandlerRootView style={styles.errorContainer}>
          <StatusBar style="light" />
          <View style={styles.errorContent}>
            <Text style={[textStyles.displayTitle, styles.errorTitle]}>Initialization Error</Text>
            <Text style={[textStyles.bodyBase, styles.errorMessage]}>{appState.error.message}</Text>
            <Text style={[textStyles.bodySmall, styles.errorHint]}>
              The app may have limited functionality. Please restart.
            </Text>
          </View>
        </GestureHandlerRootView>
      </SafeAreaProvider>
    )
  }

  // Main app content
  // NOTE: With Expo Router, the actual routing is handled by src/app/_layout.tsx
  // This App.tsx is mainly for initialization and should be minimal
  return (
    <SafeAreaProvider>
      <GestureHandlerRootView style={styles.container}>
        <StatusBar style="light" />
        <View style={styles.content}>
          <Text style={[textStyles.displayHero, styles.logo]}>HackStack</Text>
          <Text style={[textStyles.bodyBase, styles.welcomeText]}>
            App initialized successfully!
          </Text>
          <Text style={[textStyles.bodySmall, styles.hintText]}>
            This file is for development purposes. In production, Expo Router handles navigation
            from src/app/_layout.tsx
          </Text>
        </View>
      </GestureHandlerRootView>
    </SafeAreaProvider>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing[4],
    gap: spacing[4],
  },
  logo: {
    color: colors.neon.green,
    textAlign: 'center',
  },
  welcomeText: {
    textAlign: 'center',
    color: colors.foreground.primary,
  },
  hintText: {
    textAlign: 'center',
    color: colors.foreground.tertiary,
    maxWidth: 300,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  loadingContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing[4],
  },
  loadingText: {
    color: colors.foreground.secondary,
  },
  errorContainer: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  errorContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing[6],
    gap: spacing[3],
  },
  errorTitle: {
    color: colors.neon.red,
    textAlign: 'center',
  },
  errorMessage: {
    color: colors.foreground.primary,
    textAlign: 'center',
    maxWidth: 320,
  },
  errorHint: {
    color: colors.foreground.tertiary,
    textAlign: 'center',
    maxWidth: 280,
  },
})
