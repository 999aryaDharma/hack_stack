import { UserStats } from './user'
import { SessionSummary } from './session'

export type AchievementCategory = 'progress' | 'skill' | 'streak' | 'mastery' | 'social' | 'special'

export type AchievementRarity = 'common' | 'rare' | 'epic' | 'legendary'

export interface Achievement {
  id: string
  name: string
  description: string
  category: AchievementCategory
  rarity: AchievementRarity
  icon: string
  xpReward: number
  condition: (stats: UserStats, session?: SessionSummary) => boolean
}

export interface UserAchievement {
  id: string
  userId: string
  achievementId: string
  name: string
  description: string
  category: AchievementCategory
  rarity: AchievementRarity
  icon: string
  xpReward: number
  isUnlocked: boolean
  progressCurrent: number
  progressTarget: number
  unlockedAt?: number
}
