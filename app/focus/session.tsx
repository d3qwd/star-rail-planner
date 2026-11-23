import { View, Text, Pressable, StyleSheet, Animated, Easing } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useUIStore } from '@/stores/uiStore';
import { useFocusAudio, useAudio } from '@/services/audioService';
import { useEventStore } from '@/stores/eventStore';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Progress } from '@/components/ui/Progress';
import { router } from 'expo-router';
import { CHARACTERS, PATH_COLORS } from '@/constants';
import { useEffect, useRef, useState } from 'react';

const SESSION_TYPES = [
  { id: 'pomodoro', name: '番茄鐘', duration: 25 * 60, breakDuration: 5 * 60, color: '#FF3366', icon: 'flame-outline' },
  { id: 'deep_work', name: '深度工作', duration: 50 * 60, breakDuration: 10 * 60, color: '#9966FF', icon: 'flash-outline' },
  { id: 'short_break', name: '短暫休息', duration: 5 * 60, breakDuration: 0, color: '#00CC99', icon: 'cafe-outline' },
  { id: 'long_break', name: '長時間休息', duration: 15 * 60, breakDuration: 0, color: '#00FFCC', icon: 'bed-outline' },
  { id: 'custom', name: '自訂', duration: 25 * 60, breakDuration: 5 * 60, color: '#00D4FF', icon: 'settings-outline' },
];

