// Star Rail Planner - Notification Service
// 使用 expo-notifications 管理本地推播通知

import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import type { Event, ReminderRule } from '@/types';
import { SOUNDS, APP_CONFIG } from '@/constants';
import { db } from '@/services/database';

// ============================================
// 通知配置
// ============================================

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

// ============================================
// 通知服務類別
// ============================================

class NotificationService {
  private initialized = false;
  private expoPushToken: string | null = null;

  // --------------------------------------------
  // 初始化
  // --------------------------------------------
  async initialize(): Promise<boolean> {
    if (this.initialized) return true;

    try {
      // 請求權限
      const granted = await this.requestPermissions();
      if (!granted) {
        console.warn('Notification permission not granted');
        return false;
      }

      // 設定 Android 通知頻道
      if (Platform.OS === 'android') {
        await this.setupChannels();
      }

      // 設定通知類別 (iOS)
      if (Platform.OS === 'ios') {
        await this.setupCategories();
      }

      this.initialized = true;
      console.log('Notification service initialized');
      return true;
    } catch (error) {
      console.error('Failed to initialize notification service:', error);
      return false;
    }
  }

  // --------------------------------------------
  // 請求權限
  // --------------------------------------------
  async requestPermissions(): Promise<boolean> {
    if (!Device.isDevice) {
      console.warn('Must use physical device for notifications');
      return false;
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync({
        ios: {
          allowAlert: true,
          allowBadge: true,
          allowSound: true,
          allowAnnouncements: true,
        },
        android: {
          allowAlert: true,
          allowBadge: true,
          allowSound: true,
          channelId: 'event_reminder',
        },
      });
      finalStatus = status;
    }

    const granted = finalStatus === 'granted';
    return granted;
  }

  // --------------------------------------------
  // 設定 Android 通知頻道
  // --------------------------------------------
  async setupChannels(): Promise<void> {
    const channels = APP_CONFIG.notifications.channels;

    for (const channel of channels) {
      await Notifications.setNotificationChannelAsync(channel.id, {
        name: channel.name,
        importance: channel.importance === 'max' ? Notifications.AndroidImportance.MAX :
                   channel.importance === 'high' ? Notifications.AndroidImportance.HIGH :
                   channel.importance === 'default' ? Notifications.AndroidImportance.DEFAULT :
                   Notifications.AndroidImportance.LOW,
        vibrationPattern: channel.vibration ? [0, 250, 250, 250] : undefined,
        lightColor: channel.lightColor,
        sound: channel.sound ? this.getSoundFile(channel.sound) : undefined,
        enableVibrate: channel.vibration,
        showBadge: true,
        lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
        bypassDnd: channel.importance === 'max',
      });
    }
  }

  // --------------------------------------------
  // 設定 iOS 通知類別
  // --------------------------------------------
  async setupCategories(): Promise<void> {
    await Notifications.setNotificationCategoryAsync('event_reminder', [
      {
        identifier: 'complete',
        buttonTitle: '完成',
        options: { isAuthenticationRequired: false },
      },
      {
        identifier: 'snooze_10',
        buttonTitle: '稍後 10 分鐘',
        options: { isAuthenticationRequired: false },
      },
      {
        identifier: 'snooze_1h',
        buttonTitle: '稍後 1 小時',
        options: { isAuthenticationRequired: false },
      },
    ]);

    await Notifications.setNotificationCategoryAsync('event_urgent', [
      {
        identifier: 'complete',
        buttonTitle: '立即完成',
        options: { isAuthenticationRequired: false, isDestructive: false },
      },
      {
        identifier: 'view',
        buttonTitle: '查看詳情',
        options: { isAuthenticationRequired: false },
      },
    ]);
  }

  // --------------------------------------------
  // 取得音效檔案名稱
  // --------------------------------------------
  private getSoundFile(soundName: string): string {
    // 返回系統音效或自定義音效
    const soundMap: Record<string, string> = {
      'notification_default': 'default',
      'notification_gentle': 'default',
      'notification_urgent': 'default',
      'notification_achievement': 'default',
      'notification_reminder': 'default',
    };
    return soundMap[soundName] || 'default';
  }

