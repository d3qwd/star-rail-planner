// Star Rail Planner - Database Service
// 使用 expo-sqlite 管理本地資料庫

import * as SQLite from 'expo-sqlite';
import type { Event, UserPreferences, Achievement, FocusSession, Statistics } from '@/types';

// ============================================
// 資料庫配置
// ============================================

const DB_NAME = 'star-rail-planner.db';
const DB_VERSION = 1;

// ============================================
// 開啟資料庫連線
// ============================================

const getDatabase = (): SQLite.SQLiteDatabase => {
  return SQLite.openDatabaseSync(DB_NAME, {
    enableChangeListener: true,
  });
};

// ============================================
// 初始化資料庫結構
// ============================================

export const initDatabase = async (): Promise<void> => {
  const db = getDatabase();

  try {
    // 啟用 WAL 模式以提高並發效能
    db.execSync('PRAGMA journal_mode = WAL;');
    db.execSync('PRAGMA foreign_keys = ON;');

    // 建立事件表
    db.execSync(`
      CREATE TABLE IF NOT EXISTS events (
        id TEXT PRIMARY KEY NOT NULL,
        title TEXT NOT NULL,
        description TEXT,
        startTime TEXT NOT NULL,
        endTime TEXT NOT NULL,
        allDay INTEGER NOT NULL DEFAULT 0,
        path TEXT NOT NULL,
        characterId TEXT,
        lightconeId TEXT,
        reminders TEXT NOT NULL DEFAULT '[]',
        notificationIds TEXT DEFAULT '[]',
        recurrence TEXT,
        originalEventId TEXT,
        completed INTEGER NOT NULL DEFAULT 0,
        completedAt TEXT,
        actualDuration INTEGER,
        tags TEXT NOT NULL DEFAULT '[]',
        priority TEXT NOT NULL DEFAULT 'medium',
        location TEXT,
        latitude REAL,
        longitude REAL,
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL,
        syncedAt TEXT,
        deletedAt TEXT
      );
    `);

    // 建立事件索引
    db.execSync(`
      CREATE INDEX IF NOT EXISTS idx_events_startTime ON events(startTime);
      CREATE INDEX IF NOT EXISTS idx_events_path ON events(path);
      CREATE INDEX IF NOT EXISTS idx_events_completed ON events(completed);
      CREATE INDEX IF NOT EXISTS idx_events_deletedAt ON events(deletedAt);
      CREATE INDEX IF NOT EXISTS idx_events_characterId ON events(characterId);
    `);

    // 建立偏好設定表
    db.execSync(`
      CREATE TABLE IF NOT EXISTS preferences (
        key TEXT PRIMARY KEY NOT NULL,
        value TEXT NOT NULL,
        updatedAt TEXT NOT NULL
      );
    `);

    // 建立成就表
    db.execSync(`
      CREATE TABLE IF NOT EXISTS achievements (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        nameEn TEXT,
        description TEXT,
        icon TEXT,
        category TEXT NOT NULL,
        requirement TEXT NOT NULL,
        reward TEXT NOT NULL,
        unlockedAt TEXT,
        progress REAL NOT NULL DEFAULT 0,
        hidden INTEGER NOT NULL DEFAULT 0
      );
    `);

    // 建立專注會話表
    db.execSync(`
      CREATE TABLE IF NOT EXISTS focus_sessions (
        id TEXT PRIMARY KEY NOT NULL,
        eventId TEXT,
        path TEXT,
        plannedDuration INTEGER NOT NULL,
        actualDuration INTEGER NOT NULL DEFAULT 0,
        mode TEXT NOT NULL,
        status TEXT NOT NULL,
        startedAt TEXT NOT NULL,
        endedAt TEXT,
        breaks TEXT NOT NULL DEFAULT '[]'
      );
    `);

    // 建立統計快照表
    db.execSync(`
      CREATE TABLE IF NOT EXISTS statistics_snapshots (
        id TEXT PRIMARY KEY NOT NULL,
        date TEXT NOT NULL,
        data TEXT NOT NULL,
        createdAt TEXT NOT NULL
      );
    `);

    // 建立設定同步表
    db.execSync(`
      CREATE TABLE IF NOT EXISTS sync_queue (
        id TEXT PRIMARY KEY NOT NULL,
        tableName TEXT NOT NULL,
        recordId TEXT NOT NULL,
        operation TEXT NOT NULL,
        data TEXT NOT NULL,
        createdAt TEXT NOT NULL,
        retryCount INTEGER NOT NULL DEFAULT 0
      );
    `);

    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Failed to initialize database:', error);
    throw error;
  }
};

