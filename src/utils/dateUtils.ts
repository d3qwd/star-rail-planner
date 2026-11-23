// Star Rail Planner - Date Utilities
// 日期時間處理工具函數

import { format, parseISO, startOfDay, endOfDay, startOfWeek, endOfWeek, startOfMonth, endOfMonth, addDays, addWeeks, addMonths, addYears, differenceInDays, differenceInMinutes, isSameDay, isBefore, isAfter, isWithinInterval, getDay, getWeek, getYear, getMonth, setHours, setMinutes, parse } from 'date-fns';
import { zhTW, enUS, ja, ko } from 'date-fns/locale';
import type { TimeFormat, WeekStartDay } from '@/types';
import { SUPPORTED_LANGUAGES, APP_CONFIG } from '@/constants';

// ============================================
// 語言環境映射
// ============================================

const LOCALE_MAP = {
  'zh-TW': zhTW,
  'zh-CN': zhTW,
  'en': enUS,
  'ja': ja,
  'ko': ko,
} as const;

export const getLocale = (lang: string) => LOCALE_MAP[lang as keyof typeof LOCALE_MAP] || zhTW;

// ============================================
// 日期格式化
// ============================================

export const formatDate = (date: Date | string, lang: string = 'zh-TW', pattern?: string): string => {
  const d = typeof date === 'string' ? parseISO(date) : date;
  const locale = getLocale(lang);
  return format(d, pattern || APP_CONFIG.dateFormats.display, { locale });
};

export const formatDateShort = (date: Date | string, lang: string = 'zh-TW'): string => {
  const d = typeof date === 'string' ? parseISO(date) : date;
  const locale = getLocale(lang);
  return format(d, APP_CONFIG.dateFormats.displayShort, { locale });
};

export const formatTime = (date: Date | string, timeFormat: TimeFormat = '24h', lang: string = 'zh-TW'): string => {
  const d = typeof date === 'string' ? parseISO(date) : date;
  const locale = getLocale(lang);
  const pattern = timeFormat === '12h' ? APP_CONFIG.dateFormats.time12h : APP_CONFIG.dateFormats.time;
  return format(d, pattern, { locale });
};

export const formatDateTime = (date: Date | string, timeFormat: TimeFormat = '24h', lang: string = 'zh-TW'): string => {
  const d = typeof date === 'string' ? parseISO(date) : date;
  const locale = getLocale(lang);
  const timePattern = timeFormat === '12h' ? APP_CONFIG.dateFormats.time12h : APP_CONFIG.dateFormats.time;
  return format(d, `yyyy年MM月dd日 ${timePattern}`, { locale });
};

export const formatRelativeTime = (date: Date | string, lang: string = 'zh-TW'): string => {
  const d = typeof date === 'string' ? parseISO(date) : date;
  const now = new Date();
  const diffMinutes = differenceInMinutes(d, now);
  const locale = getLocale(lang);

  if (Math.abs(diffMinutes) < 1) return locale.code === 'zh-TW' ? '剛剛' : 'just now';
  if (Math.abs(diffMinutes) < 60) {
    const mins = Math.abs(diffMinutes);
    return diffMinutes > 0
      ? `${mins} 分鐘後`
      : `${mins} 分鐘前`;
  }
  if (Math.abs(diffMinutes) < 1440) {
    const hours = Math.floor(Math.abs(diffMinutes) / 60);
    return diffMinutes > 0
      ? `${hours} 小時後`
      : `${hours} 小時前`;
  }
  const days = differenceInDays(d, now);
  if (Math.abs(days) < 7) {
    return diffMinutes > 0
      ? `${days} 天后`
      : `${Math.abs(days)} 天前`;
  }
  return formatDate(d, lang);
};

// ============================================
// 日期邊界
// ============================================

export const getStartOfDay = (date: Date = new Date()): Date => startOfDay(date);
export const getEndOfDay = (date: Date = new Date()): Date => endOfDay(date);
export const getStartOfWeek = (date: Date = new Date(), weekStartsOn: WeekStartDay = 1): Date => startOfWeek(date, { weekStartsOn });
export const getEndOfWeek = (date: Date = new Date(), weekStartsOn: WeekStartDay = 1): Date => endOfWeek(date, { weekStartsOn });
export const getStartOfMonth = (date: Date = new Date()): Date => startOfMonth(date);
export const getEndOfMonth = (date: Date = new Date()): Date => endOfMonth(date);

// ============================================
// 日期運算
// ============================================

