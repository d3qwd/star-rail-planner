// Star Rail Planner - Validation Utilities
// 表單驗證工具函數

import { REGEX } from '@/constants';
import type { ValidationErrors, EventInput, RecurrenceRule, ReminderRule } from '@/types';

// ============================================
// 基礎驗證函數
// ============================================

export const isRequired = (value: any, fieldName: string): string | undefined => {
  if (value === undefined || value === null || value === '') {
    return `${fieldName} 為必填欄位`;
  }
  if (typeof value === 'string' && value.trim() === '') {
    return `${fieldName} 不能為空白`;
  }
  if (Array.isArray(value) && value.length === 0) {
    return `${fieldName} 至少需要一個選項`;
  }
  return undefined;
};

export const isEmail = (value: string): string | undefined => {
  if (!value) return undefined;
  if (!REGEX.email.test(value)) {
    return '請輸入有效的電子郵件格式';
  }
  return undefined;
};

export const isUrl = (value: string): string | undefined => {
  if (!value) return undefined;
  if (!REGEX.url.test(value)) {
    return '請輸入有效的網址 (需以 http:// 或 https:// 開頭)';
  }
  return undefined;
};

export const minLength = (value: string, min: number, fieldName: string): string | undefined => {
  if (!value) return undefined;
  if (value.length < min) {
    return `${fieldName} 至少需要 ${min} 個字元`;
  }
  return undefined;
};

export const maxLength = (value: string, max: number, fieldName: string): string | undefined => {
  if (!value) return undefined;
  if (value.length > max) {
    return `${fieldName} 不能超過 ${max} 個字元`;
  }
  return undefined;
};

export const isInRange = (value: number, min: number, max: number, fieldName: string): string | undefined => {
  if (value < min || value > max) {
    return `${fieldName} 必須在 ${min} 到 ${max} 之間`;
  }
  return undefined;
};

export const isOneOf = <T>(value: T, allowed: T[], fieldName: string): string | undefined => {
  if (!allowed.includes(value)) {
    return `${fieldName} 必須是以下值之一: ${allowed.join(', ')}`;
  }
  return undefined;
};

// ============================================
// 事件表單驗證
// ============================================

export const validateEventInput = (input: EventInput): ValidationErrors => {
  const errors: ValidationErrors = {};

  // 標題驗證
  errors.title = isRequired(input.title, '事件標題') || maxLength(input.title, 100, '事件標題');

  // 描述驗證
  errors.description = input.description ? maxLength(input.description, 1000, '描述') : undefined;

  // 時間驗證
  const startTime = new Date(input.startTime);
  const endTime = new Date(input.endTime);

  if (isNaN(startTime.getTime())) {
    errors.startTime = '開始時間格式錯誤';
  }
  if (isNaN(endTime.getTime())) {
    errors.endTime = '結束時間格式錯誤';
  }
  if (!isNaN(startTime.getTime()) && !isNaN(endTime.getTime())) {
    if (endTime <= startTime && !input.allDay) {
      errors.endTime = '結束時間必須晚於開始時間';
    }
    // 檢查是否為過去時間 (非全天事件)
    if (!input.allDay && startTime < new Date()) {
      errors.startTime = '開始時間不能是過去時間';
    }
  }

  // 全天事件驗證
  if (input.allDay) {
    // 全天事件應該將時間設為 00:00 - 23:59
    const startDate = new Date(input.startTime);
    const endDate = new Date(input.endTime);
    startDate.setHours(0, 0, 0, 0);
    endDate.setHours(23, 59, 59, 999);
    if (endDate < startDate) {
      errors.endTime = '結束日期不能早於開始日期';
    }
  }

  // 命途驗證
  errors.path = isRequired(input.path, '命途') || isOneOf(input.path, [
    'destruction', 'preservation', 'hunt', 'erudition', 'harmony', 'nihility', 'abundance'
  ], '命途');

  // 優先級驗證
  errors.priority = input.priority ? isOneOf(input.priority, ['low', 'medium', 'high', 'urgent'], '優先級') : undefined;

  // 提醒規則驗證
  if (input.reminders && input.reminders.length > 0) {
    input.reminders.forEach((reminder, index) => {
      const reminderErrors = validateReminderRule(reminder);
      Object.keys(reminderErrors).forEach(key => {
        errors[`reminders[${index}].${key}`] = reminderErrors[key];
      });
    });
  }

  // 重複規則驗證
  if (input.recurrence) {
    const recurrenceErrors = validateRecurrenceRule(input.recurrence);
    Object.keys(recurrenceErrors).forEach(key => {
      errors[`recurrence.${key}`] = recurrenceErrors[key];
    });
  }

  // 標籤驗證
  if (input.tags && input.tags.length > 20) {
    errors.tags = '標籤數量不能超過 20 個';
  }
  if (input.tags) {
    input.tags.forEach((tag, index) => {
      if (tag.length > 20) {
        errors[`tags[${index}]`] = '單個標籤不能超過 20 個字元';
      }
    });
  }

  // 位置驗證
  if (input.location) {
    errors.location = maxLength(input.location, 200, '位置');
  }

  // 移除 undefined 錯誤
  Object.keys(errors).forEach(key => {
    if (errors[key] === undefined) {
      delete errors[key];
    }
  });

  return errors;
};

