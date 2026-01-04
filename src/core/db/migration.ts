import { db } from './client'

const MIGRATIONS = [
  {
    version: 1,
    name: 'initial_schema',
    up: `
      CREATE TABLE IF NOT EXISTS profiles (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id TEXT UNIQUE NOT NULL,
        current_xp INTEGER DEFAULT 0,
        current_level INTEGER DEFAULT 1,
        current_title TEXT DEFAULT 'Script Kiddie',
        total_cards_swiped INTEGER DEFAULT 0,
        daily_streak INTEGER DEFAULT 0,
        longest_streak INTEGER DEFAULT 0,
        last_active_date TEXT,
        preferred_language TEXT DEFAULT 'javascript',
        theme TEXT DEFAULT 'dark',
        sound_enabled INTEGER DEFAULT 1,
        haptics_enabled INTEGER DEFAULT 1,
        created_at INTEGER DEFAULT (unixepoch()),
        updated_at INTEGER DEFAULT (unixepoch())
      );

      CREATE INDEX IF NOT EXISTS idx_profiles_user ON profiles(user_id);

      CREATE TABLE IF NOT EXISTS cards (
        id TEXT PRIMARY KEY,
        type TEXT NOT NULL,
        language TEXT NOT NULL,
        topic TEXT NOT NULL,
        difficulty TEXT DEFAULT 'mixed',
        content TEXT NOT NULL,
        source TEXT DEFAULT 'ai',
        ai_model TEXT,
        created_at INTEGER DEFAULT (unixepoch()),
        status TEXT DEFAULT 'new',
        mastery_score INTEGER DEFAULT 0,
        next_review INTEGER,
        interval_days INTEGER DEFAULT 1,
        ease_factor REAL DEFAULT 2.5,
        review_count INTEGER DEFAULT 0,
        times_seen INTEGER DEFAULT 0,
        times_correct INTEGER DEFAULT 0,
        times_wrong INTEGER DEFAULT 0,
        avg_response_time INTEGER
      );

      CREATE INDEX IF NOT EXISTS idx_cards_language ON cards(language);
      CREATE INDEX IF NOT EXISTS idx_cards_topic ON cards(topic);
      CREATE INDEX IF NOT EXISTS idx_cards_status ON cards(status);
      CREATE INDEX IF NOT EXISTS idx_cards_next_review ON cards(next_review);
      CREATE INDEX IF NOT EXISTS idx_cards_source ON cards(source);

      CREATE TABLE IF NOT EXISTS card_history (
        id TEXT PRIMARY KEY,
        card_id TEXT NOT NULL,
        content TEXT NOT NULL,
        language TEXT NOT NULL,
        topic TEXT NOT NULL,
        type TEXT NOT NULL,
        difficulty TEXT NOT NULL,
        generated_at INTEGER NOT NULL,
        first_seen_at INTEGER NOT NULL,
        times_reviewed INTEGER DEFAULT 0,
        last_reviewed_at INTEGER,
        is_mastered INTEGER DEFAULT 0,
        content_hash TEXT UNIQUE
      );

      CREATE INDEX IF NOT EXISTS idx_card_history_language ON card_history(language);
      CREATE INDEX IF NOT EXISTS idx_card_history_topic ON card_history(topic);
      CREATE INDEX IF NOT EXISTS idx_card_history_content_hash ON card_history(content_hash);

      CREATE TABLE IF NOT EXISTS sessions (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        language TEXT NOT NULL,
        topics TEXT NOT NULL,
        difficulty TEXT NOT NULL,
        mode TEXT NOT NULL,
        cards_total INTEGER DEFAULT 0,
        cards_correct INTEGER DEFAULT 0,
        cards_wrong INTEGER DEFAULT 0,
        cards_skipped INTEGER DEFAULT 0,
        max_combo INTEGER DEFAULT 0,
        xp_earned INTEGER DEFAULT 0,
        started_at INTEGER NOT NULL,
        ended_at INTEGER,
        duration_ms INTEGER,
        synced INTEGER DEFAULT 0
      );

      CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
      CREATE INDEX IF NOT EXISTS idx_sessions_started ON sessions(started_at);

      CREATE TABLE IF NOT EXISTS achievements (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        achievement_id TEXT NOT NULL,
        name TEXT NOT NULL,
        description TEXT NOT NULL,
        category TEXT NOT NULL,
        rarity TEXT NOT NULL,
        icon TEXT NOT NULL,
        xp_reward INTEGER NOT NULL,
        is_unlocked INTEGER DEFAULT 0,
        progress_current INTEGER DEFAULT 0,
        progress_target INTEGER NOT NULL,
        unlocked_at INTEGER
      );

      CREATE INDEX IF NOT EXISTS idx_achievements_user ON achievements(user_id);
      CREATE INDEX IF NOT EXISTS idx_achievements_unlocked ON achievements(is_unlocked);

      CREATE TABLE IF NOT EXISTS card_interactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id TEXT NOT NULL,
        card_id TEXT NOT NULL,
        session_id TEXT NOT NULL,
        action TEXT NOT NULL,
        response_time_ms INTEGER NOT NULL,
        combo_count INTEGER,
        user_answer TEXT,
        created_at INTEGER DEFAULT (unixepoch())
      );

      CREATE INDEX IF NOT EXISTS idx_interactions_card ON card_interactions(card_id);
      CREATE INDEX IF NOT EXISTS idx_interactions_user ON card_interactions(user_id);
    `,
  },
]

export async function runMigrations(): Promise<void> {
  try {
    // Create migrations table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS migrations (
        version INTEGER PRIMARY KEY,
        name TEXT NOT NULL,
        executed_at INTEGER DEFAULT (unixepoch())
      )
    `)

    // Get current version
    const rows = await db.getAllAsync<{ version: number }>(
      'SELECT version FROM migrations ORDER BY version DESC LIMIT 1'
    )
    const currentVersion = rows.length > 0 ? rows[0].version : 0

    const pendingMigrations = MIGRATIONS.filter((m) => m.version > currentVersion)

    if (pendingMigrations.length === 0) {
      console.log('No pending migrations')
      return
    }

    // Run pending migrations
    for (const migration of pendingMigrations) {
      await db.execAsync(migration.up)
      await db.runAsync('INSERT INTO migrations (version, name) VALUES (?, ?)', [
        migration.version,
        migration.name,
      ])
      console.log(`Migration ${migration.name} executed successfully`)
    }

    console.log('All migrations completed')
  } catch (error) {
    console.error('Migration failed:', error)
    throw error
  }
}

export async function resetDatabase(): Promise<void> {
  try {
    const tables = [
      'profiles',
      'cards',
      'card_history',
      'sessions',
      'achievements',
      'card_interactions',
      'migrations',
    ]

    for (const table of tables) {
      await db.execAsync(`DROP TABLE IF EXISTS ${table}`)
    }

    console.log('Database reset successfully')
  } catch (error) {
    console.error('Failed to reset database:', error)
    throw error
  }
}
