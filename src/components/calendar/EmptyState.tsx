import { View, Text, StyleSheet } from 'react-native';
import { useUIStore } from '@/stores/uiStore';
import React from 'react';
import { Ionicons } from '@expo/vector-icons';
import { LoadingSpinner } from '../ui/LoadingSpinner';

export interface EmptyStateProps {
  type?: 'noEvents' | 'noSearchResults' | 'noNotifications' | 'loading' | 'error';
  title?: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: string;
  className?: string;
  style?: ViewStyle;
}

const DEFAULT_CONFIG = {
  noEvents: {
    icon: 'calendar-outline',
    title: '暫無行程',
    message: '點擊「+」新增第一個行程，開始你的星穹之旅',
  },
  noSearchResults: {
    icon: 'search-outline',
    title: '找不到結果',
    message: '嘗試調整搜尋關鍵字或篩選條件',
  },
  noNotifications: {
    icon: 'notifications-outline',
    title: '暫無通知',
    message: '所有通知都已處理完畢',
  },
  loading: {
    icon: 'hourglass-outline',
    title: '載入中...',
    message: '正在從資料庫讀取資料',
  },
  error: {
    icon: 'alert-circle-outline',
    title: '發生錯誤',
    message: '無法載入資料，請稍後再試',
  },
} as const;

export const EmptyState = ({
  type = 'noEvents',
  title,
  message,
  actionLabel,
  onAction,
  icon,
  className = '',
  style,
}: EmptyStateProps) => {
  const { themeColors } = useUIStore();
  const config = DEFAULT_CONFIG[type];
  const displayIcon = icon || config.icon;
  const displayTitle = title || config.title;
  const displayMessage = message || config.message;

  return (
    <View style={[styles.container, style, className]}>
      {type === 'loading' ? (
        <LoadingSpinner size="lg" variant="warp" label={displayMessage} />
      ) : (
        <>
          <Ionicons
            name={displayIcon}
            size={64}
            color={themeColors.textMuted}
            style={styles.icon}
          />
          <Text style={[styles.title, { color: themeColors.textSecondary }]}>
            {displayTitle}
          </Text>
          <Text style={[styles.message, { color: themeColors.textMuted }]}>
            {displayMessage}
          </Text>
          {actionLabel && onAction && (
            <Pressable
              onPress={onAction}
              style={styles.actionButton}
              accessibilityRole="button"
            >
              <Text style={styles.actionButtonText}>{actionLabel}</Text>
            </Pressable>
          )}
        </>
      )}
    </View>
  );
};

EmptyState.displayName = 'EmptyState';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  icon: {
    marginBottom: 16,
    opacity: 0.5,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    fontFamily: 'title',
    textAlign: 'center',
    marginBottom: 8,
  },
  message: {
    fontSize: 14,
    fontFamily: 'ui',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  actionButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
    backgroundColor: '#00D4FF',
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'ui',
    color: '#0A0E17',
  },
});