export default function FocusSessionScreen() {
  const { themeColors, currentCharacter, getPathColor } = useUIStore();
  const { playSound, playMusic, stopMusic } = useAudio();
  const { playFocusSound, playBreakSound, startFocusMusic, stopFocusMusic } = useFocusAudio();
  const { addFocusSession, getStatistics } = useEventStore();

  const character = CHARACTERS.find(c => c.id === currentCharacter) || CHARACTERS[0];
  const pathColor = getPathColor(character.path);
  const stats = getStatistics();

  const [sessionType, setSessionType] = useState<'pomodoro' | 'deep_work' | 'short_break' | 'long_break' | 'custom'>('pomodoro');
  const [phase, setPhase] = useState<'idle' | 'focus' | 'break' | 'completed'>('idle');
  const [timeRemaining, setTimeRemaining] = useState(25 * 60);
  const [totalTime, setTotalTime] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [customMinutes, setCustomMinutes] = useState(25);
  const [customBreakMinutes, setCustomBreakMinutes] = useState(5);
  const [completedSessions, setCompletedSessions] = useState(0);

  const progressAnim = useRef(new Animated.Value(0)).current;
  const circleAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const config = SESSION_TYPES.find(s => s.id === sessionType);
    if (config) {
      setTimeRemaining(config.duration);
      setTotalTime(config.duration);
    }
  }, [sessionType]);

  useEffect(() => {
    if (phase === 'focus' && isRunning) {
      pulseAnim.setValue(1);
      Animated.loop(
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        })
      ).start();
    } else {
      pulseAnim.stopAnimation();
      Animated.timing(pulseAnim, { toValue: 1, duration: 300, useNativeDriver: false }).start();
    }
  }, [phase, isRunning]);

  const tick = () => {
    if (timeRemaining > 0) {
      setTimeRemaining(prev => prev - 1);
      const progress = 1 - (timeRemaining - 1) / totalTime;
      Animated.timing(progressAnim, { toValue: progress, duration: 1000, useNativeDriver: false }).start();
      Animated.timing(circleAnim, { toValue: progress * 2 * Math.PI, duration: 1000, useNativeDriver: false }).start();
    } else {
      handlePhaseComplete();
    }
  };

  const handlePhaseComplete = async () => {
    setIsRunning(false);

    if (phase === 'focus') {
      await playFocusSound('focus_complete');
      const config = SESSION_TYPES.find(s => s.id === sessionType);
      if (config && config.breakDuration > 0) {
        setPhase('break');
        setTimeRemaining(config.breakDuration);
        setTotalTime(config.breakDuration);
        await playBreakSound();
        if (config.breakDuration > 0) {
          await startFocusMusic('break_ambient');
        }
      } else {
        setPhase('completed');
        setCompletedSessions(prev => prev + 1);
        await playFocusSound('achievement');
        // Save focus session
        await addFocusSession({
          type: sessionType as any,
          startTime: new Date(Date.now() - (SESSION_TYPES.find(s => s.id === sessionType)?.duration || 0) * 1000).toISOString(),
          endTime: new Date().toISOString(),
          duration: SESSION_TYPES.find(s => s.id === sessionType)?.duration || 0,
          completed: true,
        });
      }
    } else if (phase === 'break') {
      await playBreakSound();
      setPhase('completed');
      setCompletedSessions(prev => prev + 1);
    }

    progressAnim.setValue(1);
    circleAnim.setValue(2 * Math.PI);
  };

  const handleStart = async () => {
    if (phase === 'idle') {
      setPhase('focus');
      await playFocusSound('focus_start');
      await startFocusMusic('focus_ambient');
    }
    setIsRunning(true);
  };

  const handlePause = () => {
    setIsRunning(false);
  };

  const handleReset = async () => {
    setIsRunning(false);
    setPhase('idle');
    const config = SESSION_TYPES.find(s => s.id === sessionType);
    if (config) {
      setTimeRemaining(config.duration);
      setTotalTime(config.duration);
    }
    progressAnim.setValue(0);
    circleAnim.setValue(0);
    await stopFocusMusic();
  };

  const handleSkipBreak = async () => {
    if (phase === 'break') {
      await handlePhaseComplete();
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const currentConfig = SESSION_TYPES.find(s => s.id === sessionType);

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.backgroundRing, { borderColor: currentConfig?.color || pathColor }]} />

      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={28} color={themeColors.textPrimary} />
        </Pressable>
        <View style={styles.headerCenter} />
        <Pressable onPress={() => router.back()} style={styles.closeButton}>
          <Ionicons name="close-outline" size={28} color={themeColors.textPrimary} />
        </Pressable>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.characterSection}>
          <View style={[styles.characterCard, { borderColor: pathColor }]}>
            <View style={styles.characterAvatar}>
              <Text style={styles.avatarText}>{character.name[0]}</Text>
            </View>
            <Text style={styles.characterName}>{character.name}</Text>
            <Text style={styles.characterPath}>{character.path}</Text>
          </View>

          <View style={styles.sessionTypeSelector}>
            {SESSION_TYPES.map((type) => (
              <Pressable
                key={type.id}
                onPress={() => {
                  if (type.id === 'custom') {
                    // Custom handled separately
                  } else {
                    setSessionType(type.id as any);
                  }
                }}
                style={[
                  styles.sessionTypeButton,
                  sessionType === type.id && styles.sessionTypeActive,
                  { borderColor: type.color },
                ]}
              >
                <Ionicons name={type.icon} size={20} color={sessionType === type.id ? type.color : themeColors.textMuted} />
                <Text style={[
                  styles.sessionTypeLabel,
                  sessionType === type.id && { color: type.color },
                ]}>
                  {type.name}
                </Text>
              </Pressable>
            ))}
          </View>

          {sessionType === 'custom' && (
            <View style={styles.customInput}>
              <View style={styles.customField}>
                <Text style={styles.customLabel}>專注時長 (分鐘)</Text>
                <Pressable style={styles.customValue} onPress={() => {}}>
                  <Text style={styles.customValueText}>{customMinutes}</Text>
                </Pressable>
              </View>
              <View style={styles.customField}>
                <Text style={styles.customLabel}>休息時長 (分鐘)</Text>
                <Pressable style={styles.customValue} onPress={() => {}}>
                  <Text style={styles.customValueText}>{customBreakMinutes}</Text>
                </Pressable>
              </View>
            </View>
          )}
        </View>

        <View style={styles.timerSection}>
          <Animated.View
            style={[
              styles.timerCircle,
              { borderColor: phase === 'focus' ? (currentConfig?.color || pathColor) : phase === 'break' ? '#00CC99' : '#FFCC00' },
            ]}
          >
            <Animated.View
              style={[
                styles.timerCircleProgress,
                {
                  transform: [{ rotate: circleAnim.interpolate({ inputRange: [0, 2 * Math.PI], outputRange: ['0deg', '360deg'] }) }],
                },
              ]}
            />
            <Animated.View style={[styles.pulseRing, { borderColor: phase === 'focus' ? (currentConfig?.color || pathColor) : '#00CC99' }, { transform: [{ scale: pulseAnim }] }}] />
            <View style={styles.timerContent}>
              <Text style={styles.phaseLabel}>
                {phase === 'focus' ? '專注中' : phase === 'break' ? '休息中' : phase === 'completed' ? '完成！' : '準備開始'}
              </Text>
              <Text style={styles.timerText}>{formatTime(timeRemaining)}</Text>
              <Text style={styles.sessionTypeText}>{currentConfig?.name || '自訂'}</Text>
            </View>
          </Animated.View>

          <Progress
            value={progressAnim}
            color={phase === 'focus' ? (currentConfig?.color || pathColor) : '#00CC99'}
            trackColor={themeColors.border}
            height={6}
            style={styles.linearProgress}
          />

          <View style={styles.controls}>
            {phase === 'idle' && (
              <Button variant="primary" onPress={handleStart} size="lg" fullWidth leftIcon={<Ionicons name="play-outline" size={24} />}>
                開始專注
              </Button>
            )}

            {phase === 'focus' && isRunning && (
              <View style={styles.controlRow}>
                <Button variant="secondary" onPress={handlePause} size="lg" leftIcon={<Ionicons name="pause-outline" size={24} />}>
                  暫停
                </Button>
                <Button variant="ghost" onPress={handleReset} size="lg" leftIcon={<Ionicons name="refresh-outline" size={24} />} style={{ flex: 1 }}>
                  重置
                </Button>
              </View>
            )}

            {phase === 'focus' && !isRunning && (
              <View style={styles.controlRow}>
                <Button variant="primary" onPress={handleStart} size="lg" leftIcon={<Ionicons name="play-outline" size={24} />}>
                  繼續
                </Button>
                <Button variant="ghost" onPress={handleReset} size="lg" leftIcon={<Ionicons name="refresh-outline" size={24} />} style={{ flex: 1 }}>
                  重置
                </Button>
              </View>
            )}

            {phase === 'break' && (
              <View style={styles.controlRow}>
                <Button variant="secondary" onPress={handleSkipBreak} size="lg" leftIcon={<Ionicons name="skip-forward-outline" size={24} />}>
                  跳過休息
                </Button>
                <Button variant="ghost" onPress={handleReset} size="lg" leftIcon={<Ionicons name="refresh-outline" size={24} />} style={{ flex: 1 }}>
                  重置
                </Button>
              </View>
            )}

            {phase === 'completed' && (
              <Button variant="primary" onPress={handleReset} size="lg" fullWidth leftIcon={<Ionicons name="refresh-outline" size={24} />}>
                再來一次
              </Button>
            )}
          </View>
        </View>

        <Card style={styles.statsCard} variant="outlined">
          <Text style={styles.statsTitle}>今日專注統計</Text>
          <View style={styles.statsGrid}>
            {[
              { label: '完成次數', value: completedSessions + stats.totalFocusSessions, icon: 'checkmark-done-outline', color: themeColors.success },
              { label: '專注時長', value: `${Math.floor((stats.totalFocusTime + completedSessions * (currentConfig?.duration || 0)) / 60)} 分鐘`, icon: 'timer-outline', color: themeColors.erudition },
              { label: '連續天數', value: `${stats.currentStreak} 天`, icon: 'flame-outline', color: themeColors.destruction },
            ].map((stat) => (
              <View key={stat.label} style={styles.statItem}>
                <View style={[styles.statIcon, { backgroundColor: `${stat.color}20` }]}>
                  <Ionicons name={stat.icon} size={20} color={stat.color} />
                </View>
                <Text style={styles.statValue}>{stat.value}</Text>
                <Text style={styles.statLabel}>{stat.label}</Text>
              </View>
            ))}
          </View>
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0E17',
  },
  backgroundRing: {
    position: 'absolute',
    top: -200,
    left: -200,
    width: 600,
    height: 600,
    borderRadius: 300,
    borderWidth: 1,
    opacity: 0.05,
    pointerEvents: 'none',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    padding: 8,
  },
  headerCenter: {
    flex: 1,
  },
  closeButton: {
    padding: 8,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 100,
    alignItems: 'center',
  },
  characterSection: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 24,
  },
  characterCard: {
    alignItems: 'center',
    padding: 20,
    borderRadius: 24,
    borderWidth: 2,
    backgroundColor: 'rgba(255,255,255,0.03)',
    marginBottom: 20,
  },
  characterAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#121826',
    marginBottom: 12,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: '700',
    fontFamily: 'title',
  },
  characterName: {
    fontSize: 20,
    fontWeight: '700',
    fontFamily: 'title',
  },
  characterPath: {
    fontSize: 13,
    fontFamily: 'ui',
    opacity: 0.6,
  },
  sessionTypeSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 16,
  },
  sessionTypeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
    borderWidth: 2,
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  sessionTypeActive: {
    backgroundColor: 'rgba(0, 212, 255, 0.1)',
  },
  sessionTypeLabel: {
    fontSize: 13,
    fontWeight: '600',
    fontFamily: 'ui',
  },
  customInput: {
    flexDirection: 'row',
    gap: 16,
    paddingHorizontal: 16,
  },
  customField: {
    flex: 1,
  },
  customLabel: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'ui',
    opacity: 0.5,
    marginBottom: 4,
  },
  customValue: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    backgroundColor: 'rgba(255,255,255,0.03)',
    alignItems: 'center',
  },
  customValueText: {
    fontSize: 18,
    fontWeight: '700',
    fontFamily: 'title',
  },
  timerSection: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 24,
  },
  timerCircle: {
    width: 280,
    height: 280,
    borderRadius: 140,
    borderWidth: 8,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    marginBottom: 16,
  },
  timerCircleProgress: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 140,
    borderWidth: 8,
    borderColor: 'transparent',
  },
  pulseRing: {
    position: 'absolute',
    top: -8,
    left: -8,
    right: -8,
    bottom: -8,
    borderRadius: 148,
    borderWidth: 2,
    opacity: 0.4,
  },
  timerContent: {
    alignItems: 'center',
  },
  phaseLabel: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'ui',
    opacity: 0.7,
    marginBottom: 4,
  },
  timerText: {
    fontSize: 56,
    fontWeight: '700',
    fontFamily: 'mono',
    fontVariant: ['tabular-nums'],
    lineHeight: 64,
  },
  sessionTypeText: {
    fontSize: 14,
    fontFamily: 'ui',
    opacity: 0.5,
    marginTop: 4,
  },
  linearProgress: {
    width: 280,
    marginBottom: 24,
    borderRadius: 3,
  },
  controls: {
    width: 280,
    gap: 12,
  },
  controlRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statsCard: {
    width: '100%',
    marginBottom: 16,
  },
  statsTitle: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'ui',
    marginBottom: 16,
    opacity: 0.7,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: 'title',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 11,
    fontFamily: 'ui',
    opacity: 0.6,
    textAlign: 'center',
  },
});