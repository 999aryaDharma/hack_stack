import * as Notifications from 'expo-notifications'
import { Platform } from 'react-native'
import { logger } from '@/utils/logger'

// Configure notification handler
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
})

class NotificationService {
  private static instance: NotificationService
  private isInitialized = false

  private constructor() {}

  static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService()
    }
    return NotificationService.instance
  }

  async initialize(): Promise<boolean> {
    if (this.isInitialized) {
      return true
    }

    try {
      const { status: existingStatus } = await Notifications.getPermissionsAsync()
      let finalStatus = existingStatus

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync()
        finalStatus = status
      }

      if (finalStatus !== 'granted') {
        logger.warn('Notification permission not granted')
        return false
      }

      // Configure notification channel for Android
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
          name: 'Default',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#4ADE80',
        })
      }

      this.isInitialized = true
      logger.info('Notification service initialized')
      return true
    } catch (error) {
      logger.error('Failed to initialize notification service', { error })
      return false
    }
  }

  async scheduleDailyReminder(hour: number = 20, minute: number = 0): Promise<string | null> {
    try {
      const initialized = await this.initialize()
      if (!initialized) {
        return null
      }

      // Cancel existing daily reminders
      await this.cancelDailyReminder()

      const trigger: Notifications.DailyTriggerInput = {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
      }

      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Time to Level Up! 🚀',
          body: 'Your daily learning session is waiting. Keep your streak alive!',
          sound: true,
          priority: Notifications.AndroidNotificationPriority.HIGH,
          data: { type: 'daily_reminder' },
        },
        trigger,
      })

      logger.info('Daily reminder scheduled', { id, hour, minute })
      return id
    } catch (error) {
      logger.error('Failed to schedule daily reminder', { error })
      return null
    }
  }

  async cancelDailyReminder(): Promise<void> {
    try {
      const scheduled = await Notifications.getAllScheduledNotificationsAsync()
      const dailyReminders = scheduled.filter((n) => n.content.data?.type === 'daily_reminder')

      for (const reminder of dailyReminders) {
        await Notifications.cancelScheduledNotificationAsync(reminder.identifier)
      }

      logger.info('Daily reminders cancelled', { count: dailyReminders.length })
    } catch (error) {
      logger.error('Failed to cancel daily reminders', { error })
    }
  }

  async scheduleReviewReminder(
    cardsCount: number,
    delayMinutes: number = 60
  ): Promise<string | null> {
    try {
      const initialized = await this.initialize()
      if (!initialized) {
        return null
      }

      const trigger: Notifications.TimeIntervalTriggerInput = {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: delayMinutes * 60,
        repeats: false,
      }

      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Review Time! 📚',
          body: `You have ${cardsCount} card${cardsCount > 1 ? 's' : ''} ready for review.`,
          sound: true,
          data: { type: 'review_reminder', cardsCount },
        },
        trigger,
      })

      logger.info('Review reminder scheduled', { id, cardsCount, delayMinutes })
      return id
    } catch (error) {
      logger.error('Failed to schedule review reminder', { error })
      return null
    }
  }

  async scheduleStreakWarning(): Promise<string | null> {
    try {
      const initialized = await this.initialize()
      if (!initialized) {
        return null
      }

      // Schedule for 11 PM today if not completed
      const now = new Date()
      const trigger = new Date()
      trigger.setHours(23, 0, 0, 0)

      // If already past 11 PM, schedule for tomorrow
      if (trigger <= now) {
        trigger.setDate(trigger.getDate() + 1)
      }

      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: "Don't Break Your Streak! 🔥",
          body: "Complete today's session to maintain your learning streak.",
          sound: true,
          priority: Notifications.AndroidNotificationPriority.HIGH,
          data: { type: 'streak_warning' },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: trigger,
        },
      })

      logger.info('Streak warning scheduled', { id, triggerTime: trigger })
      return id
    } catch (error) {
      logger.error('Failed to schedule streak warning', { error })
      return null
    }
  }

  async sendLocalNotification(
    title: string,
    body: string,
    data?: Record<string, any>
  ): Promise<void> {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          sound: true,
          data,
        },
        trigger: null, // Show immediately
      })

      logger.info('Local notification sent', { title })
    } catch (error) {
      logger.error('Failed to send local notification', { error })
    }
  }

  async cancelNotification(id: string): Promise<void> {
    try {
      await Notifications.cancelScheduledNotificationAsync(id)
      logger.info('Notification cancelled', { id })
    } catch (error) {
      logger.error('Failed to cancel notification', { error })
    }
  }

  async cancelAllNotifications(): Promise<void> {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync()
      logger.info('All notifications cancelled')
    } catch (error) {
      logger.error('Failed to cancel all notifications', { error })
    }
  }

  async getScheduledNotifications(): Promise<Notifications.NotificationRequest[]> {
    try {
      return await Notifications.getAllScheduledNotificationsAsync()
    } catch (error) {
      logger.error('Failed to get scheduled notifications', { error })
      return []
    }
  }

  async getBadgeCount(): Promise<number> {
    try {
      return await Notifications.getBadgeCountAsync()
    } catch (error) {
      logger.error('Failed to get badge count', { error })
      return 0
    }
  }

  async setBadgeCount(count: number): Promise<void> {
    try {
      await Notifications.setBadgeCountAsync(count)
      logger.debug('Badge count set', { count })
    } catch (error) {
      logger.error('Failed to set badge count', { error })
    }
  }

  async clearBadge(): Promise<void> {
    await this.setBadgeCount(0)
  }

  setupNotificationListener(
    onReceived?: (notification: Notifications.Notification) => void,
    onInteraction?: (response: Notifications.NotificationResponse) => void
  ): { remove: () => void } {
    const receivedSubscription = Notifications.addNotificationReceivedListener((notification) => {
      logger.info('Notification received', {
        title: notification.request.content.title,
        data: notification.request.content.data,
      })
      onReceived?.(notification)
    })

    const responseSubscription = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        logger.info('Notification interaction', {
          title: response.notification.request.content.title,
          data: response.notification.request.content.data,
        })
        onInteraction?.(response)
      }
    )

    return {
      remove: () => {
        receivedSubscription.remove()
        responseSubscription.remove()
      },
    }
  }
}

// Export singleton instance
export const notificationService = NotificationService.getInstance()
