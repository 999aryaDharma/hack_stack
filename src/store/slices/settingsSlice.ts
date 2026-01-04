import { StateCreator } from 'zustand'

export interface SettingsSlice {
  soundEnabled: boolean
  hapticsEnabled: boolean
  theme: 'dark' | 'light' | 'cyberpunk'
  notificationsEnabled: boolean

  toggleSound: () => void
  toggleHaptics: () => void
  setTheme: (theme: 'dark' | 'light' | 'cyberpunk') => void
  toggleNotifications: () => void
  resetSettings: () => void
}

const initialState = {
  soundEnabled: true,
  hapticsEnabled: true,
  theme: 'dark' as const,
  notificationsEnabled: true,
}

export const createSettingsSlice: StateCreator<SettingsSlice, [], [], SettingsSlice> = (set) => ({
  ...initialState,

  toggleSound: () => {
    set((state) => ({
      soundEnabled: !state.soundEnabled,
    }))
  },

  toggleHaptics: () => {
    set((state) => ({
      hapticsEnabled: !state.hapticsEnabled,
    }))
  },

  setTheme: (theme) => {
    set({ theme })
  },

  toggleNotifications: () => {
    set((state) => ({
      notificationsEnabled: !state.notificationsEnabled,
    }))
  },

  resetSettings: () => {
    set(initialState)
  },
})
