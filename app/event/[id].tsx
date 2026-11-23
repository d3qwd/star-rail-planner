import { View, Text, Pressable, ScrollView, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useUIStore } from '@/stores/uiStore';
import { useEventStore } from '@/stores/eventStore';
import { useEffect, useState } from 'react';
import { format, isSameDay } from 'date-fns';
import { zhTW } from 'date-fns/locale';
import type { Event } from '@/types';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { PathBadge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { router } from 'expo-router';
import { useNotificationContext } from '@/components/providers/NotificationProvider';
import { PATH_COLORS } from '@/constants';

export default function EventDetailScreen() {
  const { themeColors, getPathColor } = useUIStore();
  const { events, updateEvent, deleteEvent, toggleEventComplete } = useEventStore();
  const { cancelEvent, rescheduleEvent } = useNotificationContext();
  const { id } = router.getParams<{ id: string }>();

  const event = events.find((e) => e.id === id);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  const pathColor = event ? getPathColor(event.path) : themeColors.primary;
  const startTime = event ? new Date(event.startTime) : new Date();
  const endTime = event ? new Date(event.endTime) : new Date();
  const isMultiDay = event && !isSameDay(startTime, endTime);

  if (!event) {
    return (
      <View style={styles.container}>
        <Text style={styles.notFound}>找不到行程</Text>
      </View>
    );
  }

  const handleDelete = async () => {
    setShowDeleteConfirm(false);
    await cancelEvent(event.id);
    await deleteEvent(event.id);
    router.back();
  };

  const handleToggleComplete = async () => {
    await toggleEventComplete(event.id);
    if (event.completed) {
      await cancelEvent(event.id);
    } else {
      await rescheduleEvent({ ...event, completed: false });
    }
  };

  const handleEdit = () => {
    router.push(`/event/edit?id=${event.id}`);
  };

  const formatDateTime = (date: Date) => format(date, 'yyyy年MM月dd日 HH:mm', { locale: zhTW });
  const formatDate = (date: Date) => format(date, 'yyyy年MM月dd日', { locale: zhTW });
  const formatTime = (date: Date) => format(date, 'HH:mm', { locale: zhTW });

  return (
    <View style={styles.container}>
      <View style={[styles.header, { borderBottomColor: pathColor }]}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={28} color={themeColors.textPrimary} />
        </Pressable>
        <View style={styles.headerCenter} />
        <Pressable onPress={handleEdit} style={styles.editButton}>
          <Ionicons name="create-outline" size={24} color={themeColors.textPrimary} />
        </Pressable>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.eventHeader, { backgroundColor: pathColor }]}>
          <PathBadge path={event.path} size="md" style={styles.pathBadge} />
          <Text style={styles.eventTitle}>{event.title}</Text>
          <View style={styles.headerMeta}>
            <Badge variant={event.priority === 'urgent' ? 'error' : event.priority === 'high' ? 'warning' : event.priority === 'medium' ? 'info' : 'success'} size="sm">
              {event.priority === 'urgent' ? '緊急' : event.priority === 'high' ? '高' : event.priority === 'medium' ? '中' : '低'}
            </Badge>
            {event.recurrence && (
              <Badge variant="info" size="sm">
                重複中
              </Badge>
            )}
          </View>
        </View>

        <Card style={styles.infoCard} variant="outlined">
          <View style={styles.infoRow}>
            <Ionicons name={event.allDay ? 'calendar-outline' : 'time-outline'} size={20} color={themeColors.textMuted} style={styles.infoIcon} />
            <View style={styles.infoText}>
              <Text style={styles.infoLabel}>{event.allDay ? '全天' : '時間'}</Text>
              <Text style={styles.infoValue}>
                {event.allDay
                  ? isMultiDay
                    ? `${formatDate(startTime)} - ${formatDate(endTime)}`
                    : formatDate(startTime)
                  : `${formatDateTime(startTime)} - ${formatTime(endTime)}`}
              </Text>
            </View>
          </View>

          {event.location && (
            <View style={styles.infoRow}>
              <Ionicons name="location-outline" size={20} color={themeColors.textMuted} style={styles.infoIcon} />
              <View style={styles.infoText}>
                <Text style={styles.infoLabel}>地點</Text>
                <Text style={styles.infoValue}>{event.location}</Text>
              </View>
            </View>
          )}

          {event.description && (
            <View style={styles.infoRow}>
              <Ionicons name="document-text-outline" size={20} color={themeColors.textMuted} style={styles.infoIcon} />
              <View style={styles.infoText}>
                <Text style={styles.infoLabel}>描述</Text>
                <Text style={styles.infoValue}>{event.description}</Text>
              </View>
            </View>
          )}

          {event.tags && event.tags.length > 0 && (
            <View style={styles.infoRow}>
              <Ionicons name="pricetag-outline" size={20} color={themeColors.textMuted} style={styles.infoIcon} />
              <View style={styles.infoText}>
                <Text style={styles.infoLabel}>標籤</Text>
                <View style={styles.tagsContainer}>
                  {event.tags.map((tag, index) => (
                    <Badge key={index} variant="default" size="sm">{tag}</Badge>
                  ))}
                </View>
              </View>
            </View>
          )}

          {event.reminders && event.reminders.length > 0 && (
            <View style={styles.infoRow}>
              <Ionicons name="notifications-outline" size={20} color={themeColors.textMuted} style={styles.infoIcon} />
              <View style={styles.infoText}>
                <Text style={styles.infoLabel}>提醒</Text>
                <View style={styles.remindersContainer}>
                  {event.reminders.filter(r => r.enabled).map((reminder, index) => (
                    <Text key={index} style={styles.reminderText}>
                      {reminder.type === 'at_time' ? '準時' :
                       reminder.type === 'before' ? `${reminder.value}${reminder.unit === 'minutes' ? '分' : reminder.unit === 'hours' ? '小時' : '天'}前` :
                       `${reminder.value}${reminder.unit === 'minutes' ? '分' : reminder.unit === 'hours' ? '小時' : '天'}後`}
                    </Text>
                  ))}
                </View>
              </View>
            </View>
          )}

          {event.recurrence && (
            <View style={styles.infoRow}>
              <Ionicons name="repeat-outline" size={20} color={themeColors.textMuted} style={styles.infoIcon} />
              <View style={styles.infoText}>
                <Text style={styles.infoLabel}>重複規則</Text>
                <Text style={styles.infoValue}>
                  {event.recurrence.frequency === 'daily' ? '每天' :
                   event.recurrence.frequency === 'weekly' ? `每週 (${event.recurrence.byWeekDay?.map(d => ['日','一','二','三','四','五','六'][d]).join(', ')})` :
                   event.recurrence.frequency === 'monthly' ? `每月 ${event.recurrence.byMonthDay}號` :
                   event.recurrence.frequency === 'yearly' ? '每年' : '自訂'}
                  {event.recurrence.endDate && ` 至 ${formatDate(new Date(event.recurrence.endDate))}`}
                  {event.recurrence.count && ` 共 ${event.recurrence.count} 次`}
                </Text>
              </View>
            </View>
          )}
        </Card>

        <View style={styles.actions}>
          <Button
            variant={event.completed ? 'secondary' : 'success'}
            onPress={handleToggleComplete}
            fullWidth
            leftIcon={<Ionicons name={event.completed ? 'undo-outline' : 'checkmark-outline'} size={20} />}
          >
            {event.completed ? '標記為未完成' : '標記為完成'}
          </Button>

          <Button
            variant="outline"
            onPress={handleEdit}
            fullWidth
            leftIcon={<Ionicons name="create-outline" size={20} />}
          >
            編輯行程
          </Button>

          <Button
            variant="destructive"
            onPress={() => setShowDeleteConfirm(true)}
            fullWidth
            leftIcon={<Ionicons name="trash-outline" size={20} />}
          >
            刪除行程
          </Button>
        </View>
      </ScrollView>

      <Modal
        visible={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        title="確認刪除"
        size="md"
      >
        <View style={styles.modalContent}>
          <Text style={styles.modalText}>
            確定要刪除「{event.title}」嗎？此操作無法復原。
          </Text>
          <View style={styles.modalButtons}>
            <Button variant="ghost" onPress={() => setShowDeleteConfirm(false)} fullWidth style={{ marginRight: 8 }}>
              取消
            </Button>
            <Button variant="destructive" onPress={handleDelete} fullWidth>
              確定刪除
            </Button>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0E17',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 2,
  },
  backButton: {
    padding: 8,
  },
  headerCenter: {
    flex: 1,
  },
  editButton: {
    padding: 8,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 100,
  },
  eventHeader: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  pathBadge: {
    marginBottom: 12,
  },
  eventTitle: {
    fontSize: 24,
    fontWeight: '700',
    fontFamily: 'title',
    color: '#0A0E17',
    marginBottom: 12,
  },
  headerMeta: {
    flexDirection: 'row',
    gap: 8,
  },
  infoCard: {
    marginBottom: 24,
  },
  infoRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#2A3448',
  },
  infoIcon: {
    marginRight: 12,
    marginTop: 2,
    width: 24,
  },
  infoText: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'ui',
    opacity: 0.5,
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 15,
    fontFamily: 'ui',
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  remindersContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  reminderText: {
    fontSize: 13,
    fontFamily: 'ui',
    backgroundColor: 'rgba(255,255,255,0.05)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  actions: {
    paddingHorizontal: 16,
    gap: 12,
  },
  modalContent: {
    padding: 16,
    alignItems: 'center',
  },
  modalText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 24,
  },
  modalButtons: {
    flexDirection: 'row',
    width: '100%',
  },
  notFound: {
    fontSize: 18,
    textAlign: 'center',
    marginTop: 100,
  },
});