  // --------------------------------------------
  // 排程單一事件通知
  // --------------------------------------------
  async scheduleEventNotifications(event: Event): Promise<string[]> {
    if (!this.initialized) await this.initialize();

    const notificationIds: string[] = [];
    const now = new Date();
    const eventStart = new Date(event.startTime);

    // 如果事件已過期或已完成，不排程
    if (event.completed || eventStart <= now) {
      return notificationIds;
    }

    for (const reminder of event.reminders) {
      if (!reminder.enabled) continue;

      const triggerDate = this.calculateTriggerDate(eventStart, reminder);
      if (triggerDate <= now) continue;

      const notificationId = await this.scheduleNotification({
        id: `${event.id}-${reminder.id}`,
        title: this.getNotificationTitle(event, reminder),
        body: this.getNotificationBody(event, reminder),
        data: {
          eventId: event.id,
          reminderId: reminder.id,
          type: 'event_reminder',
        },
        trigger: triggerDate,
        channelId: this.getChannelForEvent(event, reminder),
        sound: reminder.sound || 'notification_default',
      });

      if (notificationId) {
        notificationIds.push(notificationId);
      }
    }

    // 更新事件的通知 ID
    if (notificationIds.length > 0) {
      await db.events.update({
        ...event,
        notificationIds,
        updatedAt: new Date().toISOString(),
      });
    }

    return notificationIds;
  }

  // --------------------------------------------
  // 計算觸發時間
  // --------------------------------------------
  private calculateTriggerDate(eventStart: Date, reminder: ReminderRule): Date {
    const trigger = new Date(eventStart);

    switch (reminder.type) {
      case 'at_time':
        // 事件開始時
        break;
      case 'before':
        // 事件開始前
        switch (reminder.unit) {
          case 'minutes':
            trigger.setMinutes(trigger.getMinutes() - reminder.value);
            break;
          case 'hours':
            trigger.setHours(trigger.getHours() - reminder.value);
            break;
          case 'days':
            trigger.setDate(trigger.getDate() - reminder.value);
            break;
        }
        break;
      case 'after':
        // 事件開始後 (較少用，但保留)
        switch (reminder.unit) {
          case 'minutes':
            trigger.setMinutes(trigger.getMinutes() + reminder.value);
            break;
          case 'hours':
            trigger.setHours(trigger.getHours() + reminder.value);
            break;
          case 'days':
            trigger.setDate(trigger.getDate() + reminder.value);
            break;
        }
        break;
    }

    return trigger;
  }

  // --------------------------------------------
  // 獲取通知標題
  // --------------------------------------------
  private getNotificationTitle(event: Event, reminder: ReminderRule): string {
    const pathNames: Record<string, string> = {
      destruction: '毀滅',
      preservation: '存護',
      hunt: '獵識',
      erudition: '智識',
      harmony: '同諧',
      nihility: '虛無',
      abundance: '豐饒',
    };

    const pathName = pathNames[event.path] || event.path;

    if (reminder.type === 'at_time') {
      return `⏰ ${event.title} 開始了`;
    }

    const timeStr = this.formatReminderTime(reminder);
    return `📅 ${timeStr}後：${event.title} [${pathName}]`;
  }

  // --------------------------------------------
  // 獲取通知內容
  // --------------------------------------------
  private getNotificationBody(event: Event, reminder: ReminderRule): string {
    const parts: string[] = [];

    if (event.description) {
      parts.push(event.description);
    }

    const startTime = new Date(event.startTime).toLocaleTimeString('zh-TW', {
      hour: '2-digit',
      minute: '2-digit',
    });
    parts.push(`⏰ ${startTime} 開始`);

    if (event.location) {
      parts.push(`📍 ${event.location}`);
    }

    if (reminder.type === 'before' && reminder.value > 0) {
      parts.push(`⏳ 還有 ${this.formatReminderTime(reminder)}`);
    }

    return parts.join('\n');
  }

  // --------------------------------------------
  // 格式化提醒時間
  // --------------------------------------------
  private formatReminderTime(reminder: ReminderRule): string {
    const { value, unit } = reminder;
    switch (unit) {
      case 'minutes':
        return `${value} 分鐘`;
      case 'hours':
        return `${value} 小時`;
      case 'days':
        return `${value} 天`;
      default:
        return `${value} 分鐘`;
    }
  }