// ============================================
// 事件資料存取層
// ============================================

export const eventsDB = {
  // 獲取所有事件 (不含已刪除)
  getAll: (): Event[] => {
    const db = getDatabase();
    const rows = db.getAllSync<Event>(
      `SELECT * FROM events WHERE deletedAt IS NULL ORDER BY startTime ASC`
    );
    return rows.map(parseEventRow);
  },

  // 依 ID 獲取事件
  getById: (id: string): Event | null => {
    const db = getDatabase();
    const row = db.getFirstSync<Event>(
      `SELECT * FROM events WHERE id = ? AND deletedAt IS NULL`,
      [id]
    );
    return row ? parseEventRow(row) : null;
  },

  // 依日期範圍獲取事件
  getByDateRange: (start: string, end: string): Event[] => {
    const db = getDatabase();
    const rows = db.getAllSync<Event>(
      `SELECT * FROM events
       WHERE deletedAt IS NULL
       AND startTime >= ? AND startTime <= ?
       ORDER BY startTime ASC`,
      [start, end]
    );
    return rows.map(parseEventRow);
  },

  // 依命途獲取事件
  getByPath: (path: string): Event[] => {
    const db = getDatabase();
    const rows = db.getAllSync<Event>(
      `SELECT * FROM events WHERE path = ? AND deletedAt IS NULL ORDER BY startTime ASC`,
      [path]
    );
    return rows.map(parseEventRow);
  },

  // 插入事件
  insert: (event: Event): void => {
    const db = getDatabase();
    db.runSync(
      `INSERT INTO events (
        id, title, description, startTime, endTime, allDay, path,
        characterId, lightconeId, reminders, notificationIds, recurrence,
        originalEventId, completed, completedAt, actualDuration, tags,
        priority, location, latitude, longitude, createdAt, updatedAt
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        event.id,
        event.title,
        event.description || null,
        event.startTime,
        event.endTime,
        event.allDay ? 1 : 0,
        event.path,
        event.characterId || null,
        event.lightconeId || null,
        JSON.stringify(event.reminders),
        JSON.stringify(event.notificationIds || []),
        event.recurrence ? JSON.stringify(event.recurrence) : null,
        event.originalEventId || null,
        event.completed ? 1 : 0,
        event.completedAt || null,
        event.actualDuration || null,
        JSON.stringify(event.tags),
        event.priority,
        event.location || null,
        event.latitude || null,
        event.longitude || null,
        event.createdAt,
        event.updatedAt,
      ]
    );
  },

  // 更新事件
  update: (event: Event): void => {
    const db = getDatabase();
    db.runSync(
      `UPDATE events SET
        title = ?, description = ?, startTime = ?, endTime = ?, allDay = ?,
        path = ?, characterId = ?, lightconeId = ?, reminders = ?,
        notificationIds = ?, recurrence = ?, originalEventId = ?,
        completed = ?, completedAt = ?, actualDuration = ?, tags = ?,
        priority = ?, location = ?, latitude = ?, longitude = ?,
        updatedAt = ?, syncedAt = ?, deletedAt = ?
      WHERE id = ?`,
      [
        event.title,
        event.description || null,
        event.startTime,
        event.endTime,
        event.allDay ? 1 : 0,
        event.path,
        event.characterId || null,
        event.lightconeId || null,
        JSON.stringify(event.reminders),
        JSON.stringify(event.notificationIds || []),
        event.recurrence ? JSON.stringify(event.recurrence) : null,
        event.originalEventId || null,
        event.completed ? 1 : 0,
        event.completedAt || null,
        event.actualDuration || null,
        JSON.stringify(event.tags),
        event.priority,
        event.location || null,
        event.latitude || null,
        event.longitude || null,
        event.updatedAt,
        event.syncedAt || null,
        event.deletedAt || null,
        event.id,
      ]
    );
  },

  // 軟刪除事件
  softDelete: (id: string): void => {
    const db = getDatabase();
    const now = new Date().toISOString();
    db.runSync(
      `UPDATE events SET deletedAt = ?, updatedAt = ? WHERE id = ?`,
      [now, now, id]
    );
  },

  // 批量插入
  bulkInsert: (events: Event[]): void => {
    const db = getDatabase();
    db.withTransactionSync(() => {
      events.forEach(event => eventsDB.insert(event));
    });
  },

  // 獲取今日事件
  getToday: (): Event[] => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return eventsDB.getByDateRange(
      today.toISOString(),
      tomorrow.toISOString()
    );
  },

  // 獲取本週事件
  getThisWeek: (weekStart: Date): Event[] => {
    const start = new Date(weekStart);
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(end.getDate() + 7);

    return eventsDB.getByDateRange(
      start.toISOString(),
      end.toISOString()
    );
  },

  // 清空所有事件
  clear: (): void => {
    const db = getDatabase();
    db.runSync(`DELETE FROM events`);
  },

  // 獲取事件統計
  getStats: (): { total: number; completed: number; byPath: Record<string, number> } => {
    const db = getDatabase();
    const total = db.getFirstSync<{ count: number }>(
      `SELECT COUNT(*) as count FROM events WHERE deletedAt IS NULL`
    );
    const completed = db.getFirstSync<{ count: number }>(
      `SELECT COUNT(*) as count FROM events WHERE deletedAt IS NULL AND completed = 1`
    );
    const byPathRows = db.getAllSync<{ path: string; count: number }>(
      `SELECT path, COUNT(*) as count FROM events WHERE deletedAt IS NULL GROUP BY path`
    );

    const byPath: Record<string, number> = {};
    byPathRows.forEach(row => {
      byPath[row.path] = row.count;
    });

    return {
      total: total?.count || 0,
      completed: completed?.count || 0,
      byPath,
    };
  },
};

// ============================================
// 偏好設定資料存取層
// ============================================

const PREFERENCES_KEY = 'user_preferences';

export const preferencesDB = {
  get: (): UserPreferences | null => {
    const db = getDatabase();
    const row = db.getFirstSync<{ value: string }>(
      `SELECT value FROM preferences WHERE key = ?`,
      [PREFERENCES_KEY]
    );
    return row ? JSON.parse(row.value) : null;
  },

  set: (preferences: UserPreferences): void => {
    const db = getDatabase();
    db.runSync(
      `INSERT OR REPLACE INTO preferences (key, value, updatedAt) VALUES (?, ?, ?)`,
      [PREFERENCES_KEY, JSON.stringify(preferences), new Date().toISOString()]
    );
  },

  clear: (): void => {
    const db = getDatabase();
    db.runSync(`DELETE FROM preferences WHERE key = ?`, [PREFERENCES_KEY]);
  },
};

// ============================================
// 成就資料存取層
// ============================================

export const achievementsDB = {
  getAll: (): Achievement[] => {
    const db = getDatabase();
    const rows = db.getAllSync<Achievement>(
      `SELECT * FROM achievements ORDER BY category, id`
    );
    return rows.map(parseAchievementRow);
  },

  getById: (id: string): Achievement | null => {
    const db = getDatabase();
    const row = db.getFirstSync<Achievement>(
      `SELECT * FROM achievements WHERE id = ?`,
      [id]
    );
    return row ? parseAchievementRow(row) : null;
  },

  upsert: (achievement: Achievement): void => {
    const db = getDatabase();
    db.runSync(
      `INSERT OR REPLACE INTO achievements (
        id, name, nameEn, description, icon, category,
        requirement, reward, unlockedAt, progress, hidden
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        achievement.id,
        achievement.name,
        achievement.nameEn || null,
        achievement.description,
        achievement.icon,
        achievement.category,
        JSON.stringify(achievement.requirement),
        JSON.stringify(achievement.reward),
        achievement.unlockedAt || null,
        achievement.progress,
        achievement.hidden ? 1 : 0,
      ]
    );
  },

  bulkUpsert: (achievements: Achievement[]): void => {
    const db = getDatabase();
    db.withTransactionSync(() => {
      achievements.forEach(a => achievementsDB.upsert(a));
    });
  },

  unlock: (id: string): void => {
    const db = getDatabase();
    db.runSync(
      `UPDATE achievements SET unlockedAt = ?, progress = 1 WHERE id = ?`,
      [new Date().toISOString(), id]
    );
  },

  updateProgress: (id: string, progress: number): void => {
    const db = getDatabase();
    db.runSync(
      `UPDATE achievements SET progress = ? WHERE id = ?`,
      [Math.max(0, Math.min(1, progress)), id]
    );
  },
};

