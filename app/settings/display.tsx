import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useUIStore } from '@/stores/uiStore';
import { Card } from '@/components/ui/Card';
import { Switch } from '@/components/ui/Switch';
import { Button } from '@/components/ui/Button';
import { Slider } from '@/components/ui/Slider';
import { router } from 'expo-router';

export default function DisplaySettingsScreen() {
  const { themeColors, preferences, updatePreferences, reduceMotion, setReduceMotion, highContrast, setHighContrast, fontScale, setFontScale } = useUIStore();

  const [showWeekNumbers, setShowWeekNumbers] = useState(preferences.showWeekNumbers ?? false);
  const [startWeekOnMonday, setStartWeekOnMonday] = useState(preferences.startWeekOnMonday ?? true);
  const [showEventCounts, setShowEventCounts] = useState(preferences.showEventCounts ?? true);
  const [compactMode, setCompactMode] = useState(preferences.compactMode ?? false);
  const [defaultView, setDefaultView] = useState(preferences.defaultView || 'day');
  const [timeFormat, setTimeFormat] = useState(preferences.timeFormat || '24h');

  const handleTimeFormatChange = (format: '12h' | '24h') => {
    setTimeFormat(format);
    updatePreferences({ timeFormat: format });
  };

  const handleDefaultViewChange = (view: 'day' | 'week' | 'month') => {
    setDefaultView(view);
    updatePreferences({ defaultView: view });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={28} color={themeColors.textPrimary} />
        </Pressable>
        <Text style={styles.headerTitle}>顯示設定</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Card style={styles.section} variant="outlined">
          <Text style={styles.sectionTitle}>日曆顯示</Text>

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>預設視圖</Text>
              <Text style={styles.settingDesc}>開啟應用時的預設日曆檢視模式</Text>
            </View>
            <View style={styles.viewSelector}>
              {['day', 'week', 'month'].map((view) => (
                <Pressable
                  key={view}
                  onPress={() => handleDefaultViewChange(view as any)}
                  style={[
                    styles.viewOption,
                    defaultView === view && styles.viewOptionActive,
                  ]}
                >
                  <Text style={[
                    styles.viewOptionText,
                    defaultView === view && styles.viewOptionTextActive,
                  ]}>
                    {view === 'day' ? '日' : view === 'week' ? '週' : '月'}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>週數顯示</Text>
              <Text style={styles.settingDesc}>在月曆與週曆中顯示年度週數</Text>
            </View>
            <Switch
              value={showWeekNumbers}
              onValueChange={(v) => {
                setShowWeekNumbers(v);
                updatePreferences({ showWeekNumbers: v });
              }}
              size="md"
            />
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>週一為週首</Text>
              <Text style={styles.settingDesc}>週曆以週一開始（關閉則為週日）</Text>
            </View>
            <Switch
              value={startWeekOnMonday}
              onValueChange={(v) => {
                setStartWeekOnMonday(v);
                updatePreferences({ startWeekOnMonday: v });
              }}
              size="md"
            />
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>事件計數</Text>
              <Text style={styles.settingDesc}>在月曆日期上顯示當天事件數量</Text>
            </View>
            <Switch
              value={showEventCounts}
              onValueChange={(v) => {
                setShowEventCounts(v);
                updatePreferences({ showEventCounts: v });
              }}
              size="md"
            />
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>緊湊模式</Text>
              <Text style={styles.settingDesc}>縮減間距，在螢幕顯示更多內容</Text>
            </View>
            <Switch
              value={compactMode}
              onValueChange={(v) => {
                setCompactMode(v);
                updatePreferences({ compactMode: v });
              }}
              size="md"
            />
          </View>
        </Card>

        <Card style={styles.section} variant="outlined">
          <Text style={styles.sectionTitle}>時間格式</Text>

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>時間制式</Text>
              <Text style={styles.settingDesc}>24 小時制或 12 小時制 (AM/PM)</Text>
            </View>
            <View style={styles.timeFormatSelector}>
              {['24h', '12h'].map((format) => (
                <Pressable
                  key={format}
                  onPress={() => handleTimeFormatChange(format as any)}
                  style={[
                    styles.formatOption,
                    timeFormat === format && styles.formatOptionActive,
                  ]}
                >
                  <Text style={[
                    styles.formatOptionText,
                    timeFormat === format && styles.formatOptionTextActive,
                  ]}>
                    {format === '24h' ? '24 小時制' : '12 小時制 (AM/PM)'}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>顯示秒數</Text>
              <Text style={styles.settingDesc}>在時間選擇器與顯示中包含秒數</Text>
            </View>
            <Switch
              value={preferences.showSeconds ?? false}
              onValueChange={(v) => updatePreferences({ showSeconds: v })}
              size="md"
            />
          </View>
        </Card>

        <Card style={styles.section} variant="outlined">
          <Text style={styles.sectionTitle}>字體與大小</Text>

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>字體縮放</Text>
              <Text style={styles.settingDesc}>調整全應用字體大小比例</Text>
            </View>
          </View>
          <View style={styles.fontScaleSlider}>
            <Text style={styles.fontScaleLabel}>小</Text>
            <Slider
              value={fontScale}
              onValueChange={setFontScale}
              min={0.8}
              max={1.5}
              step={0.05}
              trackColor={{ min: themeColors.border, max: themeColors.primary }}
              thumbColor={themeColors.background}
            />
            <Text style={styles.fontScaleLabel}>大</Text>
          </View>
          <Text style={styles.fontScaleValue}>{Math.round(fontScale * 100)}%</Text>

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>字體粗細</Text>
              <Text style={styles.settingDesc}>標題與內文字體粗細偏好</Text>
            </View>
            <Pressable style={styles.fontWeightButton}>
              <Text style={styles.fontWeightValue}>
                {preferences.fontWeight === 'bold' ? '粗體' : preferences.fontWeight === 'light' ? '細體' : '標準'}
              </Text>
              <Ionicons name="chevron-forward" size={20} color={themeColors.textMuted} />
            </Pressable>
          </View>
        </Card>

        <Card style={styles.section} variant="outlined">
          <Text style={styles.sectionTitle}>視覺效果</Text>

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>減少動態效果</Text>
              <Text style={styles.settingDesc}>關閉過場動畫、過渡效果與微互動</Text>
            </View>
            <Switch
              value={reduceMotion}
              onValueChange={setReduceMotion}
              size="md"
            />
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>高對比度</Text>
              <Text style={styles.settingDesc}>提高介面對比度，改善可讀性</Text>
            </View>
            <Switch
              value={highContrast}
              onValueChange={setHighContrast}
              size="md"
            />
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>命途配色強度</Text>
              <Text style={styles.settingDesc}>UI 強調色採用角色命途顏色的濃度</Text>
            </View>
          </View>
          <View style={styles.pathIntensitySlider}>
            <Text style={styles.fontScaleLabel}>淡</Text>
            <Slider
              value={preferences.pathColorIntensity ?? 1}
              onValueChange={(v) => updatePreferences({ pathColorIntensity: v })}
              min={0.3}
              max={1.5}
              step={0.1}
              trackColor={{ min: themeColors.border, max: themeColors.primary }}
              thumbColor={themeColors.background}
            />
            <Text style={styles.fontScaleLabel}>濃</Text>
          </View>
          <Text style={styles.fontScaleValue}>{Math.round((preferences.pathColorIntensity ?? 1) * 100)}%</Text>
        </Card>

        <Card style={styles.section} variant="outlined">
          <Text style={styles.sectionTitle}>進階</Text>

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>開發者模式</Text>
              <Text style={styles.settingDesc}>顯示效能指標、除錯資訊與測試選單</Text>
            </View>
            <Switch
              value={preferences.developerMode ?? false}
              onValueChange={(v) => updatePreferences({ developerMode: v })}
              size="md"
            />
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>實驗性功能</Text>
              <Text style={styles.settingDesc}>啟用尚在測試中的新功能（可能不穩定）</Text>
            </View>
            <Switch
              value={preferences.experimentalFeatures ?? false}
              onValueChange={(v) => updatePreferences({ experimentalFeatures: v })}
              size="md"
            />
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
  viewSelector: {
    flexDirection: 'row',
    gap: 4,
  },
  viewOption: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
  },
  viewOptionActive: {
    backgroundColor: 'rgba(0, 212, 255, 0.15)',
    borderColor: '#00D4FF',
  },
  viewOptionText: {
    fontSize: 13,
    fontWeight: '600',
    fontFamily: 'ui',
  },
  viewOptionTextActive: {
    color: '#00D4FF',
  },
  timeFormatSelector: {
    flexDirection: 'row',
    gap: 8,
  },
  formatOption: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
    alignItems: 'center',
  },
  formatOptionActive: {
    backgroundColor: 'rgba(0, 212, 255, 0.15)',
    borderColor: '#00D4FF',
  },
  formatOptionText: {
    fontSize: 13,
    fontWeight: '600',
    fontFamily: 'ui',
    textAlign: 'center',
  },
  formatOptionTextActive: {
    color: '#00D4FF',
  },
  fontScaleSlider: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 12,
  },
  fontScaleLabel: {
    fontSize: 13,
    fontFamily: 'ui',
    opacity: 0.6,
    width: 30,
  },
  fontScaleValue: {
    fontSize: 13,
    fontFamily: 'mono',
    color: '#00D4FF',
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 8,
  },
  fontWeightButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
  },
  fontWeightValue: {
    fontSize: 14,
    fontFamily: 'ui',
    color: '#00D4FF',
  },
  pathIntensitySlider: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 12,
  },
});

import { useState } from 'react';