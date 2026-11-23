// Star Rail Planner - Type Definitions

// ============================================
// 核心枚舉類型
// ============================================

/** 七大命途 */
export type PathType =
  | 'destruction'
  | 'preservation'
  | 'hunt'
  | 'erudition'
  | 'harmony'
  | 'nihility'
  | 'abundance';

/** 命途顯示資訊 */
export interface PathInfo {
  id: PathType;
  name: string;
  nameEn: string;
  color: string;
  glowColor: string;
  icon: string;
  description: string;
}

/** 事件優先級 */
export type PriorityLevel = 'low' | 'medium' | 'high' | 'urgent';

/** 視圖模式 */
export type ViewMode = 'day' | 'week' | 'month' | 'timeline';

/** 重複頻率 */
export type RecurrenceFrequency = 'daily' | 'weekly' | 'monthly' | 'yearly' | 'custom';

/** 提醒類型 */
export type ReminderType = 'at_time' | 'before' | 'after';

/** 提醒單位 */
export type ReminderUnit = 'minutes' | 'hours' | 'days';

/** 通知頻道 */
export type NotificationChannel =
  | 'event_reminder'
  | 'event_urgent'
  | 'daily_summary'
  | 'achievement';

/** 主題模式 */
export type ThemeMode = 'auto' | 'light' | 'dark';

/** 時間格式 */
export type TimeFormat = '12h' | '24h';

/** 週起始日 */
export type WeekStartDay = 0 | 1; // 0 = Sunday, 1 = Monday

// ============================================
// 核心資料模型
// ============================================

/** 提醒規則 */
export interface ReminderRule {
  id: string;
  type: ReminderType;
  value: number;
  unit: ReminderUnit;
  enabled: boolean;
  sound?: string;
  notificationIds?: string[];
}

/** 重複規則 */
export interface RecurrenceRule {
  frequency: RecurrenceFrequency;
  interval: number;
  byWeekDay?: number[]; // 0-6, Sunday-Saturday
  byMonthDay?: number; // 1-31
  byMonth?: number[]; // 1-12
  endDate?: string; // ISO date string
  count?: number;
  rruleString?: string; // 完整的 RRULE 字串
}

/** 時間區間 */
export interface TimeRange {
  start: string; // HH:mm format
  end: string; // HH:mm format
}

/** 核心事件模型 */
export interface Event {
  id: string;
  title: string;
  description?: string;
  startTime: string; // ISO datetime string
  endTime: string; // ISO datetime string
  allDay: boolean;

  // Star Rail 主題分類
  path: PathType;
  characterId?: string;
  lightconeId?: string;

  // 通知
  reminders: ReminderRule[];
  notificationIds?: string[];

  // 重複規則
  recurrence?: RecurrenceRule;
  originalEventId?: string; // 用於標識重複事件的原始事件

  // 狀態
  completed: boolean;
  completedAt?: string;
  actualDuration?: number; // 實際花費分鐘

  // 標籤與優先級
  tags: string[];
  priority: PriorityLevel;

  // 位置 (可選)
  location?: string;
  latitude?: number;
  longitude?: number;

  // 元資料
  createdAt: string;
  updatedAt: string;
  syncedAt?: string;
  deletedAt?: string; // 軟刪除
}

/** 事件建立/更新輸入 */
export interface EventInput {
  title: string;
  description?: string;
  startTime: string;
  endTime: string;
  allDay?: boolean;
  path: PathType;
  characterId?: string;
  lightconeId?: string;
  reminders?: Omit<ReminderRule, 'id' | 'notificationIds'>[];
  recurrence?: RecurrenceRule;
  tags?: string[];
  priority?: PriorityLevel;
  location?: string;
  latitude?: number;
  longitude?: number;
}

/** 用戶偏好設定 */
export interface UserPreferences {
  // 角色主題
  selectedCharacter: string;
  selectedCharacterName?: string;

  // 外觀
  themeMode: ThemeMode;
  accentColor?: PathType; // 自定義強調色

  // 通知
  notificationSound: string;
  notificationVibration: boolean;
  defaultReminders: Omit<ReminderRule, 'id' | 'notificationIds'>[];

  // 音樂/音效
  focusMusicEnabled: boolean;
  focusMusicTrack: string;
  uiSoundsEnabled: boolean;
  uiSoundVolume: number; // 0-1

  // 日曆設定
  weekStartsOn: WeekStartDay;
  timeFormat: TimeFormat;
  showWeekNumbers: boolean;
  defaultView: ViewMode;