// ============================================
// 提醒規則驗證
// ============================================

export const validateReminderRule = (reminder: Omit<ReminderRule, 'id' | 'notificationIds'>): ValidationErrors => {
  const errors: ValidationErrors = {};

  errors.type = isRequired(reminder.type, '提醒類型') || isOneOf(reminder.type, ['at_time', 'before', 'after'], '提醒類型');
  errors.value = isRequired(reminder.value, '提醒數值') || isInRange(reminder.value, 0, 999, '提醒數值');
  errors.unit = isRequired(reminder.unit, '提醒單位') || isOneOf(reminder.unit, ['minutes', 'hours', 'days'], '提醒單位');

  // 邏輯驗證
  if (reminder.type === 'at_time' && reminder.value !== 0) {
    errors.value = '事件開始時提醒的數值必須為 0';
  }
  if (reminder.type === 'before' && reminder.value === 0) {
    errors.value = '事件前提醒的數值必須大於 0';
  }
  if (reminder.type === 'after' && reminder.value === 0) {
    errors.value = '事件後提醒的數值必須大於 0';
  }

  // 合理範圍驗證
  if (reminder.unit === 'minutes' && reminder.value > 1440) { // 24小時
    errors.value = '分鐘數不能超過 1440 (24小時)';
  }
  if (reminder.unit === 'hours' && reminder.value > 168) { // 7天
    errors.value = '小時數不能超過 168 (7天)';
  }
  if (reminder.unit === 'days' && reminder.value > 365) {
    errors.value = '天數不能超過 365';
  }

  return errors;
};

// ============================================
// 重複規則驗證
// ============================================

export const validateRecurrenceRule = (rule: RecurrenceRule): ValidationErrors => {
  const errors: ValidationErrors = {};

  errors.frequency = isRequired(rule.frequency, '重複頻率') || isOneOf(rule.frequency, ['daily', 'weekly', 'monthly', 'yearly', 'custom'], '重複頻率');
  errors.interval = isRequired(rule.interval, '重複間隔') || isInRange(rule.interval, 1, 99, '重複間隔');

  if (rule.frequency === 'weekly') {
    if (!rule.byWeekDay || rule.byWeekDay.length === 0) {
      errors.byWeekDay = '每週重複必須選擇至少一天';
    } else {
      rule.byWeekDay.forEach((day, index) => {
        if (day < 0 || day > 6) {
          errors[`byWeekDay[${index}]`] = '星期必須在 0-6 之間 (0=週日)';
        }
      });
    }
  }

  if (rule.frequency === 'monthly' && rule.byMonthDay) {
    if (rule.byMonthDay < 1 || rule.byMonthDay > 31) {
      errors.byMonthDay = '日期必須在 1-31 之間';
    }
  }

  if (rule.endDate) {
    const endDate = new Date(rule.endDate);
    if (isNaN(endDate.getTime())) {
      errors.endDate = '結束日期格式錯誤';
    } else if (endDate < new Date()) {
      errors.endDate = '結束日期不能是過去日期';
    }
  }

  if (rule.count !== undefined) {
    errors.count = isInRange(rule.count, 1, 999, '重複次數');
  }

  // 不能同時設定 endDate 和 count
  if (rule.endDate && rule.count !== undefined) {
    errors.endDate = '不能同時設定結束日期和重複次數';
    errors.count = '不能同時設定結束日期和重複次數';
  }

  return errors;
};

// ============================================
// 時間字串驗證
// ============================================