  // --------------------------------------------
  // 獲取通知頻道
  // --------------------------------------------
  private getChannelForEvent(event: Event, reminder: ReminderRule): string {
    // 緊急事件或高優先級使用 urgent 頻道
    if (event.priority === 'urgent' || reminder.type === 'at_time') {
      return 'event_urgent';
    }
    return 'event_reminder';
  }

  // --------------------------------------------
  // 排程單一通知
  // --------------------------------------------
  private async scheduleNotification(params: {
    id: string;
    title: string;
    body: string;
    data: Record<string, any>;
    trigger: Date;
    channelId: string;
    sound: string;
  }): Promise<string | null> {
    try {
      const identifier = await Notifications.scheduleNotificationAsync({
        identifier: params.id,
        content: {
          title: params.title,
          body: params.body,
          data: params.data,
          sound: params.sound !== 'default' ? params.sound : undefined,
          categoryIdentifier: params.channelId === 'event_urgent' ? 'event_urgent' : 'event_reminder',
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: params.trigger,
        } as Notifications.NotificationTriggerInput,
        android: {
          channelId: params.channelId,
        },
      });

      return identifier;
    } catch (error) {
      console.error('Failed to schedule notification:', error);
      return null;
    }
  }

  // --------------------------------------------
  // 取消事件相關所有通知
  // --------------------------------------------
  async cancelEventNotifications(eventId: string): Promise<void> {
    try {
      // 取消所有以 eventId 開頭的通知
      const scheduled = await Notifications.getAllScheduledNotificationsAsync();
      const toCancel = scheduled
        .filter(n => n.identifier.startsWith(eventId))
        .map(n => n.identifier);

      for (const id of toCancel) {
        await Notifications.cancelScheduledNotificationAsync(id);
      }
    } catch (error) {
      console.error('Failed to cancel event notifications:', error);
    }
  }

  // --------------------------------------------
  // 取消所有通知
  // --------------------------------------------
  async cancelAllNotifications(): Promise<void> {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
    } catch (error) {
      console.error('Failed to cancel all notifications:', error);
    }
  }

  // --------------------------------------------
  // 獲取待發送通知列表
  // --------------------------------------------
  async getScheduledNotifications(): Promise<Notifications.NotificationRequest[]> {
    return Notifications.getAllScheduledNotificationsAsync();
  }

  // --------------------------------------------
  // 重新排程事件通知 (事件更新時調用)
  // --------------------------------------------
  async rescheduleEventNotifications(event: Event): Promise<void> {
    await this.cancelEventNotifications(event.id);
    await this.scheduleEventNotifications(event);
  }

  // --------------------------------------------
  // 排程每日摘要通知
  // --------------------------------------------
  async scheduleDailySummary(hour: number = 8, minute: number = 0): Promise<string | null> {
    if (!this.initialized) await this.initialize();

    const now = new Date();
    const trigger = new Date(now);
    trigger.setHours(hour, minute, 0, 0);

    // 如果時間已過，設為明天
    if (trigger <= now) {
      trigger.setDate(trigger.getDate() + 1);
    }

    return this.scheduleNotification({
      id: 'daily_summary',
      title: '🌅 早安，開拓者',
      body: '新的一天開始了，查看今日規劃吧！',
      data: { type: 'daily_summary' },
      trigger,
      channelId: 'daily_summary',
      sound: 'notification_gentle',
    });
  }

  // --------------------------------------------
  // 排程晚間回顧通知
  // --------------------------------------------
  async scheduleEveningReview(hour: number = 22, minute: number = 0): Promise<string | null> {
    if (!this.initialized) await this.initialize();

    const now = new Date();
    const trigger = new Date(now);
    trigger.setHours(hour, minute, 0, 0);

    if (trigger <= now) {
      trigger.setDate(trigger.getDate() + 1);
    }

    return this.scheduleNotification({
      id: 'evening_review',
      title: '🌙 晚安，開拓者',
      body: '回顧今日完成的任務，為明天做準備。',
      data: { type: 'evening_review' },
      trigger,
      channelId: 'daily_summary',
      sound: 'notification_gentle',
    });
  }

  // --------------------------------------------
  // 發送成就解鎖通知
  // --------------------------------------------
  async sendAchievementNotification(achievementName: string): Promise<void> {
    if (!this.initialized) await this.initialize();

    await Notifications.scheduleNotificationAsync({
      content: {
        title: '🎉 成就解鎖！',
        body: `獲得成就：${achievementName}`,
        data: { type: 'achievement' },
        sound: 'notification_achievement',
        categoryIdentifier: 'achievement',
      },
      trigger: null, // 立即發送
      android: {
        channelId: 'achievement',
      },
    });
  }

  // --------------------------------------------
  // 處理通知回應 (點擊/動作按鈕)
  // --------------------------------------------
  handleNotificationResponse(response: Notifications.NotificationResponse): {
    shouldNavigate: boolean;
    route?: string;
    params?: Record<string, any>;
  } {
    const data = response.notification.request.content.data;

    switch (data.type) {
      case 'event_reminder':
      case 'event_urgent':
        return {
          shouldNavigate: true,
          route: '/event/detail',
          params: { eventId: data.eventId },
        };

      case 'daily_summary':
      case 'evening_review':
        return {
          shouldNavigate: true,
          route: '/',
          params: {},
        };

      case 'achievement':
        return {
          shouldNavigate: true,
          route: '/achievements',
          params: {},
        };

      default:
        return { shouldNavigate: false };
    }
  }

  // --------------------------------------------
  // 獲取 Expo Push Token (用於遠端推播，未來擴展)
  // --------------------------------------------
  async getExpoPushToken(): Promise<string | null> {
    if (this.expoPushToken) return this.expoPushToken;

    try {
      const token = await Notifications.getExpoPushTokenAsync({
        projectId: 'your-project-id', // 需填入實際專案 ID
      });
      this.expoPushToken = token.data;
      return this.expoPushToken;
    } catch (error) {
      console.error('Failed to get push token:', error);
      return null;
    }
  }

  // --------------------------------------------
  // 設定應用圖示角標
  // --------------------------------------------
  async setBadgeCount(count: number): Promise<void> {
    try {
      await Notifications.setBadgeCountAsync(count);
    } catch (error) {
      console.error('Failed to set badge count:', error);
    }
  }

  // --------------------------------------------
  // 清除應用圖示角標
  // --------------------------------------------
  async clearBadge(): Promise<void> {
    await this.setBadgeCount(0);
  }
}

