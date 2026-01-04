import { Difficulty } from '@/types'
import { GAME_CONFIG, XP_CONFIG, DIFFICULTY_BONUS } from '@/constants/config'

interface XPParams {
  baseXP: number
  combo: number
  difficulty: Difficulty
  isSpeedBonus: boolean
}

export function calculateXP(params: XPParams): number {
  const { baseXP, combo, difficulty, isSpeedBonus } = params

  const comboMultiplier = Math.min(
    1 + combo * GAME_CONFIG.COMBO_MULTIPLIER,
    GAME_CONFIG.MAX_COMBO_MULTIPLIER
  )

  const difficultyBonus = DIFFICULTY_BONUS[difficulty]
  const speedBonus = isSpeedBonus ? GAME_CONFIG.SPEED_BONUS_XP : 0

  return Math.floor(baseXP * comboMultiplier + difficultyBonus + speedBonus)
}

export function getXPForLevel(level: number): number {
  if (level <= 1) {
    return 0
  }
  return Math.floor(XP_CONFIG.LEVEL_1_XP * Math.pow(level, XP_CONFIG.LEVEL_EXPONENT))
}

export function getLevelFromXP(xp: number): number {
  let level = 1
  let totalXP = 0

  while (totalXP <= xp) {
    level++
    totalXP += getXPForLevel(level)
  }

  return level - 1
}

export function getXPProgress(
  currentXP: number,
  currentLevel: number
): {
  xpInLevel: number
  xpForNextLevel: number
  percentage: number
} {
  const xpForCurrentLevel = getXPForLevel(currentLevel)
  const xpForNextLevel = getXPForLevel(currentLevel + 1)

  const xpInLevel = currentXP - xpForCurrentLevel
  const xpNeeded = xpForNextLevel - xpForCurrentLevel

  return {
    xpInLevel,
    xpForNextLevel: xpNeeded,
    percentage: Math.floor((xpInLevel / xpNeeded) * 100),
  }
}

export function calculateSessionXP(
  cardsCorrect: number,
  maxCombo: number,
  difficulty: Difficulty,
  speedBonusCount: number
): number {
  let totalXP = 0

  for (let i = 0; i < cardsCorrect; i++) {
    const currentCombo = Math.min(i, maxCombo)
    const isSpeedBonus = i < speedBonusCount

    totalXP += calculateXP({
      baseXP: GAME_CONFIG.BASE_XP,
      combo: currentCombo,
      difficulty,
      isSpeedBonus,
    })
  }

  return totalXP
}
