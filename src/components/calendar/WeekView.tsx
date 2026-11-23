import { View, Text, Pressable, ScrollView, StyleSheet, Dimensions } from 'react-native';
import { useUIStore } from '@/stores/uiStore';
import React, { useMemo } from 'react';
import { format, startOfWeek, endOfWeek, addDays, isSameDay, isWithinInterval, startOfDay } from 'date-fns';
import { zhTW } from 'date-fns/locale';
import type { Event } from '@/types';
import { EventBlock } from './EventBlock';
import { AllDayEventRow } from './AllDayEventRow';
import { EmptyState } from './EmptyState';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const DAY_WIDTH = (SCREEN_WIDTH - 32) / 7;
const HOUR_HEIGHT = 50;
const DAY_START_HOUR = 6;
const DAY_END_HOUR = 24;
const HOURS_COUNT = DAY_END_HOUR - DAY_START_HOUR;
const TIME_COLUMN_WIDTH = 45;

export interface WeekViewProps {
  date: Date;
  events: Event[];
  onEventPress: (event: Event) => void;
  onEventLongPress?: (event: Event) => void;
  onTimeSlotPress?: (date: Date) => void;
  selectedEventId?: string;
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  className?: string;
  style?: ViewStyle;
}

export const WeekView = ({
  date,
  events,
  onEventPress,
  onEventLongPress,
  onTimeSlotPress,
  selectedEventId,
  weekStartsOn = 1,
  className = '',
  style,
}: WeekViewProps) => {
  const { themeColors } = useUIStore();
  const weekStart = startOfWeek(date, { weekStartsOn });
  const weekEnd = endOfWeek(date, { weekStartsOn });

  const days = useMemo(() => {
    const d: Date[] = [];
    for (let i = 0; i < 7; i++) {
      d.push(addDays(weekStart, i));
    }
    return d;
  }, [weekStart]);

  const weekEvents = useMemo(() =>
    events.filter((e) =>
      isWithinInterval(new Date(e.startTime), { start: weekStart, end: weekEnd }) ||
      isWithinInterval(new Date(e.endTime), { start: weekStart, end: weekEnd })
    ).sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()),
    [events, weekStart, weekEnd]
  );

  const allDayEvents = useMemo(() =>
    weekEvents.filter((e) => e.allDay),
    [weekEvents]
  );

  const timedEvents = useMemo(() =>
    weekEvents.filter((e) => !e.allDay),
    [weekEvents]
  );

  const getEventTop = (startTime: Date) => {
    const hours = startTime.getHours() + startTime.getMinutes() / 60;
    return Math.max(0, (hours - DAY_START_HOUR) * HOUR_HEIGHT);
  };

  const getEventHeight = (startTime: Date, endTime: Date) => {
    const startHours = startTime.getHours() + startTime.getMinutes() / 60;
    const endHours = endTime.getHours() + endTime.getMinutes() / 60;
    return Math.max(25, (endHours - startHours) * HOUR_HEIGHT);
  };

  const getDayIndex = (eventDate: Date) => {
    const eventDay = startOfDay(new Date(eventDate));
    return days.findIndex((d) => isSameDay(d, eventDay));
  };

  const renderTimeLabels = () => {
    const labels = [];
    for (let h = DAY_START_HOUR; h <= DAY_END_HOUR; h++) {
      labels.push(
        <View key={h} style={styles.timeLabel}>
          <Text style={styles.timeText}>
            {h === 0 ? '00' : h < 10 ? `0${h}` : h}:00
          </Text>
        </View>
      );
    }
    return labels;
  };

  const renderHourLines = () => {
    const lines = [];
    for (let h = DAY_START_HOUR; h < DAY_END_HOUR; h++) {
      lines.push(
        <View
          key={h}
          style={[
            styles.hourLine,
            { top: (h - DAY_START_HOUR) * HOUR_HEIGHT },
          ]}
        />
      );
    }
    return lines;
  };

  const renderDayHeaders = () =>
    days.map((day, index) => (
      <View key={index} style={[styles.dayHeader, { width: DAY_WIDTH }]}>
        <Text style={[
          styles.dayName,
          isSameDay(day, new Date()) && styles.dayNameToday,
        ]}>
          {format(day, 'EEE', { locale: zhTW })}
        </Text>
        <Text style={[
          styles.dayNumber,
          isSameDay(day, new Date()) && styles.dayNumberToday,
        ]}>
          {format(day, 'd', { locale: zhTW })}
        </Text>
      </View>
    ));

  const renderDayColumns = () =>
    days.map((day, dayIndex) => {
      const dayEvents = timedEvents.filter((e) => {
        const eventDay = startOfDay(new Date(e.startTime));
        return isSameDay(eventDay, day);
      });

      return (
        <View key={dayIndex} style={[styles.dayColumn, { width: DAY_WIDTH }]}>
          {renderHourLines()}
          {dayEvents.map((event) => {
            const startTime = new Date(event.startTime);
            const endTime = new Date(event.endTime);
            const top = getEventTop(startTime);
            const height = getEventHeight(startTime, endTime);
            const isSelected = selectedEventId === event.id;

            return (
              <View
                key={event.id}
                style={[
                  styles.eventWrapper,
                  { top, height, width: DAY_WIDTH - 8 },
                ]}
              >
                <EventBlock
                  event={event}
                  onPress={() => onEventPress(event)}
                  onLongPress={() => onEventLongPress?.(event)}
                  isSelected={isSelected}
                  compact
                />
              </View>
            );
          })}
        </View>
      );
    });

  return (
    <View style={[styles.container, style, className]}>
      {allDayEvents.length > 0 && (
        <View style={styles.allDaySection}>
          <View style={styles.allDayHeader}>
            <Text style={styles.allDayLabel}>全天</Text>
          </View>
          <View style={styles.allDayRow}>
            {days.map((day, index) => (
              <View key={index} style={[styles.allDayCell, { width: DAY_WIDTH }]}>
                {allDayEvents
                  .filter((e) => isSameDay(new Date(e.startTime), day))
                  .map((event) => (
                    <EventBlock
                      key={event.id}
                      event={event}
                      onPress={() => onEventPress(event)}
                      onLongPress={() => onEventLongPress?.(event)}
                      isSelected={selectedEventId === event.id}
                      compact
                    />
                  ))}
              </View>
            ))}
          </View>
        </View>
      )}

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.timeGrid}>
          <View style={{ width: TIME_COLUMN_WIDTH }}>
            <View style={[styles.dayHeader, { width: TIME_COLUMN_WIDTH }}] />
            {renderTimeLabels()}
          </View>

          <View style={styles.daysContainer}>
            {renderDayHeaders()}
            {renderDayColumns()}
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

