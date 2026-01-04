import { StateCreator } from 'zustand'
import { Card, Loadout } from '@/types'

export interface DeckSlice {
  queue: Card[]
  currentIndex: number
  isGenerating: boolean
  loadout: Loadout | null
  error: string | null

  setQueue: (cards: Card[]) => void
  addToQueue: (cards: Card[]) => void
  consumeCard: () => Card | null
  setLoadout: (loadout: Loadout) => void
  setGenerating: (isGenerating: boolean) => void
  setError: (error: string | null) => void
  resetQueue: () => void
}

const initialState = {
  queue: [],
  currentIndex: 0,
  isGenerating: false,
  loadout: null,
  error: null,
}

export const createDeckSlice: StateCreator<DeckSlice, [], [], DeckSlice> = (set, get) => ({
  ...initialState,

  setQueue: (cards) => {
    set({
      queue: cards,
      currentIndex: 0,
    })
  },

  addToQueue: (cards) => {
    set((state) => ({
      queue: [...state.queue, ...cards],
    }))
  },

  consumeCard: () => {
    const { queue, currentIndex } = get()

    if (currentIndex >= queue.length) {
      return null
    }

    const card = queue[currentIndex]
    set({ currentIndex: currentIndex + 1 })

    return card
  },

  setLoadout: (loadout) => {
    set({ loadout })
  },

  setGenerating: (isGenerating) => {
    set({ isGenerating })
  },

  setError: (error) => {
    set({ error })
  },

  resetQueue: () => {
    set(initialState)
  },
})
