// Star Rail Planner - Constants

import type { Character, LightCone, PathType, Achievement } from '@/types';

// ============================================
// 角色資料 (預設內建角色，實際從 GitHub 素材載入)
// ============================================

export const CHARACTERS: Character[] = [
  // 開拓者 (主角)
  {
    id: 'trailblazer_destruction',
    name: '開拓者·毀滅',
    nameEn: 'Trailblazer (Destruction)',
    path: 'destruction',
    rarity: 5,
    element: 'Physical',
    icon: 'trailblazer_destruction_icon',
    portrait: 'trailblazer_destruction_portrait',
    splashArt: 'trailblazer_destruction_splash',
    description: '乘坐星穹列車穿梭世界的開拓者，選擇了毀滅命途。',
  },
  {
    id: 'trailblazer_preservation',
    name: '開拓者·存護',
    nameEn: 'Trailblazer (Preservation)',
    path: 'preservation',
    rarity: 5,
    element: 'Fire',
    icon: 'trailblazer_preservation_icon',
    portrait: 'trailblazer_preservation_portrait',
    splashArt: 'trailblazer_preservation_splash',
    description: '為了守護同伴而選擇存護命途的開拓者。',
  },
  // 星神/令使
  {
    id: 'herta',
    name: '赫爾塔',
    nameEn: 'Herta',
    path: 'erudition',
    rarity: 5,
    element: 'Ice',
    icon: 'herta_icon',
    portrait: 'herta_portrait',
    splashArt: 'herta_splash',
    description: '空間站「赫爾塔」的館長，智識星神的令使。',
  },
  {
    id: 'kafka',
    name: '卡芙卡',
    nameEn: 'Kafka',
    path: 'nihility',
    rarity: 5,
    element: 'Lightning',
    icon: 'kafka_icon',
    portrait: 'kafka_portrait',
    splashArt: 'kafka_splash',
    description: '星核獵手成員，虛無星神的順從者。',
  },
  {
    id: 'silver_wolf',
    name: '銀狼',
    nameEn: 'Silver Wolf',
    path: 'nihility',
    rarity: 5,
    element: 'Quantum',
    icon: 'silver_wolf_icon',
    portrait: 'silver_wolf_portrait',
    splashArt: 'silver_wolf_splash',
    description: '星核獵手的駭客，能將現實視為代碼進行修改。',
  },
  {
    id: 'blade',
    name: '刃',
    nameEn: 'Blade',
    path: 'destruction',
    rarity: 5,
    element: 'Wind',
    icon: 'blade_icon',
    portrait: 'blade_portrait',
    splashArt: 'blade_splash',
    description: '星核獵手的守護者，背負著不死的詛咒。',
  },
  {
    id: 'jingliu',
    name: '鏡流',
    nameEn: 'Jingliu',
    path: 'destruction',
    rarity: 5,
    element: 'Ice',
    icon: 'jingliu_icon',
    portrait: 'jingliu_portrait',
    splashArt: 'jingliu_splash',
    description: '雲璃的師父，曾因魔閱身而墮落的劍聖。',
  },
  {
    id: 'topaz',
    name: '托帕',
    nameEn: 'Topaz',
    path: 'hunt',
    rarity: 5,
    element: 'Fire',
    icon: 'topaz_icon',
    portrait: 'topaz_portrait',
    splashArt: 'topaz_splash',
    description: '星際和平公司戰略投資部的高級經理。',
  },
  {
    id: 'robin',
    name: '藍璃',
    nameEn: 'Robin',
    path: 'harmony',
    rarity: 5,
    element: 'Physical',
    icon: 'robin_icon',
    portrait: 'robin_portrait',
    splashArt: 'robin_splash',
    description: '彭納康尼的傳奇歌姬，同諧星神的令使。',
  },
  {
    id: 'boothill',
    name: '波提歐',
    nameEn: 'Boothill',
    path: 'hunt',
    rarity: 5,
    element: 'Physical',
    icon: 'boothill_icon',
    portrait: 'boothill_portrait',
    splashArt: 'boothill_splash',
    description: '銀河遊俠，獵識星神的新令使。',
  },
  // 常用角色
  {
    id: 'dan_heng',
    name: '丹恆',
    nameEn: 'Dan Heng',
    path: 'hunt',
    rarity: 4,
    element: 'Wind',
    icon: 'dan_heng_icon',
    portrait: 'dan_heng_portrait',
    splashArt: 'dan_heng_splash',
    description: '星穹列車的車長助理，隱藏著真實身份。',
  },
  {
    id: 'march_7th',
    name: '三月七',
    nameEn: 'March 7th',
    path: 'preservation',
    rarity: 4,
    element: 'Ice',
    icon: 'march_7th_icon',
    portrait: 'march_7th_portrait',
    splashArt: 'march_7th_splash',
    description: '星穹列車的乘客，用相機記錄旅途點滴。',
  },
  {
    id: 'himeko',
    name: '姬子',
    nameEn: 'Himeko',
    path: 'erudition',
    rarity: 5,
    element: 'Fire',
    icon: 'himeko_icon',
    portrait: 'himeko_portrait',
    splashArt: 'himeko_splash',
    description: '星穹列車的領航員，熱愛探索未知。',
  },
  {
    id: 'welt',
    name: '威爾特',
    nameEn: 'Welt',
    path: 'nihility',
    rarity: 5,
    element: 'Quantum',
    icon: 'welt_icon',
    portrait: 'welt_portrait',
    splashArt: 'welt_splash',
    description: '前任理律者，如今是星穹列車的智囊。',
  },
];

