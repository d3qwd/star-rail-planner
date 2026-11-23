import { View, Text, Pressable, ScrollView, StyleSheet, Animated, Dimensions } from 'react-native';
import { useUIStore } from '@/stores/uiStore';
import React, { useMemo, useRef } from 'react';
import { format, startOfDay, addHours, isSameDay, isWithinInterval } from 'date-fns';
import { zhTW } from 'date-fns/locale';
import type { Event } from '@/types';
import { EventBlock } from './EventBlock';
import { AllDayEventRow } from './AllDayEventRow';
import { EmptyState } from './EmptyState';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const HOUR_HEIGHT = 60;
const DAY_START_HOUR = 6;
const DAY_END_HOUR = 24;
const HOURS_COUNT = DAY_END_HOUR - DAY_START_HOUR;
const TIME_COLUMN_WIDTH = 50;

export interface DayViewProps {
  date: Date;
  events: Event[];
  onEventPress: (event: Event) => void;
  onEventLongPress?: (event: Event) => void;
  onTimeSlotPress?: (date: Date) => void;
  selectedEventId?: string;
  className?: string;
  style?: ViewStyle;
}

export const DayView = ({
  date,
  events,
  onEventPress,
  onEventLongPress,
  onTimeSlotPress,
  selectedEventId,
  className = '',
  style,
}: DayViewProps) => {
  const { themeColors } = useUIStore();
  const dayStart = startOfDay(date);
  const dayEnd = new Date(dayStart);
  dayEnd.setHours(23, 59, 59, 999);

  const dayEvents = useMemo(() =>
    events.filter((e) =>
      isWithinInterval(new Date(e.startTime), { start: dayStart, end: dayEnd }) ||
      isWithinInterval(new Date(e.endTime), { start: dayStart, end: dayEnd })
    ).sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()),
    [events, dayStart, dayEnd]
  );

  const allDayEvents = useMemo(() =>
    dayEvents.filter((e) => e.allDay),
    [dayEvents]
  );

  const timedEvents = useMemo(() =>
    dayEvents.filter((e) => !e.allDay),
    [dayEvents]
  );

  const getEventTop = (startTime: Date) => {
    const hours = startTime.getHours() + startTime.getMinutes() / 60;
    return Math.max(0, (hours - DAY_START_HOUR) * HOUR_HEIGHT);
  };

  const getEventHeight = (startTime: Date, endTime: Date) => {
    const startHours = startTime.getHours() + startTime.getMinutes() / 60;
    const endHours = endTime.getHours() + endTime.getMinutes() / 60;
    return Math.max(30, (endHours - startHours) * HOUR_HEIGHT);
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

  return (
    <View style={[styles.container, style, className]}>
      {allDayEvents.length > 0 && (
        <View style={styles.allDaySection}>
          <Text style={styles.allDayLabel}>全天</Text>
          <AllDayEventRow
            events={allDayEvents}
            onEventPress={onEventPress}
            date={date}
          />
        </View>
      )}

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.timeGrid}>
          <View style={styles.timeColumn}>
            {renderTimeLabels()}
          </View>

          <View style={styles.eventsColumn}>
            {renderHourLines()}

            {timedEvents.map((event) => {
              const startTime = new Date(event.startTime);
              const endTime = new Date(event.endTime);
              const top = getEventTop(startTime);
              const height = getEventHeight(startTime, endTime);
              const isSelected = selectedEventId === event.id;

              return (
                <Animated.View
                  key={event.id}
                  style={[
                    styles.eventWrapper,
                    { top, height },
                  ]}
                >
                  <EventBlock
                    event={event}
                    onPress={() => onEventPress(event)}
                    onLongPress={() => onEventLongPress?.(event)}
                    isSelected={isSelected}
                    compact
                  />
                </Animated.View>
              );
            })}

            {timedEvents.length === 0 && (
              <View style={styles.emptyPlaceholder} />
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

DayView.displayName = 'DayView';

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  allDaySection: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  allDayLabel: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'ui',
    marginBottom: 4,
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
  timeColumn: {
    width: TIME_COLUMN_WIDTH,
    paddingTop: 0,
  },
  timeLabel: {
    height: HOUR_HEIGHT,
    justifyContent: 'flex-start',
    paddingTop: 2,
    paddingRight: 8,
  },
  timeText: {
    fontSize: 11,
    fontFamily: 'mono',
    textAlign: 'right',
  },
  eventsColumn: {
    flex: 1,
    position: 'relative',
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
    right: 4,
  },
  emptyPlaceholder: {
    height: HOURS_COUNT * HOUR_HEIGHT,
  },
});