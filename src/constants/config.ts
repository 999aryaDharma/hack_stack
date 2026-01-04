export const APP_CONFIG = {
  APP_NAME: 'HackStack',
  APP_VERSION: '1.0.0',
  APP_ENV: process.env.EXPO_PUBLIC_APP_ENV || 'development',
} as const

export const SESSION_CONFIG = {
  DEFAULT_SESSION_LENGTH: 10,
  MIN_SESSION_LENGTH: 5,
  MAX_SESSION_LENGTH: 20,
  SESSION_LENGTH_OPTIONS: [5, 10, 15, 20],
} as const

export const GAME_CONFIG = {
  BASE_XP: 10,
  COMBO_MULTIPLIER: 0.1,
  MAX_COMBO_MULTIPLIER: 2,
  FIRE_MODE_THRESHOLD: 10,
  SPEED_BONUS_XP: 15,
  SPEED_BONUS_THRESHOLD_MS: 3000,
} as const

export const XP_CONFIG = {
  LEVEL_1_XP: 100,
  LEVEL_EXPONENT: 1.5,
} as const

export const DIFFICULTY_BONUS = {
  easy: 0,
  mixed: 5,
  hard: 10,
} as const

export const CACHE_CONFIG = {
  MIN_CACHE_SIZE: 5,
  PREFETCH_TRIGGER: 5,
  CACHE_DURATION_DAYS: 7,
  MAX_CACHE_SIZE: 50,
} as const

export const AI_CONFIG = {
  GEMINI_API_KEY: process.env.EXPO_PUBLIC_GEMINI_API_KEY || '',
  MODEL: 'gemini-1.5-pro-latest',
  TEMPERATURE: 0.7,
  MAX_TOKENS: 2048,
  TIMEOUT_MS: 30000,
} as const

export const SRS_CONFIG = {
  INITIAL_INTERVAL: 1,
  GRADUATION_THRESHOLD: 5,
  MIN_EASE_FACTOR: 1.3,
  MAX_EASE_FACTOR: 2.5,
  DEFAULT_EASE_FACTOR: 2.5,
} as const

export const ANIMATION_CONFIG = {
  FAST: 150,
  NORMAL: 300,
  SLOW: 500,
  VERY_SLOW: 800,
} as const

export const SWIPE_CONFIG = {
  THRESHOLD: 80,
  VELOCITY_THRESHOLD: 500,
  MAX_ROTATION: 15,
  SNAP_BACK_DURATION: 300,
  EXIT_DURATION: 200,
} as const