// ============================================
// 光錐資料 (部分範例，完整資料從 YAML 載入)
// ============================================

export const LIGHT_CONES: LightCone[] = [
  // 毀滅
  { id: 'lc_destruction_1', name: '在夜色中', nameEn: 'In the Night', path: 'destruction', rarity: 5, icon: 'lc_destruction_1', image: 'lc_destruction_1_img', description: '提高傷害，擊敗敵人後回復生命值。', ability: '裝備者的攻擊力提高 24%。擊敗敵人時，回復裝備者 8% 最大生命值。' },
  { id: 'lc_destruction_2', name: '於眠夢之中', nameEn: 'In the Dream', path: 'destruction', rarity: 4, icon: 'lc_destruction_2', image: 'lc_destruction_2_img', description: '普通攻擊命中時有機率提高傷害。', ability: '普通攻擊命中時，有 50% 基礎機率使目標受到的傷害提高 12%，持續 1 回合。' },
  // 存護
  { id: 'lc_preservation_1', name: '這就是我', nameEn: 'This Is Me', path: 'preservation', rarity: 5, icon: 'lc_preservation_1', image: 'lc_preservation_1_img', description: '獲得護盾後提高全隊傷害。', ability: '裝備者獲得護盾時，全隊所有角色的傷害提高 24%，持續 2 回合。' },
  // 獵識
  { id: 'lc_hunt_1', name: '唯獨戰意', nameEn: 'Only Battle Intent', path: 'hunt', rarity: 5, icon: 'lc_hunt_1', image: 'lc_hunt_1_img', description: '提高暴擊率與暴擊傷害。', ability: '裝備者的暴擊率提高 18%，暴擊傷害提高 36%。' },
  // 智識
  { id: 'lc_erudition_1', name: '悼念已逝之物', nameEn: 'Mourning the Dead', path: 'erudition', rarity: 5, icon: 'lc_erudition_1', image: 'lc_erudition_1_img', description: '提高屬性傷害，戰技命中多目標時額外提升。', ability: '裝備者的屬性傷害提高 20%。' },
  // 同諧
  { id: 'lc_harmony_1', name: '舞舞舞', nameEn: 'Dance Dance Dance', path: 'harmony', rarity: 5, icon: 'lc_harmony_1', image: 'lc_harmony_1_img', description: '提高行動順序與傷害。', ability: '進入戰鬥後，隨機為一名隊友提高 30% 行動順序。' },
  // 虛無
  { id: 'lc_nihility_1', name: '世界輕歌', nameEn: 'World Light Song', path: 'nihility', rarity: 5, icon: 'lc_nihility_1', image: 'lc_nihility_1_img', description: '提高擊破特攻，施加負面效果時額外提升。', ability: '裝備者的擊破特攻提高 24%。' },
  // 豐饒
  { id: 'lc_abundance_1', name: '時節不居', nameEn: 'Time Waits for None', path: 'abundance', rarity: 5, icon: 'lc_abundance_1', image: 'lc_abundance_1_img', description: '提高治療量，治療時為全隊提供護盾。', ability: '裝備者的治療量提高 24%。' },
];