export const addDaysToDate = (date: Date, days: number): Date => addDays(date, days);
export const addWeeksToDate = (date: Date, weeks: number): Date => addWeeks(date, weeks);
export const addMonthsToDate = (date: Date, months: number): Date => addMonths(date, months);
export const addYearsToDate = (date: Date, years: number): Date => addYears(date, years);

export const getDaysDiff = (dateA: Date, dateB: Date): number => differenceInDays(dateA, dateB);
export const getMinutesDiff = (dateA: Date, dateB: Date): number => differenceInMinutes(dateA, dateB);

// ============================================
// 日期比較
// ============================================

export const isSameDayDate = (dateA: Date, dateB: Date): boolean => isSameDay(dateA, dateB);
export const isDateBefore = (dateA: Date, dateB: Date): boolean => isBefore(dateA, dateB);
export const isDateAfter = (dateA: Date, dateB: Date): boolean => isAfter(dateA, dateB);
export const isDateInRange = (date: Date, start: Date, end: Date): boolean => isWithinInterval(date, { start, end });

// ============================================
// 週/月 相關
// ============================================

export const getWeekNumber = (date: Date, weekStartsOn: WeekStartDay = 1): number => {
  return getWeek(date, { weekStartsOn });
};

export const getYearNumber = (date: Date): number => getYear(date);
export const getMonthNumber = (date: Date): number => getMonth(date); // 0-11

export const getDaysInMonth = (year: number, month: number): number => {
  return new Date(year, month + 1, 0).getDate();
};

export const getFirstDayOfMonth = (year: number, month: number): number => {
  return new Date(year, month, 1).getDay(); // 0-6
};

export const getWeeksInMonth = (year: number, month: number, weekStartsOn: WeekStartDay = 1): number => {
  const firstDay = getFirstDayOfMonth(year, month);
  const daysInMonth = getDaysInMonth(year, month);
  const offset = (firstDay - weekStartsOn + 7) % 7;
  return Math.ceil((daysInMonth + offset) / 7);
};

// ============================================
// 生成日曆網格
// ============================================

export interface CalendarDay {
  date: Date;
  day: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  isSelected: boolean;
  isWeekend: boolean;
  weekNumber?: number;
}

export interface CalendarMonth {
  year: number;
  month: number; // 0-11
  weeks: CalendarDay[][];
}

export const generateCalendarMonth = (
  year: number,
  month: number, // 0-11
  selectedDate?: Date,
  weekStartsOn: WeekStartDay = 1,
  showWeekNumbers: boolean = false
): CalendarMonth => {
  const today = new Date();
  const firstDayOfMonth = new Date(year, month, 1);
  const lastDayOfMonth = new Date(year, month + 1, 0);
  const daysInMonth = lastDayOfMonth.getDate();

  // 計算第一天是星期幾 (0-6, 0=Sunday)
  let firstDayWeekday = firstDayOfMonth.getDay();
  // 調整為 weekStartsOn 為起始
  firstDayWeekday = (firstDayWeekday - weekStartsOn + 7) % 7;

  const weeks: CalendarDay[][] = [];
  let currentWeek: CalendarDay[] = [];

  // 上個月的尾巴
  const prevMonthLastDay = new Date(year, month, 0).getDate();
  for (let i = firstDayWeekday - 1; i >= 0; i--) {
    const day = prevMonthLastDay - i;
    const date = new Date(year, month - 1, day);
    currentWeek.push({
      date,
      day,
      isCurrentMonth: false,
      isToday: isSameDay(date, today),
      isSelected: selectedDate ? isSameDay(date, selectedDate) : false,
      isWeekend: date.getDay() === 0 || date.getDay() === 6,
    });
  }

  // 當月日期
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day);
    currentWeek.push({
      date,
      day,
      isCurrentMonth: true,
      isToday: isSameDay(date, today),
      isSelected: selectedDate ? isSameDay(date, selectedDate) : false,
      isWeekend: date.getDay() === 0 || date.getDay() === 6,
    });

    if (currentWeek.length === 7) {
      if (showWeekNumbers) {
        (currentWeek as any).weekNumber = getWeekNumber(currentWeek[0].date, weekStartsOn);
      }
      weeks.push(currentWeek);
      currentWeek = [];
    }
  }

  // 下個月的開頭
  let nextMonthDay = 1;
  while (currentWeek.length < 7) {
    const date = new Date(year, month + 1, nextMonthDay);
    currentWeek.push({
      date,
      day: nextMonthDay,
      isCurrentMonth: false,
      isToday: isSameDay(date, today),
      isSelected: selectedDate ? isSameDay(date, selectedDate) : false,
      isWeekend: date.getDay() === 0 || date.getDay() === 6,
    });
    nextMonthDay++;
  }
  if (showWeekNumbers) {
    (currentWeek as any).weekNumber = getWeekNumber(currentWeek[0].date, weekStartsOn);
  }
  weeks.push(currentWeek);

  return { year, month, weeks };
};

