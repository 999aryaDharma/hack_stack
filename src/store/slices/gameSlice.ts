import { StateCreator } from 'zustand'
import { SessionStats } from '@/types'

export interface GameSlice {
  currentXP: number
  currentLevel: number
  comboCount: number
  sessionStats: SessionStats
  isFireMode: boolean
  isSessionActive: boolean

  addXP: (amount: number) => void
  setLevel: (level: number) => void
  incrementCombo: () => void
  resetCombo: () => void
  updateSessionStats: (stats: Partial<SessionStats>) => void
  startSession: () => void
  endSession: () => void
  resetGame: () => void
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

  startSession: () => {
    set({
      isSessionActive: true,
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
    })
  },

  resetGame: () => {
    set(initialState)
  },
})
