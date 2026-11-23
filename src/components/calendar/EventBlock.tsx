import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useUIStore } from '@/stores/uiStore';
import React from 'react';
import { format } from 'date-fns';
import { zhTW } from 'date-fns/locale';
import type { Event } from '@/types';
import { PathBadge } from '../ui/Badge';

export interface EventBlockProps {
  event: Event;
  onPress: () => void;
  onLongPress?: () => void;
  isSelected?: boolean;
  compact?: boolean;
  mini?: boolean;
  className?: string;
  style?: ViewStyle;
}

export const EventBlock = ({
  event,
  onPress,
  onLongPress,
  isSelected = false,
  compact = false,
  mini = false,
  className = '',
  style,
}: EventBlockProps) => {
  const { themeColors, getPathColor } = useUIStore();
  const pathColor = getPathColor(event.path);
  const startTime = new Date(event.startTime);
  const endTime = new Date(event.endTime);

  const isMultiDay = !isSameDay(startTime, endTime);

  if (mini) {
    return (
      <Pressable
        onPress={onPress}
        onLongPress={onLongPress}
        style={[
          styles.miniEvent,
          { backgroundColor: pathColor, borderColor: pathColor },
          style,
          className,
        ]}
        accessibilityLabel={event.title}
      >
        <View style={styles.miniEventContent}>
          <View style={[styles.miniEventPath, { backgroundColor: pathColor }]} />
          <Text style={styles.miniEventTitle} numberOfLines={1}>
            {event.title}
          </Text>
        </View>
      </Pressable>
    );
  }

  const timeText = event.allDay
    ? '全天'
    : isMultiDay
    ? `${format(startTime, 'MM/dd HH:mm', { locale: zhTW })} - ${format(endTime, 'MM/dd HH:mm', { locale: zhTW })}`
    : `${format(startTime, 'HH:mm', { locale: zhTW })} - ${format(endTime, 'HH:mm', { locale: zhTW })}`;

  const priorityColors = {
    low: themeColors.hunt,
    medium: themeColors.primary,
    high: themeColors.preservation,
    urgent: themeColors.destruction,
  };

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      style={[
        styles.event,
        { borderLeftColor: pathColor },
        isSelected && styles.eventSelected,
        compact && styles.eventCompact,
        style,
        className,
      ]}
      accessibilityLabel={`${event.title}, ${timeText}`}
      accessibilityRole="button"
    >
      <View style={styles.eventLeft}>
        <View style={[styles.eventPathBar, { backgroundColor: pathColor }]} />
      </View>
      <View style={styles.eventContent}>
        <View style={styles.eventHeader}>
          <Text style={[
            styles.eventTitle,
            { color: themeColors.textPrimary },
          ]} numberOfLines={compact ? 1 : 2}>
            {event.title}
          </Text>
          {event.priority && priorityColors[event.priority] && (
            <View
              style={[
                styles.priorityDot,
                { backgroundColor: priorityColors[event.priority] },
              ]}
            />
          )}
        </View>
        {!compact && event.description && (
          <Text style={styles.eventDescription} numberOfLines={2}>
            {event.description}
          </Text>
        )}
        <View style={styles.eventFooter}>
          <Text style={styles.eventTime}>{timeText}</Text>
          <PathBadge path={event.path} size="sm" />
        </View>
      </View>
    </Pressable>
  );
};

EventBlock.displayName = 'EventBlock';

const styles = StyleSheet.create({
  event: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderRadius: 8,
    borderLeftWidth: 3,
    padding: 8,
    marginBottom: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  eventSelected: {
    borderWidth: 1,
    borderColor: '#00D4FF',
    backgroundColor: 'rgba(0, 212, 255, 0.1)',
  },
  eventCompact: {
    padding: 6,
  },
  eventLeft: {
    width: 4,
  },
  eventPathBar: {
    width: 3,
    height: '100%',
    borderRadius: 2,
  },
  eventContent: {
    flex: 1,
    paddingLeft: 8,
    minWidth: 0,
  },
  eventHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  eventTitle: {
    fontSize: 13,
    fontWeight: '600',
    fontFamily: 'ui',
    flex: 1,
  },
  eventDescription: {
    fontSize: 11,
    fontFamily: 'ui',
    opacity: 0.7,
    marginBottom: 4,
    flex: 1,
  },
  eventFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  eventTime: {
    fontSize: 10,
    fontFamily: 'mono',
    opacity: 0.6,
  },
  priorityDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginLeft: 8,
  },
  miniEvent: {
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 4,
    marginBottom: 2,
    borderWidth: 1,
  },
  miniEventContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  miniEventPath: {
    width: 3,
    height: '100%',
    borderRadius: 1.5,
    marginRight: 6,
  },
  miniEventTitle: {
    fontSize: 11,
    fontWeight: '600',
    fontFamily: 'ui',
    color: '#000',
  },
});