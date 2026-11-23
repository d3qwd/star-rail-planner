import { View, StyleSheet } from 'react-native';
import { useUIStore } from '@/stores/uiStore';
import { useEventStore } from '@/stores/eventStore';
import { useCalendar } from '@/hooks/useCalendar';
import { useEffect, useState } from 'react';
import { CalendarHeader } from '@/components/calendar/CalendarHeader';
import { MonthView } from '@/components/calendar/MonthView';
import { EmptyState } from '@/components/calendar/EmptyState';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { router } from 'expo-router';

export default function MonthScreen() {
  const { themeColors, activeTab, setActiveTab } = useUIStore();
  const { events, getEventsForDateRange, loadEvents } = useEventStore();
  const { currentDate, setCurrentDate, goToToday, goToPrev, goToNext, viewMode, setViewMode } = useCalendar();
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createDate, setCreateDate] = useState<Date>(new Date());

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const monthEvents = getEventsForDateRange(monthStart, monthEnd);
  const hasEvents = monthEvents.length > 0;

  const handleViewChange = (view: 'day' | 'week' | 'month') => {
    setViewMode(view);
    if (view === 'day') router.push('/(tabs)/');
    else if (view === 'week') router.push('/(tabs)/week');
  };

  const handleEventPress = (event: any) => {
    setSelectedEventId(event.id);
    router.push(`/event/${event.id}`);
  };

  const handleDayPress = (date: Date) => {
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
          <MonthView
            date={currentDate}
            events={monthEvents}
            onEventPress={handleEventPress}
            onDayPress={handleDayPress}
            selectedDate={currentDate}
            weekStartsOn={1}
          />
        ) : (
          <EmptyState
            type="noEvents"
            title="本月無行程"
            message="這個月看起來很空閒，規劃一些有趣的事吧"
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