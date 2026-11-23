import { View, Text, Pressable, ScrollView, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useUIStore } from '@/stores/uiStore';
import { useNotifications } from '@/services/notificationService';
import { Card } from '@/components/ui/Card';
import { Switch } from '@/components/ui/Switch';
import { Button } from '@/components/ui/Button';
import { TimePicker } from '@/components/ui/TimePicker';
import { router } from 'expo-router';
import { Linking, Platform } from 'react-native';

const NOTIFICATION_CHANNELS = [
  { id: 'event_reminder', name: '行程提醒', description: '一般行程開始前的提醒', importance: 'high' },
  { id: 'event_urgent', name: '緊急行程', description: '高優先級或準時行程的提醒', importance: 'max' },
  { id: 'daily_summary', name: '每日摘要', description: '早安/晚安問候與每日回顧', importance: 'default' },
  { id: 'achievement', name: '成就解鎖', description: '獲得成就時的通知', importance: 'high' },
];

export default function NotificationSettingsScreen() {
  const { themeColors, preferences, updatePreferences, notificationPermission, setNotificationPermission } = useUIStore();
  const { initialize, scheduleDaily } = useNotifications();
  const [dailySummaryTime, setDailySummaryTime] = useState('08:00');
  const [eveningReviewTime, setEveningReviewTime] = useState('22:00');
  const [channelToggles, setChannelToggles] = useState({
    event_reminder: true,
    event_urgent: true,
    daily_summary: true,
    achievement: true,
  });

  useEffect(() => {
    const loadSettings = async () => {
      const time = preferences.dailySummaryTime || '08:00';
      const [hours, minutes] = time.split(':');
      setDailySummaryTime(`${hours.padStart(2, '0')}:${minutes.padStart(2, '0')}`);
    };
    loadSettings();
  }, [preferences.dailySummaryTime]);

  const handleToggleChannel = (channelId: string) => {
    setChannelToggles(prev => ({ ...prev, [channelId]: !prev[channelId] }));
  };

  const handleTestNotification = async (channelId: string) => {
    // TODO: Send test notification
    Alert.alert('測試通知', `已發送測試通知到 ${channelId} 頻道`);
  };

  const handleOpenSystemSettings = () => {
    if (Platform.OS === 'ios') {
      Linking.openURL('app-settings:');
    } else {
      Linking.openSettings();
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={28} color={themeColors.textPrimary} />
        </Pressable>
        <Text style={styles.headerTitle}>通知設定</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Card style={styles.section} variant="outlined">
          <Text style={styles.sectionTitle}>通知權限</Text>

          <View style={styles.permissionRow}>
            <View style={styles.permissionInfo}>
              <Text style={styles.permissionStatus}>
                {notificationPermission === 'granted' ? '✅ 已授權' :
                 notificationPermission === 'denied' ? '❌ 已拒絕' : '⏳ 未決定'}
              </Text>
              <Text style={styles.permissionDesc}>
                {notificationPermission === 'granted'
                  ? '通知權限已開啟，您將收到行程提醒'
                  : notificationPermission === 'denied'
                  ? '通知權限被拒絕，請在系統設定中開啟'
                  : '尚未請求通知權限'}
              </Text>
            </View>
            {notificationPermission !== 'granted' && (
              <Button
                variant="primary"
                size="sm"
                onPress={async () => {
                  const granted = await initialize();
                  setNotificationPermission(granted ? 'granted' : 'denied');
                }}
              >
                {notificationPermission === 'denied' ? '前往設定' : '啟用通知'}
              </Button>
            )}
          </View>
        </Card>

        <Card style={styles.section} variant="outlined">
          <Text style={styles.sectionTitle}>通知頻道</Text>
          <Text style={styles.sectionSubtitle}>各類通知獨立開關，緊急通知會繞過勿擾模式</Text>

          {NOTIFICATION_CHANNELS.map((channel) => (
            <View key={channel.id} style={styles.channelRow}>
              <View style={styles.channelInfo}>
                <Text style={styles.channelName}>{channel.name}</Text>
                <Text style={styles.channelDesc}>{channel.description}</Text>
                <View style={styles.channelMeta}>
                  <Badge variant="info" size="sm">重要性: {channel.importance}</Badge>
                </View>
              </View>
              <Switch
                value={channelToggles[channel.id]}
                onValueChange={() => handleToggleChannel(channel.id)}
                size="md"
              />
            </View>
          ))}
        </Card>

        <Card style={styles.section} variant="outlined">
          <Text style={styles.sectionTitle}>每日摘要</Text>

          <View style={styles.timePickerRow}>
            <View style={styles.timePickerItem}>
              <Text style={styles.timePickerLabel}>早安摘要</Text>
              <Pressable style={styles.timePickerButton} onPress={() => {}}>
                <Text style={styles.timePickerValue}>{dailySummaryTime}</Text>
                <Ionicons name="time-outline" size={20} color={themeColors.textMuted} />
              </Pressable>
            </View>
            <View style={styles.timePickerItem}>
              <Text style={styles.timePickerLabel}>晚安回顧</Text>
              <Pressable style={styles.timePickerButton} onPress={() => {}}>
                <Text style={styles.timePickerValue}>{eveningReviewTime}</Text>
                <Ionicons name="time-outline" size={20} color={themeColors.textMuted} />
              </Pressable>
            </View>
          </View>

          <Button
            variant="outline"
            onPress={() => {
              const [hours, minutes] = dailySummaryTime.split(':').map(Number);
              scheduleDaily(hours, minutes);
              Alert.alert('已設定', `每日摘要將在 ${dailySummaryTime} 發送`);
            }}
            fullWidth
            style={{ marginTop: 16 }}
          >
            套用時間
          </Button>
        </Card>

        <Card style={styles.section} variant="outlined">
          <Text style={styles.sectionTitle}>預設提醒</Text>
          <Text style={styles.sectionSubtitle}>新建行程時自動套用的提醒設定</Text>

          <View style={styles.reminderPresets}>
            {['5分鐘前', '15分鐘前', '30分鐘前', '1小時前', '1天前'].map((preset) => (
              <Pressable
                key={preset}
                style={[
                  styles.reminderPreset,
                  preferences.defaultReminders?.includes(preset) && styles.reminderPresetActive,
                ]}
                onPress={() => {
                  const current = preferences.defaultReminders || [];
                  const updated = current.includes(preset)
                    ? current.filter(p => p !== preset)
                    : [...current, preset];
                  updatePreferences({ defaultReminders: updated });
                }}
              >
                <Text style={[
                  styles.reminderPresetText,
                  preferences.defaultReminders?.includes(preset) && styles.reminderPresetTextActive,
                ]}>
                  {preset}
                </Text>
              </Pressable>
            ))}
          </View>
        </Card>

        <Card style={styles.section} variant="outlined">
          <Text style={styles.sectionTitle}>測試通知</Text>

          <View style={styles.testButtons}>
            <Button
              variant="primary"
              onPress={() => handleTestNotification('event_reminder')}
              fullWidth
              style={{ marginBottom: 8 }}
            >
              發送測試行程提醒
            </Button>
            <Button
              variant="secondary"
              onPress={() => handleTestNotification('achievement')}
              fullWidth
            >
              發送測試成就通知
            </Button>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#2A3448',
  },
  backButton: {
    padding: 8,
    marginRight: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    fontFamily: 'title',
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
  sectionSubtitle: {
    fontSize: 13,
    fontFamily: 'ui',
    opacity: 0.5,
    marginBottom: 16,
  },
  permissionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  permissionInfo: {
    flex: 1,
  },
  permissionStatus: {
    fontSize: 15,
    fontWeight: '600',
    fontFamily: 'ui',
    marginBottom: 4,
  },
  permissionDesc: {
    fontSize: 13,
    fontFamily: 'ui',
    opacity: 0.6,
  },
  channelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#2A3448',
  },
  channelInfo: {
    flex: 1,
  },
  channelName: {
    fontSize: 15,
    fontWeight: '600',
    fontFamily: 'ui',
    marginBottom: 2,
  },
  channelDesc: {
    fontSize: 12,
    fontFamily: 'ui',
    opacity: 0.6,
    marginBottom: 4,
  },
  channelMeta: {
    flexDirection: 'row',
    gap: 8,
  },
  timePickerRow: {
    flexDirection: 'row',
    gap: 16,
  },
  timePickerItem: {
    flex: 1,
  },
  timePickerLabel: {
    fontSize: 13,
    fontWeight: '600',
    fontFamily: 'ui',
    opacity: 0.5,
    marginBottom: 8,
  },
  timePickerButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    backgroundColor: '#121826',
  },
  timePickerValue: {
    fontSize: 16,
    fontFamily: 'mono',
  },
  reminderPresets: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  reminderPreset: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  reminderPresetActive: {
    borderColor: '#00D4FF',
    backgroundColor: 'rgba(0, 212, 255, 0.1)',
  },
  reminderPresetText: {
    fontSize: 13,
    fontFamily: 'ui',
  },
  reminderPresetTextActive: {
    color: '#00D4FF',
    fontWeight: '600',
  },
  testButtons: {
    gap: 8,
  },
});

import { useState, useEffect } from 'react';