// ============================================
// 成就系統
// ============================================

export const ACHIEVEMENTS: Achievement[] = [
  // 完成類
  {
    id: 'first_event',
    name: '初次開拓',
    nameEn: 'First Steps',
    description: '建立第一個事件',
    icon: 'achievement_first_event',
    category: 'completion',
    requirement: { type: 'events_completed', value: 1 },
    reward: { type: 'title', value: '新手開拓者' },
    progress: 0,
    hidden: false,
  },
  {
    id: 'events_10',
    name: '開拓之路',
    nameEn: 'Trailblazing Path',
    description: '完成 10 個事件',
    icon: 'achievement_events_10',
    category: 'completion',
    requirement: { type: 'events_completed', value: 10 },
    reward: { type: 'character', value: 'trailblazer_destruction' },
    progress: 0,
    hidden: false,
  },
  {
    id: 'events_50',
    name: '星際旅人',
    nameEn: 'Star Traveler',
    description: '完成 50 個事件',
    icon: 'achievement_events_50',
    category: 'completion',
    requirement: { type: 'events_completed', value: 50 },
    reward: { type: 'lightcone', value: 'lc_destruction_1' },
    progress: 0,
    hidden: false,
  },
  {
    id: 'events_100',
    name: '銀河傳說',
    nameEn: 'Galaxy Legend',
    description: '完成 100 個事件',
    icon: 'achievement_events_100',
    category: 'completion',
    requirement: { type: 'events_completed', value: 100 },
    reward: { type: 'theme', value: 'stellaron_hunter' },
    progress: 0,
    hidden: false,
  },

  // 連續天數
  {
    id: 'streak_3',
    name: '三日行者',
    nameEn: 'Three-Day Walker',
    description: '連續 3 天完成事件',
    icon: 'achievement_streak_3',
    category: 'streak',
    requirement: { type: 'days_streak', value: 3 },
    reward: { type: 'title', value: '堅持者' },
    progress: 0,
    hidden: false,
  },
  {
    id: 'streak_7',
    name: '週行者',
    nameEn: 'Week Walker',
    description: '連續 7 天完成事件',
    icon: 'achievement_streak_7',
    category: 'streak',
    requirement: { type: 'days_streak', value: 7 },
    reward: { type: 'character', value: 'march_7th' },
    progress: 0,
    hidden: false,
  },
  {
    id: 'streak_30',
    name: '月行者',
    nameEn: 'Month Walker',
    description: '連續 30 天完成事件',
    icon: 'achievement_streak_30',
    category: 'streak',
    requirement: { type: 'days_streak', value: 30 },
    reward: { type: 'lightcone', value: 'lc_preservation_1' },
    progress: 0,
    hidden: false,
  },

  // 命途使用
  {
    id: 'all_paths',
    name: '眾途之主',
    nameEn: 'Master of All Paths',
    description: '使用所有 7 種命途建立事件',
    icon: 'achievement_all_paths',
    category: 'collection',
    requirement: { type: 'paths_used', value: 7 },
    reward: { type: 'title', value: '命途行者' },
    progress: 0,
    hidden: false,
  },

  // 專注時間
  {
    id: 'focus_60',
    name: '專注新手',
    nameEn: 'Focus Novice',
    description: '累計專注 60 分鐘',
    icon: 'achievement_focus_60',
    category: 'special',
    requirement: { type: 'focus_time', value: 60 },
    reward: { type: 'relic', value: 'relic_101' },
    progress: 0,
    hidden: false,
  },
  {
    id: 'focus_600',
    name: '專注大師',
    nameEn: 'Focus Master',
    description: '累計專注 600 分鐘 (10 小時)',
    icon: 'achievement_focus_600',
    category: 'special',
    requirement: { type: 'focus_time', value: 600 },
    reward: { type: 'theme', value: 'herta_space_station' },
    progress: 0,
    hidden: false,
  },

  // 隱藏成就
  {
    id: 'late_night',
    name: '深夜開拓',
    nameEn: 'Late Night Trailblazing',
    description: '在凌晨 2-5 點完成事件',
    icon: 'achievement_late_night',
    category: 'special',
    requirement: { type: 'events_completed', value: 1 }, // 特殊邏輯判斷
    reward: { type: 'title', value: '夜貓子' },
    progress: 0,
    hidden: true,
  },
  {
    id: 'perfect_week',
    name: '完美一週',
    nameEn: 'Perfect Week',
    description: '一週內每天都完成至少 1 個事件',
    icon: 'achievement_perfect_week',
    category: 'streak',
    requirement: { type: 'days_streak', value: 7 }, // 特殊邏輯
    reward: { type: 'character', value: 'herta' },
    progress: 0,
    hidden: true,
  },
];

