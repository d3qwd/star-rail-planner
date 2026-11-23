import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useUIStore } from '@/stores/uiStore';
import { useEventStore } from '@/stores/eventStore';
import { useFocusAudio } from '@/services/audioService';
import { useEffect, useState } from 'react';
import { format, startOfDay, isSameDay, addMinutes } from 'date-fns';
import { zhTW } from 'date-fns/locale';
import type { Event } from '@/types';
import { EventBlock } from '@/components/calendar/EventBlock';
import { Progress } from '@/components/ui/Progress';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/calendar/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { router } from 'expo-router';

export default function PlanningScreen() {
  const { themeColors, currentCharacter } = useUIStore();
  const { events, getEventsForDate, loadEvents, getStatistics } = useEventStore();
  const { playFocusMusic, stopFocusMusic, playTimerComplete } = useFocusAudio();
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [focusDuration, setFocusDuration] = useState(25 * 60); // 25 minutes in seconds
  const [focusRemaining, setFocusRemaining] = useState(25 * 60);
  const [isFocusRunning, setIsFocusRunning] = useState(false);
  const [focusMode, setFocusMode] = useState<'pomodoro' | 'deepwork' | 'custom'>('pomodoro');
  const [showFocusModal, setShowFocusModal] = useState(false);
  const [dailyGoal, setDailyGoal] = useState(8 * 60); // 8 hours in minutes

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const todayEvents = getEventsForDate(new Date());
  const stats = getStatistics();
  const completedToday = todayEvents.filter((e) => e.completed).length;
  const totalToday = todayEvents.length;
  const focusMinutesToday = stats.focusSessionsToday || 0;
  const focusProgress = Math.min(focusMinutesToday / dailyGoal, 1);

  const FOCUS_PRESETS = [
    { label: '番茄鐘', duration: 25 * 60, mode: 'pomodoro' as const, icon: 'timer-outline' },
    { label: '深度工作', duration: 50 * 60, mode: 'deepwork' as const, icon: 'flask-outline' },
    { label: '短休息', duration: 5 * 60, mode: 'custom' as const, icon: 'moon-outline' },
    { label: '長休息', duration: 15 * 60, mode: 'custom' as const, icon: 'bed-outline' },
  ];

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isFocusRunning && focusRemaining > 0) {
      interval = setInterval(() => {
        setFocusRemaining((prev) => {
          if (prev <= 1) {
            setIsFocusRunning(false);
            playTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isFocusRunning, focusRemaining, playTimerComplete]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const startFocus = (duration: number, mode: 'pomodoro' | 'deepwork' | 'custom') => {
    setFocusDuration(duration);
    setFocusRemaining(duration);
    setFocusMode(mode);
    setIsFocusRunning(true);
    playFocusMusic(mode === 'pomodoro' ? 'focusTheme' : 'ambientSpace');
    setShowFocusModal(true);
  };

  const pauseFocus = () => {
    setIsFocusRunning(false);
  };

  const resetFocus = () => {
    setIsFocusRunning(false);
    setFocusRemaining(focusDuration);
    stopFocusMusic();
  };

  const completeFocus = () => {
    setIsFocusRunning(false);
    setFocusRemaining(0);
    stopFocusMusic();
    // TODO: Save focus session to database
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={false}
            onRefresh={loadEvents}
            colors={['#00D4FF']}
          />
        }
      >
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.greeting}>早安，開拓者</Text>
            <Text style={styles.date}>{format(new Date(), 'MM月dd日 EEEE', { locale: zhTW })}</Text>
          </View>
          <View style={styles.headerRight}>
            <Text style={styles.streak}>
              <Ionicons name="flame-outline" size={18} color="#FF9933" style={{ marginRight: 4 }} />
              {stats.currentStreak || 0} 天連續
            </Text>
          </View>
        </View>

        <Card style={styles.focusCard} variant="elevated">
          <View style={styles.focusHeader}>
            <Text style={styles.focusTitle}>專注模式</Text>
            <Ionicons name="rocket-outline" size={28} color={themeColors.primary} />
          </View>

          <View style={styles.timerDisplay}>
            <Text style={styles.timerText}>{formatTime(focusRemaining)}</Text>
          </View>

          <View style={styles.focusPresets}>
            {FOCUS_PRESETS.map((preset) => (
              <Pressable
                key={preset.label}
                onPress={() => startFocus(preset.duration, preset.mode)}
                style={[
                  styles.presetButton,
                  focusMode === preset.mode && focusRemaining === focusDuration && styles.presetButtonActive,
                ]}
              >
                <Ionicons name={preset.icon} size={20} color={focusMode === preset.mode && focusRemaining === focusDuration ? themeColors.background : themeColors.primary} />
                <Text style={[
                  styles.presetLabel,
                  focusMode === preset.mode && focusRemaining === focusDuration && styles.presetLabelActive,
                ]}>
                  {preset.label}
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.timerControls}>
            {isFocusRunning ? (
              <>
                <Button
                  variant="secondary"
                  onPress={pauseFocus}
                  size="md"
                  style={{ flex: 1, marginRight: 8 }}
                >
                  暫停
                </Button>
                <Button
                  variant="destructive"
                  onPress={resetFocus}
                  size="md"
                  style={{ flex: 1 }}
                >
                  重置
                </Button>
              </>
            ) : focusRemaining === 0 ? (
              <Button
                variant="primary"
                onPress={() => startFocus(focusDuration, focusMode)}
                size="lg"
                fullWidth
              >
                完成！開始新的一輪
              </Button>
            ) : (
              <Button
                variant="primary"
                onPress={() => setIsFocusRunning(true)}
                size="lg"
                fullWidth
              >
                開始專注
              </Button>
            )}
          </View>
        </Card>

        <Card style={styles.goalCard} variant="outlined">
          <View style={styles.goalHeader}>
            <Text style={styles.goalTitle}>今日專注目標</Text>
            <Text style={styles.goalProgress}>
              {focusMinutesToday} / {dailyGoal} 分鐘
            </Text>
          </View>
          <Progress
            value={focusProgress}
            size="md"
            color={themeColors.primary}
            trackColor={themeColors.border}
            showLabel
            label={`${Math.round(focusProgress * 100)}%`}
          />
        </Card>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>今日行程</Text>
          <Text style={styles.sectionSubtitle}>
            {completedToday} / {totalToday} 已完成
          </Text>
        </View>

        {todayEvents.length > 0 ? (
          <View style={styles.eventsList}>
            {todayEvents.map((event) => (
              <Pressable
                key={event.id}
                onPress={() => {
                  setSelectedEventId(event.id);
                  router.push(`/event/${event.id}`);
                }}
                style={styles.eventItem}
              >
                <EventBlock
                  event={event}
                  onPress={() => {
                    setSelectedEventId(event.id);
                    router.push(`/event/${event.id}`);
                  }}
                  compact
                />
              </Pressable>
            ))}
          </View>
        ) : (
          <EmptyState
            type="noEvents"
            title="今日無行程"
            message="享受輕鬆的一天，或新增一些計畫？"
          />
        )}

        <Card style={styles.statsCard} variant="elevated">
          <Text style={styles.statsTitle}>本週統計</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{stats.eventsCompleted || 0}</Text>
              <Text style={styles.statLabel}>已完成</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{stats.eventsTotal || 0}</Text>
              <Text style={styles.statLabel}>總行程</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{focusMinutesToday} 分鐘</Text>
              <Text style={styles.statLabel}>專注時間</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{stats.currentStreak || 0}</Text>
              <Text style={styles.statLabel}>連續天數</Text>
            </View>
          </View>
        </Card>
      </ScrollView>

      <Modal
        visible={showFocusModal}
        onClose={() => {
          if (!isFocusRunning) {
            setShowFocusModal(false);
            stopFocusMusic();
          }
        }}
        title={isFocusRunning ? '專注中...' : '專注完成'}
        size="md"
      >
        <View style={styles.focusModalContent}>
          <Text style={styles.focusModalTime}>{formatTime(focusRemaining)}</Text>
          {isFocusRunning ? (
            <>
              <Button
                variant="secondary"
                onPress={pauseFocus}
                fullWidth
                style={{ marginBottom: 8 }}
              >
                暫停
              </Button>
              <Button
                variant="destructive"
                onPress={resetFocus}
                fullWidth
              >
                結束專注
              </Button>
            </>
          ) : (
            <Button
              variant="primary"
              onPress={() => {
                setShowFocusModal(false);
                stopFocusMusic();
              }}
              fullWidth
            >
              太棒了！繼續加油
            </Button>
          )}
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 100,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  headerLeft: {},
  greeting: {
    fontSize: 28,
    fontWeight: '700',
    fontFamily: 'title',
    marginBottom: 4,
  },
  date: {
    fontSize: 14,
    fontFamily: 'ui',
    opacity: 0.6,
  },
  headerRight: {
    alignItems: 'flex-end',
  },
  streak: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'ui',
    flexDirection: 'row',
    alignItems: 'center',
  },
  focusCard: {
    marginBottom: 16,
  },
  focusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  focusTitle: {
    fontSize: 18,
    fontWeight: '700',
    fontFamily: 'title',
  },
  timerDisplay: {
    alignItems: 'center',
    marginBottom: 20,
  },
  timerText: {
    fontSize: 56,
    fontWeight: '700',
    fontFamily: 'mono',
  },
  focusPresets: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  presetButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 12,
    borderWidth: 1,
    backgroundColor: 'rgba(255,255,255,0.03)',
    marginHorizontal: 4,
  },
  presetButtonActive: {
    backgroundColor: '#00D4FF',
    borderColor: '#00D4FF',
  },
  presetLabel: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'ui',
    marginLeft: 6,
  },
  presetLabelActive: {
    color: '#0A0E17',
  },
  timerControls: {},
  goalCard: {
    marginBottom: 16,
  },
  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  goalTitle: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: 'title',
  },
  goalProgress: {
    fontSize: 13,
    fontFamily: 'mono',
    opacity: 0.7,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    fontFamily: 'title',
  },
  sectionSubtitle: {
    fontSize: 13,
    fontFamily: 'ui',
    opacity: 0.6,
  },
  eventsList: {
    marginBottom: 16,
  },
  eventItem: {
    marginBottom: 8,
  },
  statsCard: {
    marginBottom: 16,
  },
  statsTitle: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: 'title',
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    fontFamily: 'title',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    fontFamily: 'ui',
    opacity: 0.6,
  },
  focusModalContent: {
    alignItems: 'center',
    padding: 16,
  },
  focusModalTime: {
    fontSize: 48,
    fontWeight: '700',
    fontFamily: 'mono',
    marginBottom: 24,
  },
});

import { RefreshControl } from 'react-native';