  // 語言
  language: 'zh-TW' | 'zh-CN' | 'en' | 'ja' | 'ko';

  // 進階
  autoBackup: boolean;
  backupFrequency: 'daily' | 'weekly' | 'monthly';
  dataRetentionDays: number;

  // 元資料
  updatedAt: string;
}

/** 角色資料 */
export interface Character {
  id: string;
  name: string;
  nameEn: string;
  path: PathType;
  rarity: 4 | 5;
  element: string;
  icon: string;
  portrait: string;
  splashArt: string;
  description: string;
  voiceLines?: Record<string, string>;
}

/** 光錐資料 */
export interface LightCone {
  id: string;
  name: string;
  nameEn: string;
  path: PathType;
  rarity: 3 | 4 | 5;
  icon: string;
  image: string;
  description: string;
  ability: string;
}

/** 遺器資料 */
export interface Relic {
  id: string;
  name: string;
  nameEn: string;
  setId: string;
  type: 'head' | 'hands' | 'body' | 'feet' | 'planar_sphere' | 'link_rope';
  rarity: 3 | 4 | 5;
  icon: string;
  image: string;
  mainStat: string;
  subStats: string[];
  description: string;
}

/** 成就系統 */
export interface Achievement {
  id: string;
  name: string;
  nameEn: string;
  description: string;
  icon: string;
  category: 'completion' | 'streak' | 'collection' | 'special';
  requirement: {
    type: 'events_completed' | 'days_streak' | 'paths_used' | 'characters_collected' | 'focus_time';
    value: number;
    path?: PathType;
  };
  reward: {
    type: 'character' | 'lightcone' | 'relic' | 'theme' | 'title';
    value: string;
  };
  unlockedAt?: string;
  progress: number; // 0-1
  hidden: boolean;
}

/** 統計資料 */
export interface Statistics {
  // 總覽
  totalEvents: number;
  completedEvents: number;
  completionRate: number;
  totalFocusTime: number; // 分鐘

  // 按命途分佈
  eventsByPath: Record<PathType, number>;
  focusTimeByPath: Record<PathType, number>;

  // 按優先級分佈
  eventsByPriority: Record<PriorityLevel, number>;

  // 連續天數
  currentStreak: number;
  longestStreak: number;

  // 週/月統計
  weeklyStats: WeeklyStat[];
  monthlyStats: MonthlyStat[];

  // 角色使用
  characterUsage: Record<string, number>;

  updatedAt: string;
}

export interface WeeklyStat {
  weekStart: string; // ISO date
  eventsCreated: number;
  eventsCompleted: number;
  focusTime: number;
  completionRate: number;
}

export interface MonthlyStat {
  month: string; // YYYY-MM
  eventsCreated: number;
  eventsCompleted: number;
  focusTime: number;
  completionRate: number;
}

/** 專注模式會話 */
export interface FocusSession {
  id: string;
  eventId?: string;
  path?: PathType;
  plannedDuration: number; // 分鐘
  actualDuration: number; // 分鐘
  mode: 'pomodoro' | 'stopwatch' | 'countdown';
  status: 'active' | 'paused' | 'completed' | 'cancelled';
  startedAt: string;
  endedAt?: string;
  breaks: FocusBreak[];
}

export interface FocusBreak {
  startAt: string;
  endAt: string;
  duration: number;
}

/** 備份資料 */
export interface BackupData {
  version: string;
  exportedAt: string;
  events: Event[];
  preferences: UserPreferences;
  achievements: Achievement[];
  statistics: Statistics;
  focusSessions: FocusSession[];
}

// ============================================
// API/服務類型
// ============================================

/** 通知請求 */
export interface NotificationRequest {
  id: string;
  title: string;
  body: string;
  data?: Record<string, any>;
  trigger?: {
    type: 'date' | 'interval';
    date?: string;
    seconds?: number;
    repeats?: boolean;
  };
  channelId?: string;
  sound?: string;
  badge?: number;
  categoryIdentifier?: string;
}

/** 通知回應 */
export interface NotificationResponse {
  notification: NotificationRequest;
  actionIdentifier: string;
  userText?: string;
}

/** 資料庫查詢選項 */
export interface QueryOptions {
  startDate?: string;
  endDate?: string;
  path?: PathType;
  completed?: boolean;
  priority?: PriorityLevel;
  tags?: string[];
  characterId?: string;
  limit?: number;
  offset?: number;
  orderBy?: 'startTime' | 'createdAt' | 'updatedAt' | 'priority';
  orderDirection?: 'asc' | 'desc';
}