// ============================================
// 單例導出
// ============================================

export const notificationService = new NotificationService();

// ============================================
// React Hook
// ============================================

import { useEffect, useCallback } from 'react';
import { useUIStore } from '@/stores/uiStore';

export const useNotifications = () => {
  const setNotificationPermission = useUIStore(state => state.setNotificationPermission);

  const initialize = useCallback(async () => {
    const granted = await notificationService.initialize();
    setNotificationPermission(granted ? 'granted' : 'denied');
    return granted;
  }, [setNotificationPermission]);

  const scheduleEvent = useCallback(async (event: Event) => {
    return notificationService.scheduleEventNotifications(event);
  }, []);

  const cancelEvent = useCallback(async (eventId: string) => {
    return notificationService.cancelEventNotifications(eventId);
  }, []);

  const rescheduleEvent = useCallback(async (event: Event) => {
    return notificationService.rescheduleEventNotifications(event);
  }, []);

  const scheduleDaily = useCallback(async (hour?: number, minute?: number) => {
    return notificationService.scheduleDailySummary(hour, minute);
  }, []);

  const sendAchievement = useCallback(async (name: string) => {
    return notificationService.sendAchievementNotification(name);
  }, []);

  return {
    initialize,
    scheduleEvent,
    cancelEvent,
    rescheduleEvent,
    scheduleDaily,
    sendAchievement,
  };
};

// ============================================
// 通知監聽器 Hook (在 App 根元件使用)
// ============================================

import { useNavigation } from 'expo-router';

export const useNotificationListener = () => {
  const navigation = useNavigation();

  useEffect(() => {
    // 監聽通知點擊
    const responseListener = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        const { shouldNavigate, route, params } =
          notificationService.handleNotificationResponse(response);

        if (shouldNavigate && route) {
          navigation.navigate(route as any, params);
        }
      }
    );

    // 監聽前台收到通知
    const foregroundListener = Notifications.addNotificationReceivedListener(
      (notification) => {
        console.log('Foreground notification received:', notification);
      }
    );

    return () => {
      responseListener.remove();
      foregroundListener.remove();
    };
  }, [navigation]);
};