// ============================================
// 專注會話資料存取層
// ============================================

export const focusSessionsDB = {
  insert: (session: FocusSession): void => {
    const db = getDatabase();
    db.runSync(
      `INSERT INTO focus_sessions (
        id, eventId, path, plannedDuration, actualDuration,
        mode, status, startedAt, endedAt, breaks
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        session.id,
        session.eventId || null,
        session.path || null,
        session.plannedDuration,
        session.actualDuration,
        session.mode,
        session.status,
        session.startedAt,
        session.endedAt || null,
        JSON.stringify(session.breaks),
      ]
    );
  },

  update: (session: FocusSession): void => {
    const db = getDatabase();
    db.runSync(
      `UPDATE focus_sessions SET
        actualDuration = ?, status = ?, endedAt = ?, breaks = ?
      WHERE id = ?`,
      [
        session.actualDuration,
        session.status,
        session.endedAt || null,
        JSON.stringify(session.breaks),
        session.id,
      ]
    );
  },

  getByEventId: (eventId: string): FocusSession[] => {
    const db = getDatabase();
    const rows = db.getAllSync<FocusSession>(
      `SELECT * FROM focus_sessions WHERE eventId = ? ORDER BY startedAt DESC`,
      [eventId]
    );
    return rows.map(parseFocusSessionRow);
  },

  getRecent: (limit = 50): FocusSession[] => {
    const db = getDatabase();
    const rows = db.getAllSync<FocusSession>(
      `SELECT * FROM focus_sessions ORDER BY startedAt DESC LIMIT ?`,
      [limit]
    );
    return rows.map(parseFocusSessionRow);
  },

  getByDateRange: (start: string, end: string): FocusSession[] => {
    const db = getDatabase();
    const rows = db.getAllSync<FocusSession>(
      `SELECT * FROM focus_sessions WHERE startedAt >= ? AND startedAt <= ? ORDER BY startedAt DESC`,
      [start, end]
    );
    return rows.map(parseFocusSessionRow);
  },
};

// ============================================
// 統計快照資料存取層
// ============================================

export const statisticsDB = {
  saveSnapshot: (data: Statistics): void => {
    const db = getDatabase();
    const id = `stats-${Date.now()}`;
    db.runSync(
      `INSERT INTO statistics_snapshots (id, date, data, createdAt) VALUES (?, ?, ?, ?)`,
      [id, data.updatedAt.split('T')[0], JSON.stringify(data), new Date().toISOString()]
    );
  },

  getLatest: (): Statistics | null => {
    const db = getDatabase();
    const row = db.getFirstSync<{ data: string }>(
      `SELECT data FROM statistics_snapshots ORDER BY createdAt DESC LIMIT 1`
    );
    return row ? JSON.parse(row.data) : null;
  },

  getByDate: (date: string): Statistics | null => {
    const db = getDatabase();
    const row = db.getFirstSync<{ data: string }>(
      `SELECT data FROM statistics_snapshots WHERE date = ? ORDER BY createdAt DESC LIMIT 1`,
      [date]
    );
    return row ? JSON.parse(row.data) : null;
  },
};

// ============================================
// 同步佇列
// ============================================

export const syncQueueDB = {
  add: (tableName: string, recordId: string, operation: 'insert' | 'update' | 'delete', data: any): void => {
    const db = getDatabase();
    const id = `sync-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    db.runSync(
      `INSERT INTO sync_queue (id, tableName, recordId, operation, data, createdAt) VALUES (?, ?, ?, ?, ?, ?)`,
      [id, tableName, recordId, operation, JSON.stringify(data), new Date().toISOString()]
    );
  },

  getPending: (limit = 100): Array<{ id: string; tableName: string; recordId: string; operation: string; data: any }> => {
    const db = getDatabase();
    const rows = db.getAllSync<{ id: string; tableName: string; recordId: string; operation: string; data: string }>(
      `SELECT * FROM sync_queue ORDER BY createdAt ASC LIMIT ?`,
      [limit]
    );
    return rows.map(row => ({ ...row, data: JSON.parse(row.data) }));
  },

  remove: (id: string): void => {
    const db = getDatabase();
    db.runSync(`DELETE FROM sync_queue WHERE id = ?`, [id]);
  },

  incrementRetry: (id: string): void => {
    const db = getDatabase();
    db.runSync(`UPDATE sync_queue SET retryCount = retryCount + 1 WHERE id = ?`, [id]);
  },

  clear: (): void => {
    const db = getDatabase();
    db.runSync(`DELETE FROM sync_queue`);
  },
};

// ============================================
// 解析輔助函數
// ============================================

function parseEventRow(row: any): Event {
  return {
    ...row,
    allDay: Boolean(row.allDay),
    completed: Boolean(row.completed),
    reminders: JSON.parse(row.reminders || '[]'),
    notificationIds: JSON.parse(row.notificationIds || '[]'),
    recurrence: row.recurrence ? JSON.parse(row.recurrence) : undefined,
    tags: JSON.parse(row.tags || '[]'),
  };
}

function parseAchievementRow(row: any): Achievement {
  return {
    ...row,
    hidden: Boolean(row.hidden),
    requirement: JSON.parse(row.requirement),
    reward: JSON.parse(row.reward),
  };
}

function parseFocusSessionRow(row: any): FocusSession {
  return {
    ...row,
    breaks: JSON.parse(row.breaks || '[]'),
  };
}

// ============================================
// 統一導出資料庫服務
// ============================================

export const db = {
  init: initDatabase,
  events: eventsDB,
  preferences: preferencesDB,
  achievements: achievementsDB,
  focusSessions: focusSessionsDB,
  statistics: statisticsDB,
  syncQueue: syncQueueDB,
};

// ============================================
// 資料庫遷移 (未來版本升級用)
// ============================================

export const migrateDatabase = async (fromVersion: number, toVersion: number): Promise<void> => {
  const db = getDatabase();

  for (let v = fromVersion + 1; v <= toVersion; v++) {
    switch (v) {
      case 2:
        // 未來遷移範例
        // db.execSync(`ALTER TABLE events ADD COLUMN newField TEXT;`);
        break;
    }
  }
};