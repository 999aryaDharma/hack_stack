import * as SQLite from 'expo-sqlite'

const db = SQLite.openDatabaseSync('hackstack.db')

export { db }

export async function executeQuery<T>(sql: string, params: unknown[] = []): Promise<T[]> {
  try {
    const result = await db.getAllAsync<T>(sql, params as SQLite.SQLiteBindParams)
    return result
  } catch (error) {
    throw error
  }
}

export async function executeUpdate(sql: string, params: unknown[] = []): Promise<number> {
  try {
    const result = await db.runAsync(sql, params as SQLite.SQLiteBindParams)
    return result.changes
  } catch (error) {
    throw error
  }
}

export async function executeInsert(sql: string, params: unknown[] = []): Promise<number> {
  try {
    const result = await db.runAsync(sql, params as SQLite.SQLiteBindParams)
    return result.lastInsertRowId
  } catch (error) {
    throw error
  }
}