WeekView.displayName = 'WeekView';

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  allDaySection: {
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  allDayHeader: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  allDayLabel: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'ui',
    width: TIME_COLUMN_WIDTH,
  },
  allDayRow: {
    flexDirection: 'row',
    paddingBottom: 8,
  },
  allDayCell: {
    paddingHorizontal: 2,
    minHeight: 40,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  timeGrid: {
    flexDirection: 'row',
  },
  daysContainer: {
    flexDirection: 'row',
  },
  dayHeader: {
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    borderBottomWidth: 1,
  },
  dayName: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'ui',
  },
  dayNameToday: {
    color: '#00D4FF',
  },
  dayNumber: {
    fontSize: 18,
    fontWeight: '700',
    fontFamily: 'title',
    marginTop: 2,
  },
  dayNumberToday: {
    color: '#00D4FF',
  },
  dayColumn: {
    position: 'relative',
  },
  timeColumn: {
    width: TIME_COLUMN_WIDTH,
  },
  timeLabel: {
    height: HOUR_HEIGHT,
    justifyContent: 'flex-start',
    paddingTop: 2,
    paddingRight: 8,
  },
  timeText: {
    fontSize: 10,
    fontFamily: 'mono',
    textAlign: 'right',
  },
  hourLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    borderBottomWidth: 0.5,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  eventWrapper: {
    position: 'absolute',
    left: 4,
  },
});