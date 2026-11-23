import { View, Text, Pressable, ScrollView, StyleSheet, Alert, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useUIStore } from '@/stores/uiStore';
import { useEventStore } from '@/stores/eventStore';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Switch } from '@/components/ui/Switch';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { router } from 'expo-router';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

export default function BackupSettingsScreen() {
  const { themeColors, preferences, updatePreferences } = useUIStore();
  const { exportData, importData, clearAllData, getStatistics } = useEventStore();

  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [backupInfo, setBackupInfo] = useState(null);

  useEffect(() => {
    loadBackupInfo();
  }, []);

  const loadBackupInfo = async () => {
    const stats = getStatistics();
    setBackupInfo({
      totalEvents: stats.totalEvents,
      completedEvents: stats.completedEvents,
      totalFocusTime: stats.totalFocusTime,
      currentStreak: stats.currentStreak,
    });
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const data = exportData();
      const jsonString = JSON.stringify(data, null, 2);
      const timestamp = new Date().toISOString().split('T')[0];
      const fileName = `star-rail-planner-backup-${timestamp}.json`;
      const fileUri = `${FileSystem.documentDirectory}${fileName}`;

      await FileSystem.writeAsStringAsync(fileUri, jsonString, { encoding: FileSystem.EncodingType.UTF8 });

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri, {
          mimeType: 'application/json',
          dialogTitle: '匯出備份檔案',
          UTI: 'public.json',
        });
      }

      Alert.alert('匯出成功', `備份檔案已準備分享：${fileName}`);
    } catch (error) {
      Alert.alert('匯出失敗', error instanceof Error ? error.message : '未知錯誤');
    } finally {
      setIsExporting(false);
    }
  };

  const handleImport = async () => {
    if (Platform.OS === 'web') {
      Alert.alert('不支援', 'Web 版本請使用檔案輸入元素');
      return;
    }

    // Use document picker
    const result = await importFile();
    if (result?.uri) {
      setIsImporting(true);
      try {
        const content = await FileSystem.readAsStringAsync(result.uri, { encoding: FileSystem.EncodingType.UTF8 });
        const data = JSON.parse(content);
        await importData(data);
        loadBackupInfo();
        Alert.alert('匯入成功', '資料已成功匯入並覆蓋現有資料');
      } catch (error) {
        Alert.alert('匯入失敗', error instanceof Error ? error.message : '檔案格式錯誤或資料損壞');
      } finally {
        setIsImporting(false);
      }
    }
  };

  const importFile = (): Promise<{ uri: string } | null> => {
    return new Promise((resolve) => {
      // Use expo-document-picker
      require('expo-document-picker').getDocumentAsync({
        type: 'application/json',
        copyToCacheDirectory: true,
      }).then((result: any) => {
        if (!result.canceled && result.assets?.[0]?.uri) {
          resolve({ uri: result.assets[0].uri });
        } else {
          resolve(null);
        }
      }).catch(() => resolve(null));
    });
  };

  const handleClearAll = () => {
    Alert.alert(
      '確認清除所有資料',
      '此操作將永久刪除所有行程、專注記錄、成就與設定，無法復原。',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '確定清除',
          style: 'destructive',
          onPress: async () => {
            setIsClearing(true);
            try {
              await clearAllData();
              loadBackupInfo();
              Alert.alert('已清除', '所有資料已重置');
            } catch (error) {
              Alert.alert('清除失敗', error instanceof Error ? error.message : '未知錯誤');
            } finally {
              setIsClearing(false);
            }
          },
        },
      ]
    );
  };

  const handleOpenBackupFolder = async () => {
    const dir = FileSystem.documentDirectory;
    if (dir) {
      await Linking.openURL(dir);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={28} color={themeColors.textPrimary} />
        </Pressable>
        <Text style={styles.headerTitle}>備份與還原</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {backupInfo && (
          <Card style={styles.section} variant="outlined">
            <Text style={styles.sectionTitle}>資料概覽</Text>

            <View style={styles.statsGrid}>
              {[
                { label: '總行程數', value: backupInfo.totalEvents, icon: 'calendar-outline', color: themeColors.primary },
                { label: '已完成', value: backupInfo.completedEvents, icon: 'checkmark-done-outline', color: themeColors.success },
                { label: '專注時長', value: `${Math.floor(backupInfo.totalFocusTime / 60)} 分鐘`, icon: 'timer-outline', color: themeColors.erudition },
                { label: '連續天數', value: `${backupInfo.currentStreak} 天`, icon: 'flame-outline', color: themeColors.destruction },
              ].map((stat) => (
                <View key={stat.label} style={styles.statCard}>
                  <Ionicons name={stat.icon} size={24} color={stat.color} style={styles.statIcon} />
                  <Text style={styles.statValue}>{stat.value}</Text>
                  <Text style={styles.statLabel}>{stat.label}</Text>
                </View>
              ))}
            </View>
          </Card>
        )}

        <Card style={styles.section} variant="outlined">
          <Text style={styles.sectionTitle}>匯出備份</Text>
          <Text style={styles.sectionSubtitle}>將所有資料匯出為 JSON 檔案，可分享至雲端或其他裝置</Text>

          <Button
            variant="primary"
            onPress={handleExport}
            fullWidth
            disabled={isExporting}
            leftIcon={isExporting ? <LoadingSpinner size="sm" color="#0A0E17" /> : <Ionicons name="cloud-upload-outline" size={20} />}
          >
            {isExporting ? '匯出中...' : '匯出資料 (JSON)'}
          </Button>

          <Text style={styles.exportNote}>
            包含：行程、專注記錄、成就、設定、統計快照
          </Text>
        </Card>

        <Card style={styles.section} variant="outlined">
          <Text style={styles.sectionTitle}>匯入備份</Text>
          <Text style={styles.sectionSubtitle}>從 JSON 檔案還原資料，將覆蓋現有所有資料</Text>

          <Button
            variant="outline"
            onPress={handleImport}
            fullWidth
            disabled={isImporting}
            leftIcon={isImporting ? <LoadingSpinner size="sm" /> : <Ionicons name="cloud-download-outline" size={20} />}
          >
            {isImporting ? '匯入中...' : '選擇檔案匯入'}
          </Button>

          <Text style={styles.importWarning}>
            ⚠️ 匯入將完全覆蓋現有資料，建議先匯出當前資料備份
          </Text>
        </Card>

        <Card style={styles.section} variant="outlined">
          <Text style={styles.sectionTitle}>自動備份</Text>

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>自動備份</Text>
              <Text style={styles.settingDesc}>每日自動備份至本地儲存空間</Text>
            </View>
            <Switch
              value={preferences.autoBackupEnabled ?? false}
              onValueChange={(v) => updatePreferences({ autoBackupEnabled: v })}
              size="md"
            />
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>備份頻率</Text>
              <Text style={styles.settingDesc}>自動備份的間隔時間</Text>
            </View>
            <Pressable style={styles.frequencyButton}>
              <Text style={styles.frequencyValue}>{preferences.autoBackupFrequency || '每日'}</Text>
              <Ionicons name="chevron-forward" size={20} color={themeColors.textMuted} />
            </Pressable>
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>保留份數</Text>
              <Text style={styles.settingDesc}>保留最近幾份自動備份</Text>
            </View>
            <Pressable style={styles.frequencyButton}>
              <Text style={styles.frequencyValue}>{preferences.autoBackupRetention || '7 份'}</Text>
              <Ionicons name="chevron-forward" size={20} color={themeColors.textMuted} />
            </Pressable>
          </View>
        </Card>

        <Card style={styles.section} variant="outlined">
          <Text style={styles.sectionTitle}>進階操作</Text>

          <Button
            variant="ghost"
            onPress={handleOpenBackupFolder}
            fullWidth
            style={{ marginBottom: 8 }}
            leftIcon={<Ionicons name="folder-open-outline" size={20} />}
          >
            開啟備份資料夾
          </Button>

          <Button
            variant="destructive"
            onPress={handleClearAll}
            fullWidth
            disabled={isClearing}
            leftIcon={isClearing ? <LoadingSpinner size="sm" color="#0A0E17" /> : <Ionicons name="trash-outline" size={20} />}
          >
            {isClearing ? '清除中...' : '清除所有資料'}
          </Button>
        </Card>

        <Card style={styles.section} variant="outlined">
          <Text style={styles.sectionTitle}>說明</Text>
          <View style={styles.helpText}>
            <Text style={styles.helpItem}>• 匯出的 JSON 檔案可手動備份至雲端硬碟（Google Drive、OneDrive 等）</Text>
            <Text style={styles.helpItem}>• 匯入時請確認檔案來源可信，避免惡意資料</Text>
            <Text style={styles.helpItem}>• 自動備份功能需在後台執行權限開啟的情況下運作</Text>
            <Text style={styles.helpItem}>• 清除資料後無法復原，請謹慎操作</Text>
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
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
  },
  statIcon: {
    marginBottom: 8,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
    fontFamily: 'title',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    fontFamily: 'ui',
    opacity: 0.6,
    textAlign: 'center',
  },
  exportNote: {
    fontSize: 12,
    fontFamily: 'ui',
    opacity: 0.5,
    marginTop: 12,
    textAlign: 'center',
  },
  importWarning: {
    fontSize: 12,
    fontFamily: 'ui',
    color: '#FFCC00',
    marginTop: 12,
    textAlign: 'center',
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
  frequencyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
  },
  frequencyValue: {
    fontSize: 14,
    fontFamily: 'ui',
    color: '#00D4FF',
  },
  helpText: {
    gap: 8,
  },
  helpItem: {
    fontSize: 13,
    fontFamily: 'ui',
    opacity: 0.7,
    lineHeight: 20,
  },
});

import { useState, useEffect } from 'react';
import { Platform } from 'react-native';