// ============================================
// 時間解析
// ============================================

export const parseTimeString = (timeStr: string, timeFormat: TimeFormat = '24h'): { hours: number; minutes: number } | null => {
  if (timeFormat === '24h') {
    const match = timeStr.match(/^(\d{1,2}):(\d{2})$/);
    if (match) {
      const hours = parseInt(match[1], 10);
      const minutes = parseInt(match[2], 10);
      if (hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59) {
        return { hours, minutes };
      }
    }
  } else {
    const match = timeStr.match(/^(\d{1,2}):(\d{2})\s*(AM|PM|am|pm)$/i);
    if (match) {
      let hours = parseInt(match[1], 10);
      const minutes = parseInt(match[2], 10);
      const period = match[3].toUpperCase();
      if (hours >= 1 && hours <= 12 && minutes >= 0 && minutes <= 59) {
        if (period === 'PM' && hours !== 12) hours += 12;
        if (period === 'AM' && hours === 12) hours = 0;
        return { hours, minutes };
      }
    }
  }
  return null;
};

export const formatTimeFromNumbers = (hours: number, minutes: number, timeFormat: TimeFormat = '24h'): string => {
  if (timeFormat === '24h') {
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  }
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 || 12;
  return `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`;
};

export const createDateWithTime = (date: Date, hours: number, minutes: number): Date => {
  const newDate = new Date(date);
  newDate.setHours(hours, minutes, 0, 0);
  return newDate;
};

// ============================================
// ISO 字串轉換
// ============================================

export const toISOString = (date: Date): string => date.toISOString();
export const fromISOString = (isoStr: string): Date => parseISO(isoStr);

export const toDateOnlyString = (date: Date): string => format(date, 'yyyy-MM-dd');
export const toTimeOnlyString = (date: Date, timeFormat: TimeFormat = '24h'): string => formatTime(date, timeFormat);

// ============================================
// 重複規則日期生成 (配合 rrule 使用)
// ============================================

export const generateRecurrenceDates = (
  startDate: Date,
  rule: {
    frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
    interval: number;
    byWeekDay?: number[];
    byMonthDay?: number;
    count?: number;
    until?: Date;
  }
): Date[] => {
  const dates: Date[] = [];
  let current = new Date(startDate);
  let count = 0;
  const maxCount = rule.count || 100; // 預設最多 100 次
  const until = rule.until || addYears(startDate, 10); // 預設 10 年

  while (current <= until && count < maxCount) {
    dates.push(new Date(current));

    switch (rule.frequency) {
      case 'daily':
        current = addDays(current, rule.interval);
        break;
      case 'weekly':
        if (rule.byWeekDay && rule.byWeekDay.length > 0) {
          // 找到下一個符合的週幾
          let found = false;
          for (let i = 1; i <= 7; i++) {
            const next = addDays(current, i);
            if (rule.byWeekDay.includes(next.getDay())) {
              current = next;
              found = true;
              break;
            }
          }
          if (!found) current = addDays(current, 7);
        } else {
          current = addWeeks(current, rule.interval);
        }
        break;
      case 'monthly':
        if (rule.byMonthDay) {
          current = new Date(current.getFullYear(), current.getMonth() + rule.interval, rule.byMonthDay);
        } else {
          current = addMonths(current, rule.interval);
        }
        break;
      case 'yearly':
        current = addYears(current, rule.interval);
        break;
    }
    count++;
  }

  return dates;
};

// ============================================
// 導出常用格式化函數
// ============================================

export const DATE_FORMATS = {
  DISPLAY: APP_CONFIG.dateFormats.display,
  DISPLAY_SHORT: APP_CONFIG.dateFormats.displayShort,
  TIME_24H: APP_CONFIG.dateFormats.time,
  TIME_12H: APP_CONFIG.dateFormats.time12h,
  ISO: APP_CONFIG.dateFormats.iso,
  DATE_ONLY: APP_CONFIG.dateFormats.dateOnly,
  WEEK_DAY: APP_CONFIG.dateFormats.weekDay,
  WEEK_DAY_SHORT: APP_CONFIG.dateFormats.weekDayShort,
  MONTH_YEAR: APP_CONFIG.dateFormats.monthYear,
} as const;