import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useUIStore } from '@/stores/uiStore';
import { Card } from '@/components/ui/Card';
import { Switch } from '@/components/ui/Switch';
import { router } from 'expo-router';

const SETTINGS_SECTIONS = [
  {
    title: '外觀',
    items: [
      { key: 'theme', label: '主題與角色', icon: 'palette-outline', route: '/settings/theme' },
      { key: 'display', label: '顯示設定', icon: 'eye-outline', route: '/settings/display' },
    ],
  },
  {
    title: '通知與聲音',
    items: [
      { key: 'notifications', label: '通知設定', icon: 'notifications-outline', route: '/settings/notifications' },
      { key: 'audio', label: '音效與音樂', icon: 'musical-notes-outline', route: '/settings/audio' },
    ],
  },
  {
    title: '資料',
    items: [
      { key: 'backup', label: '備份與還原', icon: 'cloud-upload-outline', route: '/settings/backup' },
      { key: 'storage', label: '儲存空間', icon: 'hardware-chip-outline', route: '/settings/storage' },
    ],
  },
  {
    title: '其他',
    items: [
      { key: 'about', label: '關於應用', icon: 'information-circle-outline', route: '/settings/about' },
      { key: 'privacy', label: '隱私權政策', icon: 'shield-checkmark-outline', route: '/settings/privacy' },
    ],
  },
];

export default function SettingsScreen() {
  const { themeColors, preferences } = useUIStore();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>設定</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {SETTINGS_SECTIONS.map((section) => (
          <View key={section.title} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <Card style={styles.sectionCard} variant="outlined">
              {section.items.map((item) => (
                <Pressable
                  key={item.key}
                  onPress={() => router.push(item.route)}
                  style={styles.item}
                  android_ripple={{ color: 'rgba(0, 212, 255, 0.1)' }}
                >
                  <Ionicons name={item.icon} size={24} color={themeColors.primary} style={styles.itemIcon} />
                  <Text style={styles.itemLabel}>{item.label}</Text>
                  <Ionicons name="chevron-forward" size={20} color={themeColors.textMuted} />
                </Pressable>
              ))}
            </Card>
          </View>
        ))}

        <Card style={styles.dangerSection} variant="outlined">
          <Pressable style={styles.dangerItem} onPress={() => Alert.alert('確認', '確定要登出嗎？')}>
            <Ionicons name="log-out-outline" size={24} color={themeColors.destruction} style={styles.itemIcon} />
            <Text style={[styles.itemLabel, { color: themeColors.destruction }]}>登出帳號</Text>
          </Pressable>
        </Card>

        <View style={styles.versionContainer}>
          <Text style={styles.versionText}>版本 1.0.0 (Build 1)</Text>
          <Text style={styles.versionText}>星穹鐵道規劃師</Text>
        </View>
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
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#2A3448',
  },
  headerTitle: {
    fontSize: 24,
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
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    fontFamily: 'ui',
    opacity: 0.5,
    marginBottom: 12,
    marginLeft: 4,
  },
  sectionCard: {},
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#2A3448',
  },
  itemIcon: {
    marginRight: 16,
    width: 28,
  },
  itemLabel: {
    fontSize: 16,
    fontFamily: 'ui',
    flex: 1,
  },
  dangerSection: {
    marginTop: 16,
  },
  dangerItem: {
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  versionContainer: {
    alignItems: 'center',
    paddingVertical: 24,
    marginTop: 16,
  },
  versionText: {
    fontSize: 12,
    fontFamily: 'mono',
    opacity: 0.4,
    marginBottom: 4,
  },
});

import { Alert } from 'react-native';