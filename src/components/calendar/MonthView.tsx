import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useUIStore } from '@/stores/uiStore';
import React, { useMemo } from 'react';
import { format, startOfMonth, endOfMonth, addDays, isSameDay, isSameMonth, getDaysInMonth, getDay, startOfWeek, endOfWeek } from 'date-fns';
import { zhTW } from 'date-fns/locale';
import type { Event } from '@/types';
import { EventBlock } from './EventBlock';
import { EmptyState } from './EmptyState';
import { generateCalendarMonth, CalendarMonth } from '@/utils/dateUtils';

export interface MonthViewProps {
  date: Date;
  events: Event[];
  onEventPress: (event: Event) => void;
  onEventLongPress?: (event: Event) => void;
  onDayPress?: (date: Date) => void;
  selectedDate?: Date;
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  className?: string;
  style?: ViewStyle;
}

export const MonthView = ({
  date,
  events,
  onEventPress,
  onEventLongPress,
  onDayPress,
  selectedDate,
  weekStartsOn = 1,
  className = '',
  style,
}: MonthViewProps) => {
  const { themeColors } = useUIStore();
  const calendarMonth = useMemo(
    () => generateCalendarMonth(date.getFullYear(), date.getMonth(), selectedDate, weekStartsOn, true),
    [date, selectedDate, weekStartsOn]
  );

  const getEventsForDay = (dayDate: Date) => {
    return events.filter((e) => {
      const eventStart = startOfDay(new Date(e.startTime));
      const eventEnd = startOfDay(new Date(e.endTime));
      return isSameDay(eventStart, dayDate) ||
        (eventStart < dayDate && eventEnd >= dayDate);
    });
  };

  const renderWeekDays = () => {
    const weekDayNames = ['日', '一', '二', '三', '四', '五', '六'];
    const ordered = weekStartsOn === 0
      ? weekDayNames
      : [...weekDayNames.slice(weekStartsOn), ...weekDayNames.slice(0, weekStartsOn)];

    return ordered.map((day, index) => (
      <View key={index} style={styles.weekDay}>
        <Text style={styles.weekDayText}>{day}</Text>
      </View>
    ));
  };

  const renderWeeks = () =>
    calendarMonth.weeks.map((week, weekIndex) => (
      <View key={weekIndex} style={styles.weekRow}>
        {week.map((day, dayIndex) => (
          <Pressable
            key={dayIndex}
            onPress={() => onDayPress?.(day.date)}
            style={[
              styles.dayCell,
              !day.isCurrentMonth && styles.dayCellOtherMonth,
              day.isToday && styles.dayCellToday,
              day.isSelected && styles.dayCellSelected,
              day.isWeekend && styles.dayCellWeekend,
            ]}
            accessibilityLabel={format(day.date, 'yyyy年MM月dd日', { locale: zhTW })}
          >
            <View style={styles.dayNumberContainer}>
              <Text style={[
                styles.dayNumber,
                !day.isCurrentMonth && styles.dayNumberOtherMonth,
                day.isToday && styles.dayNumberToday,
                day.isSelected && styles.dayNumberSelected,
                day.isWeekend && styles.dayNumberWeekend,
              ]}>
                {day.day}
              </Text>
              {day.weekNumber !== undefined && (
                <Text style={styles.weekNumber}>{day.weekNumber}</Text>
              )}
            </View>

            <View style={styles.dayEvents}>
              {getEventsForDay(day.date)
                .slice(0, 3)
                .map((event) => (
                  <EventBlock
                    key={event.id}
                    event={event}
                    onPress={() => onEventPress(event)}
                    onLongPress={() => onEventLongPress?.(event)}
                    isSelected={false}
                    compact
                    mini
                  />
                ))}
              {getEventsForDay(day.date).length > 3 && (
                <View style={styles.moreEvents}>
                  <Text style={styles.moreEventsText}>
                    +{getEventsForDay(day.date).length - 3} 個
                  </Text>
                </View>
              )}
            </View>
          </Pressable>
        ))}
      </View>
    ));

  return (
    <View style={[styles.container, style, className]}>
      <View style={styles.weekDaysRow}>
        {renderWeekDays()}
      </View>
      <View style={styles.weeksContainer}>
        {renderWeeks()}
      </View>
    </View>
  );
};

MonthView.displayName = 'MonthView';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
  },
  weekDaysRow: {
    flexDirection: 'row',
    paddingVertical: 8,
    marginBottom: 4,
  },
  weekDay: {
    flex: 1,
    alignItems: 'center',
  },
  weekDayText: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'ui',
  },
  weeksContainer: {},
  weekRow: {
    flexDirection: 'row',
    minHeight: 100,
  },
  dayCell: {
    flex: 1,
    aspectRatio: 1,
    padding: 4,
    borderRadius: 8,
    justifyContent: 'flex-start',
  },
  dayCellOtherMonth: {
    opacity: 0.4,
  },
  dayCellToday: {
    backgroundColor: 'rgba(0, 212, 255, 0.15)',
    borderWidth: 1,
    borderColor: '#00D4FF',
  },
  dayCellSelected: {
    backgroundColor: 'rgba(0, 212, 255, 0.25)',
    borderWidth: 2,
    borderColor: '#00D4FF',
  },
  dayCellWeekend: {},
  dayNumberContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  dayNumber: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'ui',
  },
  dayNumberOtherMonth: {
    opacity: 0.5,
  },
  dayNumberToday: {
    color: '#00D4FF',
    fontWeight: '700',
  },
  dayNumberSelected: {
    color: '#00D4FF',
  },
  dayNumberWeekend: {},
  weekNumber: {
    fontSize: 9,
    fontFamily: 'mono',
    opacity: 0.5,
  },
  dayEvents: {
    flex: 1,
    justifyContent: 'flex-start',
  },
  moreEvents: {
    marginTop: 2,
    alignItems: 'center',
  },
  moreEventsText: {
    fontSize: 9,
    fontFamily: 'ui',
    opacity: 0.6,
  },
});