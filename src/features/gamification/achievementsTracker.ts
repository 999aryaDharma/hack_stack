import { executeQuery, executeInsert } from '@/core/db/client'
import { ACHIEVEMENTS, Achievement } from '@/constants/achievements'
import { UserStats, SessionSummary, UserAchievement } from '@/types'
import { generateId } from '@/utils/hash'
import { logger } from '@/utils/logger'

export class AchievementTracker {
  async checkAchievements(
    userId: string,
    stats: UserStats,
    session?: SessionSummary
  ): Promise<Achievement[]> {
    const unlockedAchievements: Achievement[] = []

    for (const achievement of ACHIEVEMENTS) {
      const isUnlocked = await this.isAchievementUnlocked(userId, achievement.id)

      if (!isUnlocked && achievement.condition(stats, session)) {
        await this.unlockAchievement(userId, achievement)
        unlockedAchievements.push(achievement)
      }
    }

    return unlockedAchievements
  }

  private async isAchievementUnlocked(userId: string, achievementId: string): Promise<boolean> {
    try {
      const sql = `
        SELECT is_unlocked FROM achievements
        WHERE user_id = ? AND achievement_id = ?
      `

      const rows = await executeQuery<{ is_unlocked: number }>(sql, [userId, achievementId])

      return rows.length > 0 && rows[0].is_unlocked === 1
    } catch (error) {
      logger.error('Failed to check achievement status', { error, userId, achievementId })
      return false
    }
  }

  private async unlockAchievement(userId: string, achievement: Achievement): Promise<void> {
    try {
      const sql = `
        INSERT INTO achievements (
          id, user_id, achievement_id, name, description,
          category, rarity, icon, xp_reward,
          is_unlocked, progress_current, progress_target, unlocked_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `

      const params = [
        generateId(),
        userId,
        achievement.id,
        achievement.name,
        achievement.description,
        achievement.category,
        achievement.rarity,
        achievement.icon,
        achievement.xpReward,
        1,
        0,
        0,
        Date.now(),
      ]

      await executeInsert(sql, params)

      logger.info('Achievement unlocked', { userId, achievementId: achievement.id })
    } catch (error) {
      logger.error('Failed to unlock achievement', { error, userId, achievementId: achievement.id })
    }
  }

  async getUserAchievements(userId: string): Promise<UserAchievement[]> {
    try {
      const sql = `
        SELECT * FROM achievements
        WHERE user_id = ?
        ORDER BY unlocked_at DESC
      `

      const rows = await executeQuery<any>(sql, [userId])

      return rows.map((row) => ({
        id: row.id,
        userId: row.user_id,
        achievementId: row.achievement_id,
        name: row.name,
        description: row.description,
        category: row.category,
        rarity: row.rarity,
        icon: row.icon,
        xpReward: row.xp_reward,
        isUnlocked: row.is_unlocked === 1,
        progressCurrent: row.progress_current,
        progressTarget: row.progress_target,
        unlockedAt: row.unlocked_at,
      }))
    } catch (error) {
      logger.error('Failed to get user achievements', { error, userId })
      return []
    }
  }

  async getAchievementStats(userId: string): Promise<{
    totalAchievements: number
    unlockedAchievements: number
    totalXPEarned: number
    byCategory: Record<string, number>
    byRarity: Record<string, number>
  }> {
    try {
      const userAchievements = await this.getUserAchievements(userId)

      const unlocked = userAchievements.filter((a) => a.isUnlocked)

      const totalXPEarned = unlocked.reduce((sum, a) => sum + a.xpReward, 0)

      const byCategory = unlocked.reduce(
        (acc, a) => {
          acc[a.category] = (acc[a.category] || 0) + 1
          return acc
        },
        {} as Record<string, number>
      )

      const byRarity = unlocked.reduce(
        (acc, a) => {
          acc[a.rarity] = (acc[a.rarity] || 0) + 1
          return acc
        },
        {} as Record<string, number>
      )

      return {
        totalAchievements: ACHIEVEMENTS.length,
        unlockedAchievements: unlocked.length,
        totalXPEarned,
        byCategory,
        byRarity,
      }
    } catch (error) {
      logger.error('Failed to get achievement stats', { error, userId })
      return {
        totalAchievements: 0,
        unlockedAchievements: 0,
        totalXPEarned: 0,
        byCategory: {},
        byRarity: {},
      }
    }
  }

  async initializeAchievements(userId: string): Promise<void> {
    try {
      for (const achievement of ACHIEVEMENTS) {
        const exists = await this.isAchievementUnlocked(userId, achievement.id)

        if (!exists) {
          const sql = `
            INSERT INTO achievements (
              id, user_id, achievement_id, name, description,
              category, rarity, icon, xp_reward,
              is_unlocked, progress_current, progress_target
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `

          const params = [
            generateId(),
            userId,
            achievement.id,
            achievement.name,
            achievement.description,
            achievement.category,
            achievement.rarity,
            achievement.icon,
            achievement.xpReward,
            0,
            0,
            0,
          ]

          await executeInsert(sql, params)
        }
      }

      logger.info('Achievements initialized', { userId, count: ACHIEVEMENTS.length })
    } catch (error) {
      logger.error('Failed to initialize achievements', { error, userId })
    }
  }
}

export const achievementTracker = new AchievementTracker()
