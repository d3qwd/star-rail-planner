import { View, Text, Pressable, ScrollView, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useUIStore } from '@/stores/uiStore';
import { useAudio } from '@/services/audioService';
import { Card } from '@/components/ui/Card';
import { Switch } from '@/components/ui/Switch';
import { Button } from '@/components/ui/Button';
import { Slider } from '@/components/ui/Slider';
import { router } from 'expo-router';

export default function AudioSettingsScreen() {
  const { themeColors, preferences, updatePreferences } = useUIStore();
  const { playSound, playMusic, stopMusic, preloadAll, volumes, isMusicPlaying, currentMusicTrack } = useAudio();

  const [masterVolume, setMasterVolume] = useState(volumes.master);
  const [musicVolume, setMusicVolume] = useState(volumes.music);
  const [sfxVolume, setSfxVolume] = useState(volumes.sfx);
  const [uiVolume, setUiVolume] = useState(volumes.ui);

  useEffect(() => {
    setMasterVolume(volumes.master);
    setMusicVolume(volumes.music);
    setSfxVolume(volumes.sfx);
    setUiVolume(volumes.ui);
  }, [volumes]);

  const handleMasterVolumeChange = (value: number) => {
    setMasterVolume(value);
    updatePreferences({ masterVolume: value });
  };

  const handleMusicVolumeChange = (value: number) => {
    setMusicVolume(value);
    updatePreferences({ musicVolume: value });
  };

  const handleSfxVolumeChange = (value: number) => {
    setSfxVolume(value);
    updatePreferences({ sfxVolume: value });
  };

  const handleUiVolumeChange = (value: number) => {
    setUiVolume(value);
    updatePreferences({ uiVolume: value });
  };

  const handleTestSound = async (soundName: string) => {
    await playSound(soundName as any);
  };

  const handlePlayFocusMusic = async () => {
    await playMusic('focus_ambient');
  };

  const handleStopMusic = () => {
    stopMusic();
  };

  const handlePreload = async () => {
    await preloadAll();
    Alert.alert('預載完成', '所有音效與音樂已預載入記憶體');
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={28} color={themeColors.textPrimary} />
        </Pressable>
        <Text style={styles.headerTitle}>音效與音樂</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Card style={styles.section} variant="outlined">
          <Text style={styles.sectionTitle}>音量控制</Text>

          <View style={styles.volumeSlider}>
            <View style={styles.volumeLabel}>
              <Text style={styles.volumeName}>總音量</Text>
              <Text style={styles.volumeValue}>{Math.round(masterVolume * 100)}%</Text>
            </View>
            <Slider
              value={masterVolume}
              onValueChange={handleMasterVolumeChange}
              min={0}
              max={1}
              step={0.05}
              trackColor={{ min: themeColors.border, max: themeColors.primary }}
              thumbColor={themeColors.background}
            />
          </View>

          <View style={styles.volumeSlider}>
            <View style={styles.volumeLabel}>
              <Text style={styles.volumeName}>背景音樂</Text>
              <Text style={styles.volumeValue}>{Math.round(musicVolume * 100)}%</Text>
            </View>
            <Slider
              value={musicVolume}
              onValueChange={handleMusicVolumeChange}
              min={0}
              max={1}
              step={0.05}
              trackColor={{ min: themeColors.border, max: themeColors.erudition }}
              thumbColor={themeColors.background}
            />
          </View>

          <View style={styles.volumeSlider}>
            <View style={styles.volumeLabel}>
              <Text style={styles.volumeName}>音效</Text>
              <Text style={styles.volumeValue}>{Math.round(sfxVolume * 100)}%</Text>
            </View>
            <Slider
              value={sfxVolume}
              onValueChange={handleSfxVolumeChange}
              min={0}
              max={1}
              step={0.05}
              trackColor={{ min: themeColors.border, max: themeColors.destruction }}
              thumbColor={themeColors.background}
            />
          </View>

          <View style={styles.volumeSlider}>
            <View style={styles.volumeLabel}>
              <Text style={styles.volumeName}>介面音效</Text>
              <Text style={styles.volumeValue}>{Math.round(uiVolume * 100)}%</Text>
            </View>
            <Slider
              value={uiVolume}
              onValueChange={handleUiVolumeChange}
              min={0}
              max={1}
              step={0.05}
              trackColor={{ min: themeColors.border, max: themeColors.harmony }}
              thumbColor={themeColors.background}
            />
          </View>
        </Card>

        <Card style={styles.section} variant="outlined">
          <Text style={styles.sectionTitle}>音效開關</Text>

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>UI 音效</Text>
              <Text style={styles.settingDesc}>按鈕、開關、通知等介面互動音效</Text>
            </View>
            <Switch
              value={preferences.uiSoundsEnabled ?? true}
              onValueChange={(v) => updatePreferences({ uiSoundsEnabled: v })}
              size="md"
            />
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>觸感回饋</Text>
              <Text style={styles.settingDesc}>操作時的振動回饋</Text>
            </View>
            <Switch
              value={preferences.hapticsEnabled ?? true}
              onValueChange={(v) => updatePreferences({ hapticsEnabled: v })}
              size="md"
            />
          </View>
        </Card>

        <Card style={styles.section} variant="outlined">
          <Text style={styles.sectionTitle}>專注模式音樂</Text>
          <Text style={styles.sectionSubtitle}>專注時段播放的背景音樂</Text>

          <View style={styles.musicControls}>
            <View style={styles.currentTrack}>
              <Ionicons
                name={isMusicPlaying ? 'pause-circle-outline' : 'play-circle-outline'}
                size={32}
                color={themeColors.primary}
              />
              <View style={styles.trackInfo}>
                <Text style={styles.trackName}>
                  {currentMusicTrack || '未播放'}
                </Text>
                <Text style={styles.trackStatus}>
                  {isMusicPlaying ? '正在播放' : '已停止'}
                </Text>
              </View>
            </View>

            <View style={styles.musicButtons}>
              <Button
                variant={isMusicPlaying ? 'secondary' : 'primary'}
                onPress={isMusicPlaying ? handleStopMusic : handlePlayFocusMusic}
                fullWidth
                style={{ marginBottom: 8 }}
              >
                {isMusicPlaying ? '停止音樂' : '播放專注音樂'}
              </Button>
              <Button variant="outline" onPress={() => handleTestSound('focus_start')} fullWidth>
                測試專注開始音效
              </Button>
            </View>
          </View>
        </Card>

        <Card style={styles.section} variant="outlined">
          <Text style={styles.sectionTitle}>音效測試</Text>

          <View style={styles.testGrid}>
            {[
              { name: 'button_press', label: '按鈕按下', icon: 'tap-outline' },
              { name: 'switch_toggle', label: '開關切換', icon: 'swap-horizontal-outline' },
              { name: 'success', label: '成功', icon: 'checkmark-circle-outline' },
              { name: 'error', label: '錯誤', icon: 'close-circle-outline' },
              { name: 'notification', label: '通知', icon: 'notifications-outline' },
              { name: 'reminder', label: '提醒', icon: 'alarm-outline' },
              { name: 'achievement', label: '成就', icon: 'trophy-outline' },
              { name: 'focus_start', label: '專注開始', icon: 'play-outline' },
              { name: 'focus_complete', label: '專注完成', icon: 'checkmark-done-outline' },
            ].map((sound) => (
              <Pressable
                key={sound.name}
                onPress={() => handleTestSound(sound.name as any)}
                style={styles.testButton}
              >
                <Ionicons name={sound.icon} size={24} color={themeColors.primary} style={styles.testIcon} />
                <Text style={styles.testLabel}>{sound.label}</Text>
              </Pressable>
            ))}
          </View>
        </Card>

        <Card style={styles.section} variant="outlined">
          <Text style={styles.sectionTitle}>快取管理</Text>

          <View style={styles.cacheButtons}>
            <Button variant="outline" onPress={handlePreload} fullWidth style={{ marginBottom: 8 }}>
              預載所有音效與音樂
            </Button>
            <Button variant="ghost" onPress={() => Alert.alert('清除快取', '此功能將在未來版本提供')} fullWidth>
              清除音頻快取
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
  volumeSlider: {
    marginBottom: 20,
  },
  volumeLabel: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  volumeName: {
    fontSize: 15,
    fontFamily: 'ui',
  },
  volumeValue: {
    fontSize: 14,
    fontFamily: 'mono',
    color: '#00D4FF',
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#2A3448',
  },
  settingInfo: {
    flex: 1,
  },
  settingLabel: {
    fontSize: 15,
    fontFamily: 'ui',
    marginBottom: 2,
  },
  settingDesc: {
    fontSize: 12,
    fontFamily: 'ui',
    opacity: 0.5,
  },
  musicControls: {
    gap: 16,
  },
  currentTrack: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: 12,
    backgroundColor: 'rgba(0, 212, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.2)',
  },
  trackInfo: {
    flex: 1,
  },
  trackName: {
    fontSize: 15,
    fontWeight: '600',
    fontFamily: 'ui',
  },
  trackStatus: {
    fontSize: 12,
    fontFamily: 'ui',
    opacity: 0.5,
  },
  musicButtons: {
    gap: 8,
  },
  testGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  testButton: {
    flex: 1,
    minWidth: '30%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  testIcon: {
    marginRight: 4,
  },
  testLabel: {
    fontSize: 13,
    fontFamily: 'ui',
  },
  cacheButtons: {
    gap: 8,
  },
});

import { useState, useEffect } from 'react';