// ============================================
// 音效/音樂配置
// ============================================

export const SOUNDS = {
  // UI 音效
  ui: {
    buttonTap: 'ui_button_tap',
    buttonLongPress: 'ui_button_long_press',
    switchTab: 'ui_switch_tab',
    toggleOn: 'ui_toggle_on',
    toggleOff: 'ui_toggle_off',
    success: 'ui_success',
    error: 'ui_error',
    notification: 'ui_notification',
    swipe: 'ui_swipe',
    modalOpen: 'ui_modal_open',
    modalClose: 'ui_modal_close',
  },
  // 通知音效
  notification: {
    default: 'notification_default',
    gentle: 'notification_gentle',
    urgent: 'notification_urgent',
    achievement: 'notification_achievement',
    reminder: 'notification_reminder',
  },
  // 背景音樂
  music: {
    hertaSpaceStation: 'bgm_herta_space_station',
    jariloVI: 'bgm_jarilo_vi',
    xianzhouLuofu: 'bgm_xianzhou_luofu',
    penacony: 'bgm_penacony',
    amphoreus: 'bgm_amphoreus',
    battleTheme: 'bgm_battle_theme',
    calmTheme: 'bgm_calm_theme',
    focusTheme: 'bgm_focus_theme',
  },
} as const;

// ============================================
// 應用配置常數
// ============================================

export const APP_CONFIG = {
  name: '星穹鐵道規劃師',
  version: '1.0.0',
  bundleId: 'com.starrail.planner',
  schema: 'starrailplanner',

  // 資料庫
  db: {
    name: 'star-rail-planner.db',
    version: 1,
  },

  // 通知
  notifications: {
    channels: [
      {
        id: 'event_reminder',
        name: '事件提醒',
        importance: 'high',
        sound: 'notification_default',
        vibration: true,
        lightColor: '#00D4FF',
      },
      {
        id: 'event_urgent',
        name: '緊急事件',
        importance: 'max',
        sound: 'notification_urgent',
        vibration: true,
        lightColor: '#FF3366',
      },
      {
        id: 'daily_summary',
        name: '每日摘要',
        importance: 'default',
        sound: '',
        vibration: false,
        lightColor: '#FFD700',
      },
      {
        id: 'achievement',
        name: '成就解鎖',
        importance: 'default',
        sound: 'notification_achievement',
        vibration: true,
        lightColor: '#9966FF',
      },
    ],
    maxScheduled: 64, // Android 限制
  },

  // 分頁/列表
  pagination: {
    defaultLimit: 20,
    maxLimit: 100,
  },

  // 動畫
  animations: {
    duration: {
      fast: 150,
      normal: 300,
      slow: 500,
    },
    easing: {
      easeOut: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
      easeIn: 'cubic-bezier(0.55, 0.055, 0.675, 0.19)',
      easeInOut: 'cubic-bezier(0.645, 0.045, 0.355, 1)',
      spring: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
    },
  },

  // 日期格式
  dateFormats: {
    display: 'yyyy年MM月dd日',
    displayShort: 'MM/dd',
    time: 'HH:mm',
    time12h: 'hh:mm a',
    iso: "yyyy-MM-dd'T'HH:mm:ss.SSSxxx",
    dateOnly: 'yyyy-MM-dd',
    weekDay: 'EEEE',
    weekDayShort: 'EEE',
    monthYear: 'yyyy年MM月',
  },

  // 本地化
  locales: {
    default: 'zh-TW',
    supported: ['zh-TW', 'zh-CN', 'en', 'ja', 'ko'],
  },

  // 備份
  backup: {
    maxFiles: 10,
    autoBackupInterval: 7 * 24 * 60 * 60 * 1000, // 7 天
  },
} as const;

