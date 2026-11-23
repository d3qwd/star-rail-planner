import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useUIStore } from '@/stores/uiStore';
import { useEventStore } from '@/stores/eventStore';
import { useCalendar } from '@/hooks/useCalendar';
import { useEffect, useState } from 'react';
import { CalendarHeader } from '@/components/calendar/CalendarHeader';
import { DayView } from '@/components/calendar/DayView';
import { EmptyState } from '@/components/calendar/EmptyState';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { format, startOfDay, isSameDay } from 'date-fns';
import { zhTW } from 'date-fns/locale';
import { router } from 'expo-router';

export default function CalendarScreen() {
  const { themeColors, activeTab, setActiveTab } = useUIStore();
  const { events, getEventsForDate, loadEvents } = useEventStore();
  const { currentDate, setCurrentDate, goToToday, goToPrev, goToNext, viewMode, setViewMode } = useCalendar();
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createDate, setCreateDate] = useState<Date>(new Date());

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const dayEvents = getEventsForDate(currentDate);
  const hasEvents = dayEvents.length > 0;

  const handleViewChange = (view: 'day' | 'week' | 'month') => {
    setViewMode(view);
    if (view === 'week') router.push('/(tabs)/week');
    else if (view === 'month') router.push('/(tabs)/month');
  };

  const handleEventPress = (event: any) => {
    setSelectedEventId(event.id);
    router.push(`/event/${event.id}`);
  };

  const handleTimeSlotPress = (date: Date) => {
    setCreateDate(date);
    setShowCreateModal(true);
  };

  return (
    <View style={styles.container}>
      <CalendarHeader
        currentDate={currentDate}
        onPrev={goToPrev}
        onNext={goToNext}
        onToday={goToToday}
        onViewChange={handleViewChange}
        currentView={viewMode}
      />

      <View style={styles.content}>
        {hasEvents ? (
          <DayView
            date={currentDate}
            events={dayEvents}
            onEventPress={handleEventPress}
            onTimeSlotPress={handleTimeSlotPress}
            selectedEventId={selectedEventId || undefined}
          />
        ) : (
          <EmptyState
            type="noEvents"
            actionLabel="新增行程"
            onAction={() => {
              setCreateDate(currentDate);
              setShowCreateModal(true);
            }}
          />
        )}
      </View>

      <Pressable
        style={styles.fab}
        onPress={() => {
          setCreateDate(currentDate);
          setShowCreateModal(true);
        }}
        accessibilityLabel="新增行程"
      >
        <Ionicons name="add" size={28} color={themeColors.background} />
      </Pressable>

      <Modal
        visible={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="新增行程"
        size="lg"
      >
        <View style={styles.modalContent}>
          <Text style={styles.modalText}>跳轉到建立行程頁面</Text>
          <Button
            onPress={() => {
              setShowCreateModal(false);
              router.push('/event/create');
            }}
            fullWidth
            style={{ marginTop: 16 }}
          >
            前往建立頁面
          </Button>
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
  content: {
    flex: 1,
  },
  fab: {
    position: 'absolute',
    bottom: 90,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#00D4FF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#00D4FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  modalContent: {
    padding: 8,
    alignItems: 'center',
  },
  modalText: {
    fontSize: 16,
    marginBottom: 8,
  },
});