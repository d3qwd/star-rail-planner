import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useUIStore } from '@/stores/uiStore';
import React from 'react';
import { format } from 'date-fns';
import { zhTW } from 'date-fns/locale';

export interface CalendarHeaderProps {
  currentDate: Date;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
  onViewChange: (view: 'day' | 'week' | 'month') => void;
  currentView: 'day' | 'week' | 'month';
  className?: string;
  style?: ViewStyle;
}

export const CalendarHeader = ({
  currentDate,
  onPrev,
  onNext,
  onToday,
  onViewChange,
  currentView,
  className = '',
  style,
}: CalendarHeaderProps) => {
  const { themeColors } = useUIStore();

  const formatMonthYear = (date: Date) => format(date, 'yyyy年MM月', { locale: zhTW });
  const formatWeek = (date: Date) => {
    const start = new Date(date);
    start.setDate(start.getDate() - start.getDay() + 1);
    const end = new Date(start);
    end.setDate(end.getDate() + 6);
    return `${format(start, 'MM月dd日', { locale: zhTW })} - ${format(end, 'MM月dd日', { locale: zhTW })}`;
  };
  const formatDay = (date: Date) => format(date, 'yyyy年MM月dd日 EEEE', { locale: zhTW });

  const getTitle = () => {
    switch (currentView) {
      case 'month': return formatMonthYear(currentDate);
      case 'week': return formatWeek(currentDate);
      case 'day': return formatDay(currentDate);
    }
  };

  const VIEWS = [
    { key: 'day' as const, label: '日', icon: 'sunny-outline' },
    { key: 'week' as const, label: '周', icon: 'calendar-outline' },
    { key: 'month' as const, label: '月', icon: 'grid-outline' },
  ];

  return (
    <View style={[styles.container, style, className]}>
      <View style={styles.navRow}>
        <Pressable
          onPress={onPrev}
          style={styles.navButton}
          accessibilityLabel="上一個"
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons name="chevron-back" size={24} color={themeColors.textPrimary} />
        </Pressable>

        <View style={styles.titleContainer}>
          <Text style={styles.title}>{getTitle()}</Text>
        </View>

        <Pressable
          onPress={onNext}
          style={styles.navButton}
          accessibilityLabel="下一個"
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons name="chevron-forward" size={24} color={themeColors.textPrimary} />
        </Pressable>
      </View>

      <View style={styles.actionsRow}>
        <Pressable
          onPress={onToday}
          style={[
            styles.actionButton,
            currentView === 'month' && styles.actionButtonActive,
          ]}
          accessibilityLabel="今天"
        >
          <Text style={[
            styles.actionButtonText,
            currentView === 'month' ? { color: themeColors.background } : { color: themeColors.primary },
          ]}>
            今天
          </Text>
        </Pressable>

        <View style={styles.viewSelector}>
          {VIEWS.map((view) => (
            <Pressable
              key={view.key}
              onPress={() => onViewChange(view.key)}
              style={[
                styles.viewButton,
                currentView === view.key && styles.viewButtonActive,
              ]}
              accessibilityLabel={view.label}
              accessibilityState={{ selected: currentView === view.key }}
            >
              <Ionicons
                name={view.icon}
                size={20}
                color={currentView === view.key ? themeColors.background : themeColors.textSecondary}
              />
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );
};

CalendarHeader.displayName = 'CalendarHeader';

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  navButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
  },
  titleContainer: {
    flex: 1,
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    fontFamily: 'title',
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  actionButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  actionButtonActive: {
    backgroundColor: '#00D4FF',
    borderColor: '#00D4FF',
  },
  actionButtonText: {
    fontSize: 13,
    fontWeight: '600',
    fontFamily: 'ui',
  },
  viewSelector: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 20,
    padding: 4,
  },
  viewButton: {
    width: 40,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 16,
  },
  viewButtonActive: {
    backgroundColor: '#00D4FF',
    shadowColor: '#00D4FF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
});