// ============================================
// 路徑顏色工具函數
// ============================================

export const getPathColor = (path: PathType): string => {
  const colors: Record<PathType, string> = {
    destruction: '#FF3366',
    preservation: '#FFCC00',
    hunt: '#00CC99',
    erudition: '#9966FF',
    harmony: '#FF9933',
    nihility: '#CC33FF',
    abundance: '#00FFCC',
  };
  return colors[path] || '#00D4FF';
};

export const getPathGlowColor = (path: PathType): string => {
  const colors: Record<PathType, string> = {
    destruction: 'rgba(255, 51, 102, 0.4)',
    preservation: 'rgba(255, 204, 0, 0.4)',
    hunt: 'rgba(0, 204, 153, 0.4)',
    erudition: 'rgba(153, 102, 255, 0.4)',
    harmony: 'rgba(255, 153, 51, 0.4)',
    nihility: 'rgba(204, 51, 255, 0.4)',
    abundance: 'rgba(0, 255, 204, 0.4)',
  };
  return colors[path] || 'rgba(0, 212, 255, 0.4)';
};

export const getPathName = (path: PathType, lang: 'zh' | 'en' = 'zh'): string => {
  const names: Record<PathType, { zh: string; en: string }> = {
    destruction: { zh: '毀滅', en: 'Destruction' },
    preservation: { zh: '存護', en: 'Preservation' },
    hunt: { zh: '獵識', en: 'Hunt' },
    erudition: { zh: '智識', en: 'Erudition' },
    harmony: { zh: '同諧', en: 'Harmony' },
    nihility: { zh: '虛無', en: 'Nihility' },
    abundance: { zh: '豐饒', en: 'Abundance' },
  };
  return names[path]?.[lang] || path;
};

export const getPriorityColor = (priority: 'low' | 'medium' | 'high' | 'urgent'): string => {
  const colors = {
    low: '#607090',
    medium: '#00D4FF',
    high: '#FFB800',
    urgent: '#FF3366',
  };
  return colors[priority];
};

// ============================================
// 正則表達式
// ============================================

export const REGEX = {
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  url: /^https?:\/\/.+/,
  time24: /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/,
  time12: /^(0?[1-9]|1[0-2]):[0-5][0-9]\s?(AM|PM|am|pm)$/,
  dateISO: /^\d{4}-\d{2}-\d{2}$/,
  datetimeISO: /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/,
  hexColor: /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/,
  uuid: /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
} as const;

// ============================================
// 預設值
// ============================================

export const DEFAULTS = {
  event: {
    duration: 60, // 分鐘
    reminders: [
      { type: 'before', value: 10, unit: 'minutes', enabled: true },
      { type: 'at_time', value: 0, unit: 'minutes', enabled: true },
    ],
    priority: 'medium' as const,
    path: 'erudition' as PathType,
  },
  focus: {
    pomodoroWork: 25,
    pomodoroBreak: 5,
    pomodoroLongBreak: 15,
    sessionsBeforeLongBreak: 4,
  },
  calendar: {
    firstDayOfWeek: 1, // Monday
    showWeekNumbers: true,
    timeSlotDuration: 30, // 分鐘
  },
} as const;