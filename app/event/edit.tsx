import { View, Text, Pressable, ScrollView, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useUIStore } from '@/stores/uiStore';
import { useEventStore } from '@/stores/eventStore';
import { useEventFormValidation } from '@/utils/validation';
import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { zhTW } from 'date-fns/locale';
import type { EventInput, Event } from '@/types';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { TextArea } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { Switch } from '@/components/ui/Switch';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { PathBadge } from '@/components/ui/Badge';
import { router } from 'expo-router';
import { useNotificationContext } from '@/components/providers/NotificationProvider';
import { PATH_COLORS } from '@/constants';

const PATHS = [
  { key: 'destruction', label: '毀滅', icon: 'nuclear-outline' },
  { key: 'preservation', label: '存護', icon: 'shield-outline' },
  { key: 'hunt', label: '獵識', icon: 'crosshair-outline' },
  { key: 'erudition', label: '智識', icon: 'book-outline' },
  { key: 'harmony', label: '同諧', icon: 'musical-notes-outline' },
  { key: 'nihility', label: '虛無', icon: 'remove-circle-outline' },
  { key: 'abundance', label: '豐饒', icon: 'leaf-outline' },
];

const PRIORITIES = [
  { key: 'low', label: '低', color: '#00CC88' },
  { key: 'medium', label: '中', color: '#00D4FF' },
  { key: 'high', label: '高', color: '#FFB800' },
  { key: 'urgent', label: '急', color: '#FF4466' },
];

