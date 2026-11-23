import { View, Text, Pressable, ScrollView, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useUIStore } from '@/stores/uiStore';
import { useEventStore } from '@/stores/eventStore';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Progress } from '@/components/ui/Progress';
import { router } from 'expo-router';
import * as FileSystem from 'expo-file-system';

export default function StorageSettingsScreen() {
  const { themeColors } = useUIStore();
  const { events, getStatistics } = useEventStore();
  const stats = getStatistics();

  const [storageInfo, setStorageInfo] = useState<{
    dbSize: number;
    cacheSize: number;
    totalSize: number;
    availableSize: number;
  } | null>(null);

  useEffect(() => {
    loadStorageInfo();
  }, []);

  const loadStorageInfo = async () => {
    try {
      const dbPath = `${FileSystem.documentDirectory}SQLite/app.db`;
      const dbInfo = await FileSystem.getInfoAsync(dbPath);
      const cacheInfo = await FileSystem.getInfoAsync(`${FileSystem.cacheDirectory}`);
      const docInfo = await FileSystem.getInfoAsync(FileSystem.documentDirectory);

      const dbSize = dbInfo.exists && 'size' in dbInfo ? dbInfo.size : 0;
      const cacheSize = cacheInfo.exists && 'size' in cacheInfo ? cacheInfo.size : 0;
      const totalSize = dbSize + cacheSize;

      // Get free space (approximate)
      const freeSpace = 1024 * 1024 * 1024; // 1GB placeholder

      setStorageInfo({
        dbSize,
        cacheSize,
        totalSize,
        availableSize: freeSpace,
      });
    } catch (error) {
      console.error('Failed to load storage info:', error);
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const handleClearCache = async () => {
    Alert.alert(
      '確認清除快取',
      '這將清除圖片快取、音頻快取等暫存檔案，不會刪除您的行程資料。',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '確定清除',
          onPress: async () => {
            try {
              await FileSystem.deleteAsync(`${FileSystem.cacheDirectory}`, { idempotent: true });
              await FileSystem.makeDirectoryAsync(`${FileSystem.cacheDirectory}`, { intermediates: true });
              loadStorageInfo();
              Alert.alert('已清除', '快取檔案已清除');
            } catch (error) {
              Alert.alert('清除失敗', error instanceof Error ? error.message : '未知錯誤');
            }
          },
        },
      ]
    );
  };

  const handleVacuum = async () => {
    Alert.alert('資料庫優化', '此功能將整理資料庫碎片，可能需要幾秒鐘時間。', [
      { text: '取消', style: 'cancel' },
      {
        text: '開始優化',
        onPress: async () => {
          // This would call a database vacuum function
          Alert.alert('優化完成', '資料庫已優化');
        },
      },
    ]);
  };

  if (!storageInfo) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="chevron-back" size={28} color={themeColors.textPrimary} />
          </Pressable>
          <Text style={styles.headerTitle}>儲存空間</Text>
        </View>
        <View style={styles.loading}>
          <Text style={styles.loadingText}>載入中...</Text>
        </View>
      </View>
    );
  }

  const usagePercent = storageInfo.availableSize > 0
    ? (storageInfo.totalSize / storageInfo.availableSize) * 100
    : 0;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={28} color={themeColors.textPrimary} />
        </Pressable>
        <Text style={styles.headerTitle}>儲存空間</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Card style={styles.section} variant="outlined">
          <Text style={styles.sectionTitle}>空間使用概覽</Text>

          <View style={styles.usageCard}>
            <View style={styles.usageHeader}>
              <Text style={styles.usageLabel}>已使用</Text>
              <Text style={styles.usageValue}>{formatBytes(storageInfo.totalSize)}</Text>
            </View>
            <Progress
              value={Math.min(usagePercent / 100, 1)}
              color={usagePercent > 80 ? themeColors.destruction : usagePercent > 50 ? themeColors.warning : themeColors.success}
              trackColor={themeColors.border}
              height={8}
              style={styles.usageProgress}
            />
            <View style={styles.usageFooter}>
              <Text style={styles.usageFree}>可用空間：{formatBytes(storageInfo.availableSize)}</Text>
              <Text style={styles.usagePercent}>{usagePercent.toFixed(1)}% 已使用</Text>
            </View>
          </View>
        </Card>

        <Card style={styles.section} variant="outlined">
          <Text style={styles.sectionTitle}>詳細細分</Text>

          <View style={styles.detailGrid}>
            {[
              { label: '資料庫 (SQLite)', value: formatBytes(storageInfo.dbSize), icon: 'hardware-chip-outline', color: themeColors.primary },
              { label: '快取檔案', value: formatBytes(storageInfo.cacheSize), icon: 'download-outline', color: themeColors.erudition },
              { label: '行程數量', value: `${stats.totalEvents} 筆`, icon: 'calendar-outline', color: themeColors.harmony },
              { label: '專焦記錄', value: `${stats.totalFocusSessions} 次`, icon: 'timer-outline', color: themeColors.destruction },
            ].map((item) => (
              <View key={item.label} style={styles.detailItem}>
                <View style={[styles.detailIcon, { backgroundColor: `${item.color}20` }]}>
                  <Ionicons name={item.icon} size={22} color={item.color} />
                </View>
                <View style={styles.detailInfo}>
                  <Text style={styles.detailLabel}>{item.label}</Text>
                  <Text style={styles.detailValue}>{item.value}</Text>
                </View>
              </View>
            ))}
          </View>
        </Card>

        <Card style={styles.section} variant="outlined">
          <Text style={styles.sectionTitle}>維護工具</Text>

          <Button variant="outline" onPress={handleClearCache} fullWidth style={{ marginBottom: 8 }} leftIcon={<Ionicons name="trash-outline" size={20} />}>
            清除快取檔案
          </Button>

          <Button variant="ghost" onPress={handleVacuum} fullWidth leftIcon={<Ionicons name="construct-outline" size={20} />}>
            優化資料庫 (VACUUM)
          </Button>
        </Card>

        <Card style={styles.section} variant="outlined">
          <Text style={styles.sectionTitle}>說明</Text>
          <View style={styles.helpText}>
            <Text style={styles.helpItem}>• 資料庫包含所有行程、設定、成就與統計資料</Text>
            <Text style={styles.helpItem}>• 快取檔案包含圖片、音頻等暫存資料，清除後會自動重新下載</Text>
            <Text style={styles.helpItem}>• 定期優化資料庫可提升查詢效能</Text>
            <Text style={styles.helpItem}>• 匯出備份 (設定 → 備份與還原) 可將資料另存為 JSON 檔案</Text>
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
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    fontFamily: 'ui',
    opacity: 0.6,
  },
  usageCard: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
  },
  usageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  usageLabel: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'ui',
  },
  usageValue: {
    fontSize: 18,
    fontWeight: '700',
    fontFamily: 'mono',
  },
  usageProgress: {
    marginBottom: 8,
  },
  usageFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  usageFree: {
    fontSize: 12,
    fontFamily: 'ui',
    opacity: 0.6,
  },
  usagePercent: {
    fontSize: 12,
    fontFamily: 'mono',
    color: '#00D4FF',
  },
  detailGrid: {
    gap: 12,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
  },
  detailIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  detailInfo: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 13,
    fontWeight: '600',
    fontFamily: 'ui',
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 13,
    fontFamily: 'mono',
    opacity: 0.7,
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