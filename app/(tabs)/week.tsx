import { View, StyleSheet } from 'react-native';
import { useUIStore } from '@/stores/uiStore';
import { useEventStore } from '@/stores/eventStore';
import { useCalendar } from '@/hooks/useCalendar';
import { useEffect, useState } from 'react';
import { CalendarHeader } from '@/components/calendar/CalendarHeader';
import { WeekView } from '@/components/calendar/WeekView';
import { EmptyState } from '@/components/calendar/EmptyState';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { router } from 'expo-router';

export default function WeekScreen() {
  const { themeColors, activeTab, setActiveTab } = useUIStore();
  const { events, getEventsForDateRange, loadEvents } = useEventStore();
  const { currentDate, setCurrentDate, goToToday, goToPrev, goToNext, viewMode, setViewMode } = useCalendar();
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createDate, setCreateDate] = useState<Date>(new Date());

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(currentDate, { weekStartsOn: 1 });
  const weekEvents = getEventsForDateRange(weekStart, weekEnd);
  const hasEvents = weekEvents.length > 0;

  const handleViewChange = (view: 'day' | 'week' | 'month') => {
    setViewMode(view);
    if (view === 'day') router.push('/(tabs)/');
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
          <WeekView
            date={currentDate}
            events={weekEvents}
            onEventPress={handleEventPress}
            onTimeSlotPress={handleTimeSlotPress}
            selectedEventId={selectedEventId || undefined}
            weekStartsOn={1}
          />
        ) : (
          <EmptyState
            type="noEvents"
            title="本週無行程"
            message="這週看起來很輕鬆，要不要加個計畫？"
            actionLabel="新增行程"
            onAction={() => {
              setCreateDate(currentDate);
              setShowCreateModal(true);
            }}
          />
        )}
      </View>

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
  modalContent: {
    padding: 8,
    alignItems: 'center',
  },
  modalText: {
    fontSize: 16,
    marginBottom: 8,
  },
});