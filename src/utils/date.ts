import { format, formatDistanceToNow, isToday, isYesterday } from 'date-fns'

export function formatDate(timestamp: number, formatStr: string = 'MMM d, yyyy'): string {
  return format(timestamp, formatStr)
}

export function formatRelativeTime(timestamp: number): string {
  if (isToday(timestamp)) {
    return 'Today'
  }
  if (isYesterday(timestamp)) {
    return 'Yesterday'
  }
  return formatDistanceToNow(timestamp, { addSuffix: true })
}

export function formatDuration(ms: number): string {
  const seconds = Math.floor(ms / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)

  if (hours > 0) {
    return `${hours}h ${minutes % 60}m`
  }
  if (minutes > 0) {
    return `${minutes}m ${seconds % 60}s`
  }
  return `${seconds}s`
}

export function formatSessionTime(ms: number): string {
  const seconds = Math.floor(ms / 1000)
  const minutes = Math.floor(seconds / 60)
  return `${minutes}:${(seconds % 60).toString().padStart(2, '0')}`
}

export function getStartOfDay(date: Date = new Date()): number {
  const startOfDay = new Date(date)
  startOfDay.setHours(0, 0, 0, 0)
  return startOfDay.getTime()
}

export function isSameDay(timestamp1: number, timestamp2: number): boolean {
  return getStartOfDay(new Date(timestamp1)) === getStartOfDay(new Date(timestamp2))
}
