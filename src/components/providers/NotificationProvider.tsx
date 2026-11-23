import { ReactNode, useEffect } from 'react';
import { useUIStore } from '@/stores/uiStore';
import { notificationService } from '@/services/notificationService';
import { useNavigation } from 'expo-router';
import * as Notifications from 'expo-notifications';

interface NotificationContextValue {
  scheduleEvent: (event: any) => Promise<string[]>;
  cancelEvent: (eventId: string) => Promise<void>;
  rescheduleEvent: (event: any) => Promise<void>;
  sendAchievement: (name: string) => Promise<void>;
}

const NotificationContext = require('react').createContext<NotificationContextValue | null>(null);

export const useNotificationContext = () => {
  const context = require('react').useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotificationContext must be used within a NotificationProvider');
  }
  return context;
};

export function NotificationProvider({ children }: { children: ReactNode }) {
  const navigation = useNavigation();
  const { setNotificationPermission } = useUIStore();

  useEffect(() => {
    const initialize = async () => {
      const granted = await notificationService.initialize();
      setNotificationPermission(granted ? 'granted' : 'denied');
    };
    initialize();
  }, [setNotificationPermission]);

  useEffect(() => {
    const responseListener = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        const { shouldNavigate, route, params } =
          notificationService.handleNotificationResponse(response);

        if (shouldNavigate && route) {
          navigation.navigate(route as any, params);
        }
      }
    );

    return () => responseListener.remove();
  }, [navigation]);

  const value: NotificationContextValue = {
    scheduleEvent: notificationService.scheduleEventNotifications.bind(notificationService),
    cancelEvent: notificationService.cancelEventNotifications.bind(notificationService),
    rescheduleEvent: notificationService.rescheduleEventNotifications.bind(notificationService),
    sendAchievement: notificationService.sendAchievementNotification.bind(notificationService),
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}