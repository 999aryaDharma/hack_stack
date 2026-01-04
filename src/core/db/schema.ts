export interface Profile {
  id?: number
  user_id: string
  current_xp: number
  current_level: number
  current_title: string
  total_cards_swiped: number
  daily_streak: number
  longest_streak: number
  last_active_date: string
  preferred_language: string
  theme: string
  sound_enabled: number
  haptics_enabled: number
  created_at: number
  updated_at: number
}

export interface Card {
  id: string
  type: string
  language: string
  topic: string
  difficulty: string
  content: string
  source: string
  ai_model?: string
  created_at: number
  status: string
  mastery_score: number
  next_review?: number
  interval_days: number
  ease_factor: number
  review_count: number
  times_seen: number
  times_correct: number
  times_wrong: number
  avg_response_time?: number
}

export interface CardHistory {
  id: string
  card_id: string
  content: string
  language: string
  topic: string
  type: string
  difficulty: string
  generated_at: number
  first_seen_at: number
  times_reviewed: number
  last_reviewed_at?: number
  is_mastered: number
  content_hash: string
}

export interface Session {
  id: string
  user_id: string
  language: string
  topics: string
  difficulty: string
  mode: string
  cards_total: number
  cards_correct: number
  cards_wrong: number
  cards_skipped: number
  max_combo: number
  xp_earned: number
  started_at: number
  ended_at?: number
  duration_ms?: number
  synced: number
}

export interface Achievement {
  id: string
  user_id: string
  achievement_id: string
  name: string
  description: string
  category: string
  rarity: string
  icon: string
  xp_reward: number
  is_unlocked: number
  progress_current: number
  progress_target: number
  unlocked_at?: number
}

export interface CardInteraction {
  id?: number
  user_id: string
  card_id: string
  session_id: string
  action: string
  response_time_ms: number
  combo_count?: number
  user_answer?: string
  created_at: number
}
