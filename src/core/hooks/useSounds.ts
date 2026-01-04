import { useEffect, useRef } from 'react'
import { Audio } from 'expo-av'
import { useStore } from '@/store/slices'

type SoundType =
  | 'swipe'
  | 'correct'
  | 'wrong'
  | 'combo'
  | 'fire_mode'
  | 'level_up'
  | 'button'
  | 'achievement_unlock'

const SOUND_FILES: Record<SoundType, number> = {
  swipe: require('../../../assets/sounds/swipe.wav'),
  correct: require('../../../assets/sounds/correct.mp3'),
  wrong: require('../../../assets/sounds/wrong.mp3'),
  combo: require('../../../assets/sounds/combo.wav'),
  fire_mode: require('../../../assets/sounds/fire_mode.wav'),
  level_up: require('../../../assets/sounds/levelup.mp3'),
  button: require('../../../assets/sounds/button_click.wav'),
  achievement_unlock: require('../../../assets/sounds/achievement_unlock.mp3'),
}

export function useSounds() {
  const soundEnabled = useStore((state) => state.soundEnabled)
  const soundsRef = useRef<Map<SoundType, Audio.Sound>>(new Map())

  useEffect(() => {
    const loadSounds = async (): Promise<void> => {
      try {
        await Audio.setAudioModeAsync({
          playsInSilentModeIOS: true,
          staysActiveInBackground: false,
        })

        const loadPromises = Object.entries(SOUND_FILES).map(async ([key, source]) => {
          const { sound } = await Audio.Sound.createAsync(source)
          soundsRef.current.set(key as SoundType, sound)
        })

        await Promise.all(loadPromises)
      } catch (error) {
        console.error('Failed to load sounds:', error)
      }
    }

    loadSounds()

    return () => {
      soundsRef.current.forEach((sound) => {
        sound.unloadAsync().catch(console.error)
      })
      soundsRef.current.clear()
    }
  }, [])

  const play = async (soundType: SoundType): Promise<void> => {
    if (!soundEnabled) {
      return
    }

    try {
      const sound = soundsRef.current.get(soundType)
      if (sound) {
        await sound.replayAsync()
      }
    } catch (error) {
      console.warn(`Failed to play sound ${soundType}:`, error)
    }
  }

  return { play }
}
