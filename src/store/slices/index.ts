import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { createDeckSlice, DeckSlice } from './deckSlice'
import { createGameSlice, GameSlice } from './gameSlice'
import { createSettingsSlice, SettingsSlice } from './settingsSlice'

type StoreState = DeckSlice & GameSlice & SettingsSlice

export const useStore = create<StoreState>()(
  persist(
    (...args) => ({
      ...createDeckSlice(...args),
      ...createGameSlice(...args),
      ...createSettingsSlice(...args),
    }),
    {
      name: 'hackstack-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        currentXP: state.currentXP,
        currentLevel: state.currentLevel,
        soundEnabled: state.soundEnabled,
        hapticsEnabled: state.hapticsEnabled,
        theme: state.theme,
        notificationsEnabled: state.notificationsEnabled,
      }),
    }
  )
)
