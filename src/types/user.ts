export interface UserProfile {
  id: number
  userId: string
  currentXP: number
  currentLevel: number
  currentTitle: string
  totalCardsSwiped: number
  dailyStreak: number
  longestStreak: number
  lastActiveDate: string
  preferredLanguage: string
  theme: string
  soundEnabled: boolean
  hapticsEnabled: boolean
  createdAt: number
  updatedAt: number
}

export interface UserStats {
  totalSessions: number
  totalCardsSwiped: number
  totalCorrect: number
  totalWrong: number
  accuracy: number
  bestCombo: number
  currentStreak: number
  longestStreak: number
  averageSessionDuration: number
  topLanguages: LanguageStat[]
  topicMastery: TopicMastery[]
}

export interface LanguageStat {
  language: string
  cardsSwiped: number
  accuracy: number
  masteryLevel: number
}

export interface TopicMastery {
  topic: string
  language: string
  cardsSeen: number
  masteryPercentage: number
  lastPracticed: number
}

export interface UserSettings {
  soundEnabled: boolean
  hapticsEnabled: boolean
  theme: 'dark' | 'light' | 'cyberpunk'
  preferredLanguage: string
  notificationsEnabled: boolean
}