export const validateTimeString = (timeStr: string, timeFormat: '12h' | '24h' = '24h'): string | undefined => {
  if (!timeStr) return '時間為必填';

  const regex = timeFormat === '24h' ? REGEX.time24 : REGEX.time12;
  if (!regex.test(timeStr)) {
    return timeFormat === '24h'
      ? '時間格式錯誤，請使用 HH:mm 格式 (例如 14:30)'
      : '時間格式錯誤，請使用 hh:mm AM/PM 格式 (例如 02:30 PM)';
  }

  // 額外驗證數值範圍
  if (timeFormat === '24h') {
    const [hours, minutes] = timeStr.split(':').map(Number);
    if (hours > 23 || minutes > 59) {
      return '時間數值超出範圍';
    }
  } else {
    const match = timeStr.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)/i);
    if (match) {
      const hours = parseInt(match[1], 10);
      const minutes = parseInt(match[2], 10);
      if (hours < 1 || hours > 12 || minutes > 59) {
        return '時間數值超出範圍';
      }
    }
  }

  return undefined;
};

// ============================================
// 日期字串驗證
// ============================================

export const validateDateString = (dateStr: string): string | undefined => {
  if (!dateStr) return '日期為必填';

  if (!REGEX.dateISO.test(dateStr)) {
    return '日期格式錯誤，請使用 YYYY-MM-DD 格式';
  }

  const date = new Date(dateStr);
  if (isNaN(date.getTime())) {
    return '無效的日期';
  }

  return undefined;
};

// ============================================
// 綜合驗證器
// ============================================

export const createValidator = <T extends Record<string, any>>(
  rules: Record<keyof T, (value: any) => string | undefined>
) => {
  return (data: T): ValidationErrors => {
    const errors: ValidationErrors = {};

    (Object.keys(rules) as Array<keyof T>).forEach(key => {
      const error = rules[key](data[key]);
      if (error) {
        errors[key] = error;
      }
    });

    return errors;
  };
};

// ============================================
// 表單驗證 Hook
// ============================================

import { useState, useCallback } from 'react';

export const useFormValidation = <T extends Record<string, any>>(
  initialValues: T,
  validate: (values: T) => ValidationErrors
) => {
  const [values, setValues] = useState<T>(initialValues);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const validateField = useCallback((name: keyof T, value: any) => {
    const fieldErrors = validate({ ...values, [name]: value });
    setErrors(prev => ({ ...prev, [name]: fieldErrors[name] }));
    return fieldErrors[name];
  }, [values, validate]);

  const handleChange = useCallback((name: keyof T, value: any) => {
    setValues(prev => ({ ...prev, [name]: value }));
    // 即時驗證已觸碰的欄位
    if (touched[name]) {
      validateField(name, value);
    }
  }, [touched, validateField]);

  const handleBlur = useCallback((name: keyof T) => {
    setTouched(prev => ({ ...prev, [name]: true }));
    validateField(name, values[name]);
  }, [values, validateField]);

  const handleSubmit = useCallback((onSubmit: (values: T) => void) => {
    const allErrors = validate(values);
    setErrors(allErrors);
    // 標記所有欄位為已觸碰
    const allTouched = Object.keys(values).reduce((acc, key) => ({ ...acc, [key]: true }), {});
    setTouched(allTouched);

    if (Object.keys(allErrors).length === 0) {
      onSubmit(values);
    }
  }, [values, validate]);

  const reset = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
  }, [initialValues]);

  const setFieldValue = useCallback((name: keyof T, value: any) => {
    setValues(prev => ({ ...prev, [name]: value }));
  }, []);

  const setFieldError = useCallback((name: keyof T, error: string) => {
    setErrors(prev => ({ ...prev, [name]: error }));
  }, []);

  return {
    values,
    errors,
    touched,
    handleChange,
    handleBlur,
    handleSubmit,
    reset,
    setFieldValue,
    setFieldError,
    validateField,
    isValid: Object.keys(errors).length === 0,
  };
};

// ============================================
// 事件表單專用 Hook
// ============================================

export const useEventFormValidation = (initialValues?: Partial<EventInput>) => {
  const defaultValues: EventInput = {
    title: '',
    description: '',
    startTime: new Date().toISOString(),
    endTime: new Date(Date.now() + 3600000).toISOString(),
    allDay: false,
    path: 'erudition',
    reminders: [
      { type: 'before', value: 10, unit: 'minutes', enabled: true },
      { type: 'at_time', value: 0, unit: 'minutes', enabled: true },
    ],
    tags: [],
    priority: 'medium',
    ...initialValues,
  };

  return useFormValidation(defaultValues, validateEventInput);
};