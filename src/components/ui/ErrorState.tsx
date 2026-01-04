import { View, Text, StyleSheet, Pressable } from 'react-native'
import { AlertCircle, RefreshCw, WifiOff, ServerCrash } from 'lucide-react-native'
import { colors, spacing, textStyles } from '@/core/theme'

type ErrorType = 'network' | 'server' | 'notfound' | 'generic'

interface ErrorStateProps {
  type?: ErrorType
  title?: string
  message?: string
  onRetry?: () => void
  retryText?: string
  showRetry?: boolean
}

export function ErrorState({
  type = 'generic',
  title,
  message,
  onRetry,
  retryText = 'Try Again',
  showRetry = true,
}: ErrorStateProps) {
  const getErrorContent = () => {
    switch (type) {
      case 'network':
        return {
          icon: <WifiOff size={64} color={colors.foreground.tertiary} />,
          defaultTitle: 'No Internet Connection',
          defaultMessage: 'Please check your internet connection and try again.',
        }
      case 'server':
        return {
          icon: <ServerCrash size={64} color={colors.foreground.tertiary} />,
          defaultTitle: 'Server Error',
          defaultMessage: 'Something went wrong on our end. Please try again later.',
        }
      case 'notfound':
        return {
          icon: <AlertCircle size={64} color={colors.foreground.tertiary} />,
          defaultTitle: 'Not Found',
          defaultMessage: 'The content you are looking for could not be found.',
        }
      default:
        return {
          icon: <AlertCircle size={64} color={colors.foreground.tertiary} />,
          defaultTitle: 'Something went wrong',
          defaultMessage: 'An unexpected error occurred. Please try again.',
        }
    }
  }

  const errorContent = getErrorContent()

  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>{errorContent.icon}</View>

      <View style={styles.textContainer}>
        <Text style={textStyles.displayTitle}>{title || errorContent.defaultTitle}</Text>
        <Text style={textStyles.bodyBase}>{message || errorContent.defaultMessage}</Text>
      </View>

      {showRetry && onRetry && (
        <Pressable style={styles.retryButton} onPress={onRetry}>
          <RefreshCw size={20} color={colors.background.primary} />
          <Text style={styles.retryText}>{retryText}</Text>
        </Pressable>
      )}
    </View>
  )
}

interface EmptyStateProps {
  icon?: React.ReactNode
  title: string
  message: string
  actionText?: string
  onAction?: () => void
}

export function EmptyState({ icon, title, message, actionText, onAction }: EmptyStateProps) {
  return (
    <View style={styles.container}>
      {icon && <View style={styles.iconContainer}>{icon}</View>}

      <View style={styles.textContainer}>
        <Text style={textStyles.displayTitle}>{title}</Text>
        <Text style={textStyles.bodyBase}>{message}</Text>
      </View>

      {actionText && onAction && (
        <Pressable style={styles.actionButton} onPress={onAction}>
          <Text style={styles.actionText}>{actionText}</Text>
        </Pressable>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing[6],
    gap: spacing[6],
  },
  iconContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContainer: {
    alignItems: 'center',
    gap: spacing[2],
    maxWidth: 320,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    backgroundColor: colors.neon.green,
    paddingHorizontal: spacing[6],
    paddingVertical: spacing[3],
    borderRadius: 12,
    marginTop: spacing[2],
  },
  retryText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.background.primary,
  },
  actionButton: {
    backgroundColor: colors.background.secondary,
    paddingHorizontal: spacing[6],
    paddingVertical: spacing[3],
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: spacing[2],
  },
  actionText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.foreground.primary,
  },
})
