import { UserStats, SessionSummary } from '@/types'

export type AchievementCategory = 'progress' | 'skill' | 'streak' | 'mastery' | 'special'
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

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first_steps',
    name: 'First Steps',
    description: 'Complete your first session',
    category: 'progress',
    rarity: 'common',
    icon: 'target',
    xpReward: 50,
    condition: (stats) => stats.totalSessions >= 1,
  },
  {
    id: 'century',
    name: 'Century',
    description: 'Swipe 100 cards',
    category: 'progress',
    rarity: 'common',
    icon: 'award',
    xpReward: 100,
    condition: (stats) => stats.totalCardsSwiped >= 100,
  },
  {
    id: 'perfect_ten',
    name: 'Perfect Ten',
    description: 'Get 10 cards correct in a row',
    category: 'skill',
    rarity: 'rare',
    icon: 'zap',
    xpReward: 200,
    condition: (_stats, session) => {
      return session?.maxCombo ? session.maxCombo >= 10 : false
    },
  },
  {
    id: 'perfect_game',
    name: 'Perfect Game',
    description: 'Complete a session with 100% accuracy',
    category: 'skill',
    rarity: 'rare',
    icon: 'trophy',
    xpReward: 500,
    condition: (_stats, session) => {
      if (!session) return false
      return session.cardsTotal >= 10 && session.accuracy === 100
    },
  },
  {
    id: 'marathon',
    name: 'Marathon Runner',
    description: 'Complete 50 sessions',
    category: 'progress',
    rarity: 'epic',
    icon: 'trending-up',
    xpReward: 1000,
    condition: (stats) => stats.totalSessions >= 50,
  },
  {
    id: 'fire_starter',
    name: 'Fire Starter',
    description: 'Achieve a 5-day streak',
    category: 'streak',
    rarity: 'rare',
    icon: 'flame',
    xpReward: 300,
    condition: (stats) => stats.currentStreak >= 5,
  },
  {
    id: 'inferno',
    name: 'Inferno',
    description: 'Achieve a 30-day streak',
    category: 'streak',
    rarity: 'epic',
    icon: 'flame',
    xpReward: 2000,
    condition: (stats) => stats.currentStreak >= 30,
  },
  {
    id: 'eternal_flame',
    name: 'Eternal Flame',
    description: 'Achieve a 100-day streak',
    category: 'streak',
    rarity: 'legendary',
    icon: 'flame',
    xpReward: 10000,
    condition: (stats) => stats.currentStreak >= 100,
  },
  {
    id: 'bug_exterminator',
    name: 'Bug Exterminator',
    description: 'Complete 100 Bug Hunter cards correctly',
    category: 'mastery',
    rarity: 'rare',
    icon: 'bug',
    xpReward: 400,
    condition: (_stats) => {
      return false
    },
  },
  {
    id: 'speed_demon',
    name: 'Speed Demon',
    description: 'Complete 10 cards in under 2 minutes',
    category: 'skill',
    rarity: 'epic',
    icon: 'zap',
    xpReward: 800,
    condition: (_stats, session) => {
      if (!session) return false
      return session.cardsTotal >= 10 && session.durationMs < 120000
    },
  },
  {
    id: 'knowledge_vault',
    name: 'Knowledge Vault',
    description: 'Master 50 cards through review',
    category: 'mastery',
    rarity: 'epic',
    icon: 'book',
    xpReward: 1500,
    condition: (_stats) => {
      return false
    },
  },
  {
    id: 'polyglot',
    name: 'Polyglot',
    description: 'Practice all 5 programming languages',
    category: 'progress',
    rarity: 'rare',
    icon: 'globe',
    xpReward: 600,
    condition: (stats) => {
      return stats.topLanguages?.length >= 5
    },
  },
  {
    id: 'night_owl',
    name: 'Night Owl',
    description: 'Complete a session after midnight',
    category: 'special',
    rarity: 'rare',
    icon: 'moon',
    xpReward: 200,
    condition: (_stats, session) => {
      if (!session) return false
      const hour = new Date(session.startedAt).getHours()
      return hour >= 0 && hour < 6
    },
  },
  {
    id: 'early_bird',
    name: 'Early Bird',
    description: 'Complete a session before 6 AM',
    category: 'special',
    rarity: 'rare',
    icon: 'sunrise',
    xpReward: 200,
    condition: (_stats, session) => {
      if (!session) return false
      const hour = new Date(session.startedAt).getHours()
      return hour >= 4 && hour < 6
    },
  },
  {
    id: 'comeback_kid',
    name: 'Comeback Kid',
    description: 'Recover from 5 wrong answers to finish with 100% accuracy',
    category: 'skill',
    rarity: 'epic',
    icon: 'shield',
    xpReward: 1000,
    condition: (_stats, session) => {
      if (!session) return false
      return session.cardsWrong >= 5 && session.accuracy === 100
    },
  },
  {
    id: 'legendary_grind',
    name: 'Legendary Grind',
    description: 'Complete 1000 cards total',
    category: 'progress',
    rarity: 'legendary',
    icon: 'star',
    xpReward: 5000,
    condition: (stats) => stats.totalCardsSwiped >= 1000,
  },
  {
    id: 'perfectionist',
    name: 'Perfectionist',
    description: 'Achieve 95% accuracy over 100 cards',
    category: 'skill',
    rarity: 'epic',
    icon: 'check-circle',
    xpReward: 1200,
    condition: (stats) => {
      return stats.totalCardsSwiped >= 100 && stats.accuracy >= 95
    },
  },
  {
    id: 'rust_warrior',
    name: 'Rust Warrior',
    description: 'Complete 50 Rust cards correctly',
    category: 'mastery',
    rarity: 'rare',
    icon: 'shield',
    xpReward: 400,
    condition: (stats) => {
      const rustStats = stats.topLanguages?.find((l) => l.language === 'rust')
      return rustStats ? rustStats.cardsSwiped >= 50 : false
    },
  },
  {
    id: 'python_master',
    name: 'Python Master',
    description: 'Complete 100 Python cards correctly',
    category: 'mastery',
    rarity: 'epic',
    icon: 'code',
    xpReward: 800,
    condition: (stats) => {
      const pythonStats = stats.topLanguages?.find((l) => l.language === 'python')
      return pythonStats ? pythonStats.cardsSwiped >= 100 : false
    },
  },
  {
    id: 'comeback_champion',
    name: 'Comeback Champion',
    description: 'Return after a 7+ day break and complete a session',
    category: 'special',
    rarity: 'rare',
    icon: 'refresh',
    xpReward: 300,
    condition: (_stats) => {
      return false
    },
  },
]

export function getAchievementsByCategory(category: AchievementCategory): Achievement[] {
  return ACHIEVEMENTS.filter((a) => a.category === category)
}

export function getAchievementsByRarity(rarity: AchievementRarity): Achievement[] {
  return ACHIEVEMENTS.filter((a) => a.rarity === rarity)
}

export function getAchievementById(id: string): Achievement | undefined {
  return ACHIEVEMENTS.find((a) => a.id === id)
}