export default function EditEventScreen() {
  const { themeColors } = useUIStore();
  const { events, updateEvent, loadEvents } = useEventStore();
  const { rescheduleEvent } = useNotificationContext();
  const { id } = router.getParams<{ id: string }>();

  const event = events.find((e) => e.id === id);
  const [showDatePicker, setShowDatePicker] = useState<'start' | 'end' | null>(null);
  const [showRecurrenceModal, setShowRecurrenceModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [recurrenceScope, setRecurrenceScope] = useState<'this' | 'future' | 'all'>('this');

  if (!event) {
    return (
      <View style={styles.container}>
        <Text style={styles.notFound}>找不到行程</Text>
      </View>
    );
  }

  const {
    values,
    errors,
    handleChange,
    handleBlur,
    handleSubmit,
    setFieldValue,
    isValid,
    reset,
  } = useEventFormValidation(event);

  useEffect(() => {
    if (event) {
      reset({
        ...event,
        startTime: event.startTime,
        endTime: event.endTime,
      });
    }
  }, [event, reset]);

  const handleSave = handleSubmit(async (data: EventInput) => {
    try {
      const updatedEvent = { ...event, ...data, updatedAt: new Date().toISOString() };
      await updateEvent(updatedEvent);
      await rescheduleEvent(updatedEvent);
      await loadEvents();
      router.back();
    } catch (error) {
      console.error('Failed to update event:', error);
    }
  });

  const handleDelete = async () => {
    setShowDeleteConfirm(false);
    // TODO: deleteEvent
    router.back();
  };

  const formatDateTime = (iso: string) => format(new Date(iso), 'yyyy/MM/dd HH:mm', { locale: zhTW });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={28} color={themeColors.textPrimary} />
        </Pressable>
        <Text style={styles.headerTitle}>編輯行程</Text>
        <Pressable onPress={handleSave} style={styles.saveButton} disabled={!isValid}>
          <Text style={[
            styles.saveButtonText,
            !isValid && styles.saveButtonTextDisabled,
          ]}>
            儲存
          </Text>
        </Pressable>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Card style={styles.section} variant="outlined">
          <Text style={styles.sectionTitle}>基本資訊</Text>

          <Input
            label="標題 *"
            value={values.title}
            onChangeText={(text) => handleChange('title', text)}
            onBlur={() => handleBlur('title')}
            error={errors.title}
            placeholder="輸入行程標題"
            maxLength={100}
            autoFocus
          />

          <TextArea
            label="描述"
            value={values.description}
            onChangeText={(text) => handleChange('description', text)}
            onBlur={() => handleBlur('description')}
            placeholder="輸入描述 (選填)"
            rows={3}
          />

          <View style={styles.row}>
            <Pressable
              style={[styles.datetimeButton, { flex: 1, marginRight: 8 }]}
              onPress={() => setShowDatePicker('start')}
            >
              <Text style={styles.datetimeLabel}>開始時間</Text>
              <Text style={styles.datetimeValue}>{formatDateTime(values.startTime)}</Text>
            </Pressable>
            <Pressable
              style={[styles.datetimeButton, { flex: 1, marginLeft: 8 }]}
              onPress={() => setShowDatePicker('end')}
            >
              <Text style={styles.datetimeLabel}>結束時間</Text>
              <Text style={styles.datetimeValue}>{formatDateTime(values.endTime)}</Text>
            </Pressable>
          </View>

          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>全天事件</Text>
            <Switch
              value={values.allDay}
              onValueChange={(val) => handleChange('allDay', val)}
              size="md"
            />
          </View>
        </Card>

        <Card style={styles.section} variant="outlined">
          <Text style={styles.sectionTitle}>命途與優先級</Text>

          <View style={styles.pathSelector}>
            <Text style={styles.selectorLabel}>命途</Text>
            <View style={styles.pathChips}>
              {PATHS.map((path) => (
                <Pressable
                  key={path.key}
                  onPress={() => handleChange('path', path.key)}
                  style={[
                    styles.pathChip,
                    values.path === path.key && styles.pathChipActive,
                  ]}
                >
                  <Ionicons
                    name={path.icon}
                    size={18}
                    color={values.path === path.key ? themeColors.background : PATH_COLORS[path.key as keyof typeof PATH_COLORS]}
                  />
                  <Text style={[
                    styles.pathChipText,
                    values.path === path.key && styles.pathChipTextActive,
                  ]}>
                    {path.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          <View style={styles.prioritySelector}>
            <Text style={styles.selectorLabel}>優先級</Text>
            <View style={styles.priorityChips}>
              {PRIORITIES.map((p) => (
                <Pressable
                  key={p.key}
                  onPress={() => handleChange('priority', p.key as any)}
                  style={[
                    styles.priorityChip,
                    values.priority === p.key && styles.priorityChipActive,
                  ]}
                >
                  <Text style={[
                    styles.priorityChipText,
                    values.priority === p.key && styles.priorityChipTextActive,
                  ]}>
                    {p.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        </Card>

        <Card style={styles.section} variant="outlined">
          <Text style={styles.sectionTitle}>提醒設定</Text>

          {values.reminders?.map((reminder, index) => (
            <View key={index} style={styles.reminderRow}>
              <Pressable
                style={styles.reminderChip}
                onPress={() => {
                  const newReminders = [...(values.reminders || [])];
                  newReminders[index] = { ...reminder, enabled: !reminder.enabled };
                  handleChange('reminders', newReminders);
                }}
              >
                <Ionicons
                  name={reminder.enabled ? 'notifications-outline' : 'notifications-off-outline'}
                  size={20}
                  color={reminder.enabled ? themeColors.primary : themeColors.textMuted}
                />
                <Text style={[
                  styles.reminderText,
                  !reminder.enabled && styles.reminderTextDisabled,
                ]}>
                  {reminder.type === 'at_time' ? '準時提醒' :
                   reminder.type === 'before' ? `${reminder.value}${reminder.unit === 'minutes' ? '分' : reminder.unit === 'hours' ? '小時' : '天'}前` :
                   `${reminder.value}${reminder.unit === 'minutes' ? '分' : reminder.unit === 'hours' ? '小時' : '天'}後`}
                </Text>
              </Pressable>
            </View>
          ))}

          <Pressable style={styles.addReminderButton} onPress={() => {
            const newReminders = [...(values.reminders || []), { type: 'before', value: 10, unit: 'minutes', enabled: true }];
            handleChange('reminders', newReminders);
          }}>
            <Ionicons name="add" size={20} color={themeColors.primary} />
            <Text style={styles.addReminderText}>新增提醒</Text>
          </Pressable>
        </Card>

        <Card style={styles.section} variant="outlined">
          <Text style={styles.sectionTitle}>重複規則</Text>

          <Pressable
            style={styles.recurrenceButton}
            onPress={() => setShowRecurrenceModal(true)}
          >
            <View style={styles.recurrenceInfo}>
              <Text style={styles.recurrenceLabel}>重複</Text>
              <Text style={[
                styles.recurrenceValue,
                !values.recurrence && styles.recurrenceValueEmpty,
              ]}>
                {values.recurrence
                  ? `${values.recurrence.frequency === 'daily' ? '每天' :
                      values.recurrence.frequency === 'weekly' ? '每週' :
                      values.recurrence.frequency === 'monthly' ? '每月' :
                      values.recurrence.frequency === 'yearly' ? '每年' : '自訂'}`
                  : '不重複'}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={themeColors.textMuted} />
          </Pressable>

          {values.recurrence && (
            <Pressable style={styles.clearRecurrence} onPress={() => handleChange('recurrence', undefined)}>
              <Text style={styles.clearRecurrenceText}>清除重複規則</Text>
            </Pressable>
          )}
        </Card>

        <Card style={styles.section} variant="outlined">
          <Text style={styles.sectionTitle}>其他</Text>

          <Input
            label="位置"
            value={values.location}
            onChangeText={(text) => handleChange('location', text)}
            onBlur={() => handleBlur('location')}
            placeholder="輸入地點 (選填)"
          />

          <View style={styles.tagsInput}>
            <Text style={styles.selectorLabel}>標籤</Text>
            <Input
              value=""
              onChangeText={(text) => {
                if (text.includes(',')) {
                  const newTags = [...(values.tags || []), ...text.split(',').map(t => t.trim()).filter(t => t)];
                  handleChange('tags', newTags);
                }
              }}
              onBlur={() => handleBlur('tags')}
              placeholder="輸入標籤，用逗號分隔"
            />
            {values.tags && values.tags.length > 0 && (
              <View style={styles.tagsList}>
                {values.tags.map((tag, index) => (
                  <Badge key={index} variant="default" size="sm" onPress={() => {
                    const newTags = (values.tags || []).filter((_, i) => i !== index);
                    handleChange('tags', newTags);
                  }}>
                    {tag}
                  </Badge>
                ))}
              </View>
            )}
          </View>
        </Card>
      </ScrollView>

      <Modal
        visible={showDatePicker !== null}
        onClose={() => setShowDatePicker(null)}
        title={showDatePicker === 'start' ? '選擇開始時間' : '選擇結束時間'}
        size="lg"
      >
        <View style={styles.modalContent}>
          <Text style={styles.modalText}>日期時間選擇器 (需實作)</Text>
          <Button
            onPress={() => setShowDatePicker(null)}
            fullWidth
            style={{ marginTop: 16 }}
          >
            確定
          </Button>
        </View>
      </Modal>

      <Modal
        visible={showRecurrenceModal}
        onClose={() => setShowRecurrenceModal(false)}
        title={event.recurrence ? "更新重複行程" : "設定重複規則"}
        size="lg"
      >
        <View style={styles.modalContent}>
          {event.recurrence ? (
            <>
              <Text style={styles.modalText}>
                這是重複行程的一部分。您想如何更新？
              </Text>
              <View style={styles.recurrenceOptions}>
                <Pressable
                  onPress={() => setRecurrenceScope('this')}
                  style={[styles.recurrenceOption, recurrenceScope === 'this' && styles.recurrenceOptionActive]}
                >
                  <Text style={[
                    styles.recurrenceOptionTitle,
                    recurrenceScope === 'this' && styles.recurrenceOptionTitleActive,
                  ]}>
                    僅此事件
                  </Text>
                  <Text style={[
                    styles.recurrenceOptionDesc,
                    recurrenceScope === 'this' && styles.recurrenceOptionDescActive,
                  ]}>
                    只修改這一次的行程
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => setRecurrenceScope('future')}
                  style={[styles.recurrenceOption, recurrenceScope === 'future' && styles.recurrenceOptionActive]}
                >
                  <Text style={[
                    styles.recurrenceOptionTitle,
                    recurrenceScope === 'future' && styles.recurrenceOptionTitleActive,
                  ]}>
                    此事件及未來
                  </Text>
                  <Text style={[
                    styles.recurrenceOptionDesc,
                    recurrenceScope === 'future' && styles.recurrenceOptionDescActive,
                  ]}>
                    修改這次以及之後所有的行程
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => setRecurrenceScope('all')}
                  style={[styles.recurrenceOption, recurrenceScope === 'all' && styles.recurrenceOptionActive]}
                >
                  <Text style={[
                    styles.recurrenceOptionTitle,
                    recurrenceScope === 'all' && styles.recurrenceOptionTitleActive,
                  ]}>
                    所有事件
                  </Text>
                  <Text style={[
                    styles.recurrenceOptionDesc,
                    recurrenceScope === 'all' && styles.recurrenceOptionDescActive,
                  ]}>
                    修改整個重複系列的所有行程
                  </Text>
                </Pressable>
              </View>
              <Button
                onPress={() => {
                  // TODO: handle recurrence update with scope
                  setShowRecurrenceModal(false);
                }}
                fullWidth
                style={{ marginTop: 16 }}
              >
                確定
              </Button>
            </>
          ) : (
            <>
              <Text style={styles.modalText}>重複規則設定 (需實作)</Text>
              <Button
                onPress={() => setShowRecurrenceModal(false)}
                fullWidth
                style={{ marginTop: 16 }}
              >
                確定
              </Button>
            </>
          )}
        </View>
      </Modal>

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
    borderBottomWidth: 1,
    borderBottomColor: '#2A3448',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    fontFamily: 'title',
  },
  saveButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#00D4FF',
  },
  saveButtonText: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'ui',
    color: '#0A0E17',
  },
  saveButtonTextDisabled: {
    opacity: 0.5,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 100,
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'ui',
    marginBottom: 16,
    opacity: 0.7,
  },
  row: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  datetimeButton: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    backgroundColor: '#121826',
  },
  datetimeLabel: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'ui',
    opacity: 0.5,
    marginBottom: 4,
  },
  datetimeValue: {
    fontSize: 16,
    fontFamily: 'ui',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  switchLabel: {
    fontSize: 16,
    fontFamily: 'ui',
  },
  pathSelector: {
    marginBottom: 20,
  },
  prioritySelector: {},
  selectorLabel: {
    fontSize: 13,
    fontWeight: '600',
    fontFamily: 'ui',
    marginBottom: 12,
    opacity: 0.7,
  },
  pathChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pathChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  pathChipActive: {
    borderWidth: 0,
  },
  pathChipText: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'ui',
    marginLeft: 6,
  },
  pathChipTextActive: {
    color: '#0A0E17',
  },
  priorityChips: {
    flexDirection: 'row',
    gap: 8,
  },
  priorityChip: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
  },
  priorityChipActive: {
    borderWidth: 0,
  },
  priorityChipText: {
    fontSize: 13,
    fontWeight: '700',
    fontFamily: 'title',
  },
  priorityChipTextActive: {
    color: '#0A0E17',
  },
  reminderRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  reminderChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  reminderText: {
    fontSize: 13,
    fontFamily: 'ui',
    marginLeft: 8,
  },
  reminderTextDisabled: {
    opacity: 0.5,
  },
  addReminderButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    backgroundColor: 'rgba(255,255,255,0.02)',
  },
  addReminderText: {
    fontSize: 14,
    fontWeight: '500',
    fontFamily: 'ui',
    marginLeft: 8,
  },
  recurrenceButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    backgroundColor: '#121826',
  },
  recurrenceInfo: {
    flex: 1,
  },
  recurrenceLabel: {
    fontSize: 13,
    fontWeight: '600',
    fontFamily: 'ui',
    opacity: 0.5,
    marginBottom: 4,
  },
  recurrenceValue: {
    fontSize: 16,
    fontFamily: 'ui',
  },
  recurrenceValueEmpty: {
    opacity: 0.5,
  },
  clearRecurrence: {
    marginTop: 12,
    paddingVertical: 8,
  },
  clearRecurrenceText: {
    fontSize: 14,
    fontWeight: '500',
    fontFamily: 'ui',
    textAlign: 'center',
    color: '#FF4466',
  },
  tagsInput: {
    marginBottom: 8,
  },
  tagsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  modalContent: {
    padding: 16,
    alignItems: 'center',
  },
  modalText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 24,
  },
  recurrenceOptions: {
    width: '100%',
    marginBottom: 16,
  },
  recurrenceOption: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    backgroundColor: 'rgba(255,255,255,0.03)',
    marginBottom: 8,
  },
  recurrenceOptionActive: {
    borderColor: '#00D4FF',
    backgroundColor: 'rgba(0, 212, 255, 0.1)',
  },
  recurrenceOptionTitle: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'ui',
  },
  recurrenceOptionTitleActive: {
    color: '#00D4FF',
  },
  recurrenceOptionDesc: {
    fontSize: 13,
    fontFamily: 'ui',
    opacity: 0.6,
    marginTop: 4,
  },
  recurrenceOptionDescActive: {
    color: '#00D4FF',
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