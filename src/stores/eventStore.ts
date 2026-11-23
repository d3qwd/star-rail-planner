// Star Rail Planner - Event Store
// 使用 Zustand 管理事件狀態

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { db } from '@/services/database';
import type {
  Event,
  EventInput,
  PathType,
  PriorityLevel,
  ViewMode,
  QueryOptions,
  Statistics,
} from '@/types';
import { DEFAULT_PREFERENCES } from '@/constants';

// ============================================
// 輔助函數
// ============================================

const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

const nowISO = (): string => new Date().toISOString();

const sortEvents = (a: Event, b: Event): number => {
  // 全天事件優先
  if (a.allDay && !b.allDay) return -1;
  if (!a.allDay && b.allDay) return 1;
  // 按開始時間排序
  return new Date(a.startTime).getTime() - new Date(b.startTime).getTime();
};

// ============================================
// Store 狀態介面
// ============================================

interface EventState {
  // 事件資料
  events: Event[];
  selectedDate: Date;
  viewMode: ViewMode;

  // UI 狀態
  isLoading: boolean;
  error: string | null;

  // 快取
  eventsCache: Map<string, Event[]>;
  statsCache: Statistics | null;
  statsCacheDate: number;

  // ============================================
  // 核心 CRUD Actions
  // ============================================

  // 載入所有事件
  loadEvents: () => Promise<void>;

  // 獲取單個事件
  getEvent: (id: string) => Event | undefined;

  // 獲取指定日期的事件
  getEventsForDate: (date: Date) => Event[];

  // 獲取日期範圍的事件
  getEventsForRange: (start: Date, end: Date) => Event[];

  // 建立事件
  createEvent: (input: EventInput) => Promise<Event>;

  // 更新事件
  updateEvent: (id: string, updates: Partial<Event>) => Promise<void>;

  // 刪除事件 (軟刪除)
  deleteEvent: (id: string) => Promise<void>;

  // 批量刪除
  deleteEvents: (ids: string[]) => Promise<void>;

  // 切換完成狀態
  toggleComplete: (id: string) => Promise<void>;

  // ============================================
  // 重複事件處理
  // ============================================

  // 展開重複事件 (產生實例)
  expandRecurringEvents: (start: Date, end: Date) => Event[];

  // 處理重複事件的例外
  createRecurrenceException: (originalId: string, date: Date) => Promise<Event>;

  // ============================================
  // 查詢與過濾
  // ============================================

  // 高級查詢
  queryEvents: (options: QueryOptions) => Event[];

  // 依命途過濾
  getEventsByPath: (path: PathType) => Event[];

  // 依優先級過濾
  getEventsByPriority: (priority: PriorityLevel) => Event[];

  // 依標籤過濾
  getEventsByTags: (tags: string[]) => Event[];

  // 依角色過濾
  getEventsByCharacter: (characterId: string) => Event[];

  // 搜尋事件
  searchEvents: (query: string) => Event[];

  // ============================================
  // 統計分析
  // ============================================

  // 計算統計資料
  calculateStatistics: () => Promise<Statistics>;

  // 獲取今日統計
  getTodayStats: () => { total: number; completed: number; pending: number; overdue: number };

  // 獲取週統計
  getWeekStats: (weekStart: Date) => { total: number; completed: number; focusTime: number };

  // ============================================
  // UI 狀態管理
  // ============================================

  setSelectedDate: (date: Date) => void;
  setViewMode: (mode: ViewMode) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;

  // ============================================
  // 匯入/匯出
  // ============================================

  exportEvents: () => Event[];
  importEvents: (events: Event[]) => Promise<void>;

  // ============================================
  // 工具方法
  // ============================================

  clearCache: () => void;
  clearAllEvents: () => Promise<void>;
}

// ============================================
// Store 實作
// ============================================

