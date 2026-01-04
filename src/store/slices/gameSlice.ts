import { StateCreator } from 'zustand'
import { SessionStats } from '@/types'

export interface GameSlice {
  currentXP: number
  currentLevel: number
  comboCount: number
  sessionStats: SessionStats
  isFireMode: boolean
  isSessionActive: boolean

  // Lives System
  hardcoreMode: boolean
  livesRemaining: number
  maxLives: number

  addXP: (amount: number) => void
  setLevel: (level: number) => void
  incrementCombo: () => void
  resetCombo: () => void
  updateSessionStats: (stats: Partial<SessionStats>) => void
  startSession: (hardcore?: boolean) => void
  endSession: () => void
  resetGame: () => void

  // Lives System Actions
  toggleHardcoreMode: () => void
  loseLife: () => void
  resetLives: () => void
}

const initialState = {
  currentXP: 0,
  currentLevel: 1,
  comboCount: 0,
  sessionStats: {
    correct: 0,
    wrong: 0,
    skipped: 0,
    startTime: 0,
  },
  isFireMode: false,
  isSessionActive: false,

  // Lives System
  hardcoreMode: false,
  livesRemaining: 3,
  maxLives: 3,
}

export const createGameSlice: StateCreator<GameSlice, [], [], GameSlice> = (set) => ({
  ...initialState,

  addXP: (amount) => {
    set((state) => ({
      currentXP: state.currentXP + amount,
    }))
  },

  setLevel: (level) => {
    set({ currentLevel: level })
  },

  incrementCombo: () => {
    set((state) => {
      const newCombo = state.comboCount + 1
      return {
        comboCount: newCombo,
        isFireMode: newCombo >= 10,
        sessionStats: {
          ...state.sessionStats,
          correct: state.sessionStats.correct + 1,
        },
      }
    })
  },

  resetCombo: () => {
    set((state) => ({
      comboCount: 0,
      isFireMode: false,
      sessionStats: {
        ...state.sessionStats,
        wrong: state.sessionStats.wrong + 1,
      },
    }))
  },

  updateSessionStats: (stats) => {
    set((state) => ({
      sessionStats: {
        ...state.sessionStats,
        ...stats,
      },
    }))
  },

  startSession: (hardcore = false) => {
    set({
      isSessionActive: true,
      hardcoreMode: hardcore,
      livesRemaining: hardcore ? 3 : 0,
      sessionStats: {
        correct: 0,
        wrong: 0,
        skipped: 0,
        startTime: Date.now(),
      },
      comboCount: 0,
      isFireMode: false,
    })
  },

  endSession: () => {
    set({
      isSessionActive: false,
      livesRemaining: 3,
    })
  },

  resetGame: () => {
    set(initialState)
  },

  // Lives System Actions
  toggleHardcoreMode: () => {
    set((state) => ({
      hardcoreMode: !state.hardcoreMode,
    }))
  },

  loseLife: () => {
    set((state) => {
      if (!state.hardcoreMode) return state

      const newLives = Math.max(0, state.livesRemaining - 1)

      return {
        livesRemaining: newLives,
        // Session should end if no lives remaining
        isSessionActive: newLives > 0,
      }
    })
  },

  resetLives: () => {
    set((state) => ({
      livesRemaining: state.maxLives,
    }))
  },
})
