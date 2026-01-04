import { UserAchievement, UserStats, Achievement } from '@/types'
import { SessionSummary } from '@/types/session'
import { executeQuery, executeInsert, executeUpdate } from '@/core/db/client'
import { generateId } from '@/utils/hash'
import { logger } from '@/utils/logger'
import { ACHIEVEMENTS } from '@/constants/achievements'

export class AchievementService {
  async initializeAchievements(userId: string): Promise<void> {
    try {
      logger.info('Initializing achievements for user', { userId })

      for (const achievement of ACHIEVEMENTS) {
        const existing = await this.getAchievement(userId, achievement.id)

        if (!existing) {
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
            1, // Default target
          ]

          await executeInsert(sql, params)
        }
      }

      logger.info('Achievements initialized', { count: ACHIEVEMENTS.length })
    } catch (error) {
      logger.error('Failed to initialize achievements', { error })
      throw error
    }
  }

  async checkAchievements(
    userId: string,
    stats: UserStats,
    session?: SessionSummary
  ): Promise<UserAchievement[]> {
    const unlockedAchievements: UserAchievement[] = []

    try {
      for (const achievement of ACHIEVEMENTS) {
        const userAchievement = await this.getAchievement(userId, achievement.id)

        if (!userAchievement || userAchievement.isUnlocked) {
          continue
        }

        // Check condition
        if (achievement.condition(stats, session)) {
          const unlocked = await this.unlockAchievement(userId, achievement)
          if (unlocked) {
            unlockedAchievements.push(unlocked)
          }
        }
      }

      return unlockedAchievements
    } catch (error) {
      logger.error('Failed to check achievements', { error })
      return []
    }
  }

  async unlockAchievement(
    userId: string,
    achievement: Achievement
  ): Promise<UserAchievement | null> {
    try {
      const sql = `
        UPDATE achievements
        SET is_unlocked = 1,
            progress_current = progress_target,
            unlocked_at = ?
        WHERE user_id = ?
        AND achievement_id = ?
        AND is_unlocked = 0
      `

      const params = [Date.now(), userId, achievement.id]
      const changes = await executeUpdate(sql, params)

      if (changes > 0) {
        logger.info('Achievement unlocked', {
          userId,
          achievementId: achievement.id,
          xpReward: achievement.xpReward,
        })

        return await this.getAchievement(userId, achievement.id)
      }

      return null
    } catch (error) {
      logger.error('Failed to unlock achievement', { error, achievementId: achievement.id })
      return null
    }
  }

  async updateProgress(userId: string, achievementId: string, progress: number): Promise<void> {
    try {
      const sql = `
        UPDATE achievements
        SET progress_current = ?
        WHERE user_id = ?
        AND achievement_id = ?
        AND is_unlocked = 0
      `

      await executeUpdate(sql, [progress, userId, achievementId])
    } catch (error) {
      logger.error('Failed to update achievement progress', { error, achievementId })
    }
  }

  async getAchievement(userId: string, achievementId: string): Promise<UserAchievement | null> {
    try {
      const sql = `
        SELECT * FROM achievements
        WHERE user_id = ?
        AND achievement_id = ?
      `

      const rows = await executeQuery<any>(sql, [userId, achievementId])

      if (rows.length === 0) {
        return null
      }

      return this.mapRowToUserAchievement(rows[0])
    } catch (error) {
      logger.error('Failed to get achievement', { error, achievementId })
      return null
    }
  }

  async getUserAchievements(userId: string): Promise<UserAchievement[]> {
    try {
      const sql = `
        SELECT * FROM achievements
        WHERE user_id = ?
        ORDER BY
          CASE rarity
            WHEN 'legendary' THEN 1
            WHEN 'epic' THEN 2
            WHEN 'rare' THEN 3
            ELSE 4
          END,
          is_unlocked DESC,
          name ASC
      `

      const rows = await executeQuery<any>(sql, [userId])
      return rows.map((row) => this.mapRowToUserAchievement(row))
    } catch (error) {
      logger.error('Failed to get user achievements', { error, userId })
      return []
    }
  }

  async getUnlockedAchievements(userId: string): Promise<UserAchievement[]> {
    try {
      const sql = `
        SELECT * FROM achievements
        WHERE user_id = ?
        AND is_unlocked = 1
        ORDER BY unlocked_at DESC
      `

      const rows = await executeQuery<any>(sql, [userId])
      return rows.map((row) => this.mapRowToUserAchievement(row))
    } catch (error) {
      logger.error('Failed to get unlocked achievements', { error, userId })
      return []
    }
  }

  async getAchievementStats(userId: string): Promise<{
    totalAchievements: number
    unlockedAchievements: number
    totalXPEarned: number
    percentage: number
  }> {
    try {
      const sql = `
        SELECT
          COUNT(*) as totalAchievements,
          SUM(CASE WHEN is_unlocked = 1 THEN 1 ELSE 0 END) as unlockedAchievements,
          SUM(CASE WHEN is_unlocked = 1 THEN xp_reward ELSE 0 END) as totalXPEarned
        FROM achievements
        WHERE user_id = ?
      `

      const rows = await executeQuery<{
        totalAchievements: number
        unlockedAchievements: number
        totalXPEarned: number
      }>(sql, [userId])

      const result = rows[0]

      return {
        totalAchievements: result.totalAchievements || 0,
        unlockedAchievements: result.unlockedAchievements || 0,
        totalXPEarned: result.totalXPEarned || 0,
        percentage:
          result.totalAchievements > 0
            ? Math.round((result.unlockedAchievements / result.totalAchievements) * 100)
            : 0,
      }
    } catch (error) {
      logger.error('Failed to get achievement stats', { error, userId })
      return {
        totalAchievements: 0,
        unlockedAchievements: 0,
        totalXPEarned: 0,
        percentage: 0,
      }
    }
  }

  private mapRowToUserAchievement(row: any): UserAchievement {
    return {
      id: row.id,
      userId: row.user_id,
      achievementId: row.achievement_id,
      name: row.name,
      description: row.description,
      category: row.category,
      rarity: row.rarity,
      icon: row.icon,
      xpReward: row.xp_reward,
      isUnlocked: Boolean(row.is_unlocked),
      progressCurrent: row.progress_current,
      progressTarget: row.progress_target,
      unlockedAt: row.unlocked_at,
    }
  }
}

export const achievementService = new AchievementService()