export const useEventStore = create<EventState>()(
  persist(
    (set, get) => ({
      // 初始狀態
      events: [],
      selectedDate: new Date(),
      viewMode: 'day',
      isLoading: false,
      error: null,
      eventsCache: new Map(),
      statsCache: null,
      statsCacheDate: 0,

      // --------------------------------------------
      // 載入事件
      // --------------------------------------------
      loadEvents: async () => {
        set({ isLoading: true, error: null });
        try {
          const events = await db.events.getAll();
          // 過濾掉軟刪除的事件
          const activeEvents = events.filter(e => !e.deletedAt);
          // 排序
          activeEvents.sort(sortEvents);
          set({ events: activeEvents, isLoading: false });
        } catch (error) {
          console.error('Failed to load events:', error);
          set({ error: '載入事件失敗', isLoading: false });
        }
      },

      // --------------------------------------------
      // 獲取單個事件
      // --------------------------------------------
      getEvent: (id: string) => {
        return get().events.find(e => e.id === id);
      },

      // --------------------------------------------
      // 獲取指定日期的事件
      // --------------------------------------------
      getEventsForDate: (date: Date) => {
        const { events } = get();
        const targetDate = date.toISOString().split('T')[0];

        return events.filter(event => {
          const eventDate = event.startTime.split('T')[0];
          if (eventDate === targetDate) return true;

          // 檢查重複事件
          if (event.recurrence) {
            // 這裡簡化處理，實際應使用 rrule 庫
            return false;
          }
          return false;
        });
      },

      // --------------------------------------------
      // 獲取日期範圍的事件
      // --------------------------------------------
      getEventsForRange: (start: Date, end: Date) => {
        const { events } = get();
        const startStr = start.toISOString();
        const endStr = end.toISOString();

        return events.filter(event => {
          const eventStart = event.startTime;
          return eventStart >= startStr && eventStart <= endStr;
        });
      },

      // --------------------------------------------
      // 建立事件
      // --------------------------------------------
      createEvent: async (input: EventInput) => {
        set({ isLoading: true, error: null });
        try {
          const now = nowISO();
          const newEvent: Event = {
            id: generateId(),
            ...input,
            reminders: input.reminders?.map(r => ({
              ...r,
              id: generateId(),
            })) || [],
            completed: false,
            tags: input.tags || [],
            priority: input.priority || 'medium',
            createdAt: now,
            updatedAt: now,
          };

          await db.events.insert(newEvent);

          set(state => {
            const newEvents = [...state.events, newEvent].sort(sortEvents);
            return { events: newEvents, isLoading: false };
          });

          // 清除快取
          get().clearCache();

          return newEvent;
        } catch (error) {
          console.error('Failed to create event:', error);
          set({ error: '建立事件失敗', isLoading: false });
          throw error;
        }
      },

      // --------------------------------------------
      // 更新事件
      // --------------------------------------------
      updateEvent: async (id: string, updates: Partial<Event>) => {
        set({ isLoading: true, error: null });
        try {
          const event = get().getEvent(id);
          if (!event) throw new Error('Event not found');

          const updatedEvent: Event = {
            ...event,
            ...updates,
            id: event.id, // 確保 ID 不被覆蓋
            createdAt: event.createdAt, // 確保建立時間不變
            updatedAt: nowISO(),
          };

          await db.events.update(updatedEvent);

          set(state => {
            const newEvents = state.events.map(e =>
              e.id === id ? updatedEvent : e
            ).sort(sortEvents);
            return { events: newEvents, isLoading: false };
          });

          get().clearCache();
        } catch (error) {
          console.error('Failed to update event:', error);
          set({ error: '更新事件失敗', isLoading: false });
          throw error;
        }
      },

      // --------------------------------------------
      // 刪除事件 (軟刪除)
      // --------------------------------------------
      deleteEvent: async (id: string) => {
        set({ isLoading: true, error: null });
        try {
          const event = get().getEvent(id);
          if (!event) throw new Error('Event not found');

          const deletedEvent: Event = {
            ...event,
            deletedAt: nowISO(),
            updatedAt: nowISO(),
          };

          await db.events.update(deletedEvent);

          set(state => ({
            events: state.events.filter(e => e.id !== id),
            isLoading: false,
          }));

          get().clearCache();
        } catch (error) {
          console.error('Failed to delete event:', error);
          set({ error: '刪除事件失敗', isLoading: false });
          throw error;
        }
      },

      // --------------------------------------------
      // 批量刪除
      // --------------------------------------------
      deleteEvents: async (ids: string[]) => {
        set({ isLoading: true, error: null });
        try {
          const now = nowISO();
          const updates = ids.map(id => {
            const event = get().getEvent(id);
            if (!event) return null;
            return { ...event, deletedAt: now, updatedAt: now };
          }).filter(Boolean) as Event[];

          await Promise.all(updates.map(e => db.events.update(e)));

          set(state => ({
            events: state.events.filter(e => !ids.includes(e.id)),
            isLoading: false,
          }));

          get().clearCache();
        } catch (error) {
          console.error('Failed to delete events:', error);
          set({ error: '批量刪除失敗', isLoading: false });
          throw error;
        }
      },

      // --------------------------------------------
      // 切換完成狀態
      // --------------------------------------------
      toggleComplete: async (id: string) => {
        const event = get().getEvent(id);
        if (!event) return;

        await get().updateEvent(id, {
          completed: !event.completed,
          completedAt: !event.completed ? nowISO() : undefined,
        });

        // 更新統計
        get().clearCache();
      },

      // --------------------------------------------
      // 展開重複事件
      // --------------------------------------------
      expandRecurringEvents: (start: Date, end: Date) => {
        const { events } = get();
        const recurringEvents = events.filter(e => e.recurrence);
        const expanded: Event[] = [];

        // 這裡應使用 rrule 庫正確解析 RRULE
        // 簡化版實現
        recurringEvents.forEach(event => {
          if (!event.recurrence) return;

          // 生成範圍內的實例
          // 實際實現需要使用 rrule 庫
        });

        return expanded;
      },

      // --------------------------------------------
      // 建立重複事件例外
      // --------------------------------------------
      createRecurrenceException: async (originalId: string, date: Date) => {
        const original = get().getEvent(originalId);
        if (!original || !original.recurrence) {
          throw new Error('Original recurring event not found');
        }

        // 建立例外事件 (標記為原始事件的例外)
        return get().createEvent({
          ...original,
          title: original.title,
          startTime: `${date.toISOString().split('T')[0]}T${original.startTime.split('T')[1]}`,
          endTime: `${date.toISOString().split('T')[0]}T${original.endTime.split('T')[1]}`,
          originalEventId: originalId,
          recurrence: undefined, // 例外事件不重複
        });
      },

      // --------------------------------------------
      // 高級查詢
      // --------------------------------------------
      queryEvents: (options: QueryOptions) => {
        let { events } = get();

        // 過濾已刪除
        events = events.filter(e => !e.deletedAt);

        if (options.startDate) {
          events = events.filter(e => e.startTime >= options.startDate!);
        }
        if (options.endDate) {
          events = events.filter(e => e.startTime <= options.endDate!);
        }
        if (options.path) {
          events = events.filter(e => e.path === options.path);
        }
        if (options.completed !== undefined) {
          events = events.filter(e => e.completed === options.completed);
        }
        if (options.priority) {
          events = events.filter(e => e.priority === options.priority);
        }
        if (options.tags && options.tags.length > 0) {
          events = events.filter(e =>
            options.tags!.some(tag => e.tags.includes(tag))
          );
        }
        if (options.characterId) {
          events = events.filter(e => e.characterId === options.characterId);
        }

        // 排序
        const orderBy = options.orderBy || 'startTime';
        const direction = options.orderDirection || 'asc';
        events.sort((a, b) => {
          let aVal: any = a[orderBy];
          let bVal: any = b[orderBy];
          if (orderBy === 'startTime' || orderBy === 'createdAt' || orderBy === 'updatedAt') {
            aVal = new Date(aVal).getTime();
            bVal = new Date(bVal).getTime();
          }
          if (direction === 'asc') {
            return aVal > bVal ? 1 : -1;
          }
          return aVal < bVal ? 1 : -1;
        });

        // 分頁
        if (options.offset) {
          events = events.slice(options.offset);
        }
        if (options.limit) {
          events = events.slice(0, options.limit);
        }

        return events;
      },

      // --------------------------------------------
      // 依命途過濾
      // --------------------------------------------
      getEventsByPath: (path: PathType) => {
        return get().events.filter(e => e.path === path && !e.deletedAt);
      },

      // --------------------------------------------
      // 依優先級過濾
      // --------------------------------------------
      getEventsByPriority: (priority: PriorityLevel) => {
        return get().events.filter(e => e.priority === priority && !e.deletedAt);
      },

      // --------------------------------------------
      // 依標籤過濾
      // --------------------------------------------
      getEventsByTags: (tags: string[]) => {
        return get().events.filter(e =>
          tags.some(tag => e.tags.includes(tag)) && !e.deletedAt
        );
      },

      // --------------------------------------------
      // 依角色過濾
      // --------------------------------------------
      getEventsByCharacter: (characterId: string) => {
        return get().events.filter(e => e.characterId === characterId && !e.deletedAt);
      },

      // --------------------------------------------
      // 搜尋事件
      // --------------------------------------------
      searchEvents: (query: string) => {
        const lowerQuery = query.toLowerCase();
        return get().events.filter(e =>
          !e.deletedAt &&
          (e.title.toLowerCase().includes(lowerQuery) ||
            e.description?.toLowerCase().includes(lowerQuery) ||
            e.tags.some(tag => tag.toLowerCase().includes(lowerQuery)))
        );
      },

      // --------------------------------------------
      // 計算統計資料
      // --------------------------------------------
      calculateStatistics: async () => {
        const { events } = get();
        const activeEvents = events.filter(e => !e.deletedAt);

        const stats: Statistics = {
          totalEvents: activeEvents.length,
          completedEvents: activeEvents.filter(e => e.completed).length,
          completionRate: 0,
          totalFocusTime: 0,
          eventsByPath: {} as Record<PathType, number>,
          focusTimeByPath: {} as Record<PathType, number>,
          eventsByPriority: { low: 0, medium: 0, high: 0, urgent: 0 },
          currentStreak: 0,
          longestStreak: 0,
          weeklyStats: [],
          monthlyStats: [],
          characterUsage: {},
          updatedAt: nowISO(),
        };

        // 完成率
        stats.completionRate = stats.totalEvents > 0
          ? stats.completedEvents / stats.totalEvents
          : 0;

        // 按命途分佈
        activeEvents.forEach(event => {
          stats.eventsByPath[event.path] = (stats.eventsByPath[event.path] || 0) + 1;
          if (event.actualDuration) {
            stats.focusTimeByPath[event.path] = (stats.focusTimeByPath[event.path] || 0) + event.actualDuration;
            stats.totalFocusTime += event.actualDuration;
          }
        });

        // 按優先級分佈
        activeEvents.forEach(event => {
          stats.eventsByPriority[event.priority]++;
        });

        // 角色使用統計
        activeEvents.forEach(event => {
          if (event.characterId) {
            stats.characterUsage[event.characterId] = (stats.characterUsage[event.characterId] || 0) + 1;
          }
        });

        // 計算連續天數 (簡化版)
        // 實際需要查詢每天是否有完成事件

        set({ statsCache: stats, statsCacheDate: Date.now() });
        return stats;
      },

      // --------------------------------------------
      // 今日統計
      // --------------------------------------------
      getTodayStats: () => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const todayEvents = get().getEventsForRange(today, tomorrow);

        return {
          total: todayEvents.length,
          completed: todayEvents.filter(e => e.completed).length,
          pending: todayEvents.filter(e => !e.completed).length,
          overdue: todayEvents.filter(e =>
            !e.completed && new Date(e.endTime) < new Date()
          ).length,
        };
      },

      // --------------------------------------------
      // 週統計
      // --------------------------------------------
      getWeekStats: (weekStart: Date) => {
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekEnd.getDate() + 7);

        const weekEvents = get().getEventsForRange(weekStart, weekEnd);

        return {
          total: weekEvents.length,
          completed: weekEvents.filter(e => e.completed).length,
          focusTime: weekEvents.reduce((sum, e) => sum + (e.actualDuration || 0), 0),
        };
      },

      // --------------------------------------------
      // UI 狀態
      // --------------------------------------------
      setSelectedDate: (date: Date) => set({ selectedDate: date }),
      setViewMode: (mode: ViewMode) => set({ viewMode: mode }),
      setLoading: (loading: boolean) => set({ isLoading: loading }),
      setError: (error: string | null) => set({ error }),

      // --------------------------------------------
      // 匯入/匯出
      // --------------------------------------------
      exportEvents: () => get().events.filter(e => !e.deletedAt),

      importEvents: async (events: Event[]) => {
        set({ isLoading: true, error: null });
        try {
          for (const event of events) {
            // 檢查是否已存在
            const existing = get().getEvent(event.id);
            if (!existing) {
              await db.events.insert(event);
            }
          }
          await get().loadEvents();
        } catch (error) {
          console.error('Failed to import events:', error);
          set({ error: '匯入失敗', isLoading: false });
          throw error;
        }
      },

      // --------------------------------------------
      // 工具方法
      // --------------------------------------------
      clearCache: () => set({
        eventsCache: new Map(),
        statsCache: null,
        statsCacheDate: 0,
      }),

      clearAllEvents: async () => {
        set({ isLoading: true, error: null });
        try {
          await db.events.clear();
          set({ events: [], isLoading: false });
          get().clearCache();
        } catch (error) {
          console.error('Failed to clear events:', error);
          set({ error: '清除失敗', isLoading: false });
          throw error;
        }
      },
    }),
    {
      name: 'event-store',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        // 只持久化 UI 狀態，不持久化事件資料 (事件存在 SQLite)
        selectedDate: state.selectedDate,
        viewMode: state.viewMode,
      }),
    }
  )
);

// ============================================
// 選擇器 Hooks
// ============================================

export const useEvents = () => useEventStore(state => state.events);
export const useSelectedDate = () => useEventStore(state => state.selectedDate);
export const useViewMode = () => useEventStore(state => state.viewMode);
export const useEventLoading = () => useEventStore(state => state.isLoading);
export const useEventError = () => useEventStore(state => state.error);

export const useEventActions = () => useEventStore(state => ({
  loadEvents: state.loadEvents,
  createEvent: state.createEvent,
  updateEvent: state.updateEvent,
  deleteEvent: state.deleteEvent,
  toggleComplete: state.toggleComplete,
  getEventsForDate: state.getEventsForDate,
  getEventsForRange: state.getEventsForRange,
  queryEvents: state.queryEvents,
  searchEvents: state.searchEvents,
  setSelectedDate: state.setSelectedDate,
  setViewMode: state.setViewMode,
}));