import { View, Pressable, StyleSheet } from 'react-native';
import { useUIStore } from '@/stores/uiStore';
import React, { useMemo } from 'react';
import { startOfDay, isSameDay, addDays } from 'date-fns';
import type { Event } from '@/types';
import { EventBlock } from './EventBlock';

export interface AllDayEventRowProps {
  events: Event[];
  onEventPress: (event: Event) => void;
  onEventLongPress?: (event: Event) => void;
  date?: Date;
  selectedEventId?: string;
  className?: string;
  style?: ViewStyle;
}

export const AllDayEventRow = ({
  events,
  onEventPress,
  onEventLongPress,
  date,
  selectedEventId,
  className = '',
  style,
}: AllDayEventRowProps) => {
  const { themeColors } = useUIStore();

  if (events.length === 0) return null;

  // For single day view
  if (date) {
    const dayEvents = events.filter((e) => isSameDay(new Date(e.startTime), date));
    return (
      <View style={[styles.container, style, className]}>
        {dayEvents.map((event) => (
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
    );
  }

  // For multi-day events (week/month view)
  const sortedEvents = useMemo(() => [...events].sort((a, b) => {
    const startA = new Date(a.startTime).getTime();
    const startB = new Date(b.startTime).getTime();
    return startA - startB;
  }), [events]);

  return (
    <View style={[styles.container, style, className]}>
      {sortedEvents.map((event) => (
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
  );
};

AllDayEventRow.displayName = 'AllDayEventRow';

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
});