// ============================================
// UI 狀態類型
// ============================================

/** 選中日期狀態 */
export interface SelectedDateState {
  date: Date;
  events: Event[];
  hasEvents: boolean;
}

/** 日曆月份資料 */
export interface CalendarMonthData {
  year: number;
  month: number; // 0-11
  weeks: CalendarWeek[];
}

export interface CalendarWeek {
  weekNumber: number;
  days: CalendarDay[];
}

export interface CalendarDay {
  date: Date;
  isCurrentMonth: boolean;
  isToday: boolean;
  isSelected: boolean;
  events: Event[];
  eventCount: number;
  hasEvent: boolean;
  pathColors: string[]; // 當天事件的命途顏色
}

/** 時間軸時段 */
export interface TimelineSlot {
  hour: number; // 0-23
  events: Event[];
  height: number; // 像素
  top: number; // 像素
}

/** 表單驗證錯誤 */
export interface ValidationErrors {
  [key: string]: string | undefined;
}

// ============================================
// 常數映射
// ============================================

/** 路徑顏色映射 */
export const PATH_COLORS: Record<PathType, string> = {
  destruction: '#FF3366',
  preservation: '#FFCC00',
  hunt: '#00CC99',
  erudition: '#9966FF',
  harmony: '#FF9933',
  nihility: '#CC33FF',
  abundance: '#00FFCC',
};

/** 路徑發光顏色映射 */
export const PATH_GLOW_COLORS: Record<PathType, string> = {
  destruction: 'rgba(255, 51, 102, 0.4)',
  preservation: 'rgba(255, 204, 0, 0.4)',
  hunt: 'rgba(0, 204, 153, 0.4)',
  erudition: 'rgba(153, 102, 255, 0.4)',
  harmony: 'rgba(255, 153, 51, 0.4)',
  nihility: 'rgba(204, 51, 255, 0.4)',
  abundance: 'rgba(0, 255, 204, 0.4)',
};

/** 路徑中文名稱 */
export const PATH_NAMES: Record<PathType, string> = {
  destruction: '毀滅',
  preservation: '存護',
  hunt: '獵識',
  erudition: '智識',
  harmony: '同諧',
  nihility: '虛無',
  abundance: '豐饒',
};

/** 路徑英文名稱 */
export const PATH_NAMES_EN: Record<PathType, string> = {
  destruction: 'Destruction',
  preservation: 'Preservation',
  hunt: 'Hunt',
  erudition: 'Erudition',
  harmony: 'Harmony',
  nihility: 'Nihility',
  abundance: 'Abundance',
};

/** 優先級顏色 */
export const PRIORITY_COLORS: Record<PriorityLevel, string> = {
  low: '#607090',
  medium: '#00D4FF',
  high: '#FFB800',
  urgent: '#FF3366',
};

/** 預設提醒規則 */
export const DEFAULT_REMINDERS: Omit<ReminderRule, 'id' | 'notificationIds'>[] = [
  { type: 'before', value: 10, unit: 'minutes', enabled: true, sound: 'default' },
  { type: 'before', value: 1, unit: 'hours', enabled: false, sound: 'default' },
  { type: 'at_time', value: 0, unit: 'minutes', enabled: true, sound: 'urgent' },
];

/** 支援語言 */
export const SUPPORTED_LANGUAGES = [
  { code: 'zh-TW', name: '繁體中文', nativeName: '繁體中文' },
  { code: 'zh-CN', name: '简体中文', nativeName: '简体中文' },
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'ja', name: '日本語', nativeName: '日本語' },
  { code: 'ko', name: '한국어', nativeName: '한국어' },
] as const;

/** 預設用戶偏好 */
export const DEFAULT_PREFERENCES: UserPreferences = {
  selectedCharacter: 'trailblazer',
  themeMode: 'dark',
  notificationSound: 'star_rail_default',
  notificationVibration: true,
  defaultReminders: DEFAULT_REMINDERS,
  focusMusicEnabled: true,
  focusMusicTrack: 'herta_space_station',
  uiSoundsEnabled: true,
  uiSoundVolume: 0.5,
  weekStartsOn: 1, // Monday
  timeFormat: '24h',
  showWeekNumbers: true,
  defaultView: 'day',
  language: 'zh-TW',
  autoBackup: true,
  backupFrequency: 'weekly',
  dataRetentionDays: 365,
  updatedAt: new Date().toISOString(),
};