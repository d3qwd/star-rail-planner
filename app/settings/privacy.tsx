import { View, Text, Pressable, ScrollView, StyleSheet, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useUIStore } from '@/stores/uiStore';
import { Card } from '@/components/ui/Card';
import { Switch } from '@/components/ui/Switch';
import { Button } from '@/components/ui/Button';
import { router } from 'expo-router';

export default function PrivacySettingsScreen() {
  const { themeColors, preferences, updatePreferences } = useUIStore();

  const handleOpenUrl = (url: string) => {
    Linking.openURL(url);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={28} color={themeColors.textPrimary} />
        </Pressable>
        <Text style={styles.headerTitle}>隱私權政策</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Card style={styles.section} variant="outlined">
          <Text style={styles.sectionTitle}>資料收集與使用</Text>

          <View style={styles.privacyContent}>
            <Text style={styles.privacyParagraph}>
              星穹鐵道規劃師（以下簡稱「本應用」）尊重您的隱私權。本應用採用「本地優先」架構設計，
              所有個人資料（行程、專注記錄、設定、統計等）均儲存在您的裝置本地 SQLite 資料庫中，
              不會上傳至任何伺服器。
            </Text>

            <Text style={styles.privacySubtitle}>我們收集的資料：</Text>
            <View style={styles.privacyList}>
              {[
                '行程資料：標題、描述、時間、地點、標籤、優先級、命途分類、重複規則、提醒設定',
                '專注記錄：開始/結束時間、類型（番茄鐘/深度工作/休息）、持續時長、關聯角色',
                '使用者設定：主題偏好、選擇角色、音量設定、通知偏好、顯示選項',
                '成就進度：解鎖狀態、進度數值、解鎖時間',
                '統計快照：每日/每週/每月統計摘要（僅供本地圖表顯示）',
              ].map((item, index) => (
                <Text key={index} style={styles.privacyItem}>• {item}</Text>
              ))}
            </View>

            <Text style={styles.privacySubtitle}>資料用途：</Text>
            <View style={styles.privacyList}>
              {[
                '提供核心功能：日曆顯示、時間軸、提醒通知、專注計時',
                '生成個人統計圖表與成就進度',
                '同步通知排程與每日摘要',
                '備份與還原功能（由使用者主動觸發）',
              ].map((item, index) => (
                <Text key={index} style={styles.privacyItem}>• {item}</Text>
              ))}
            </View>
          </View>
        </Card>

        <Card style={styles.section} variant="outlined">
          <Text style={styles.sectionTitle}>第三方服務</Text>

          <View style={styles.privacyContent}>
            <Text style={styles.privacyParagraph}>
              本應用整合以下第三方服務，其隱私權政策獨立於本政策：
            </Text>

            <View style={styles.thirdPartyList}>
              {[
                {
                  name: 'Expo Notifications',
                  purpose: '推播通知發送（本地排程，不經由伺服器）',
                  url: 'https://expo.dev/privacy',
                },
                {
                  name: 'Expo SQLite',
                  purpose: '本地資料庫儲存',
                  url: 'https://expo.dev/privacy',
                },
                {
                  name: 'Expo AV',
                  purpose: '音頻播放與錄製',
                  url: 'https://expo.dev/privacy',
                },
                {
                  name: 'Expo File System / Sharing',
                  purpose: '檔案匯出入與分享',
                  url: 'https://expo.dev/privacy',
                },
              ].map((service) => (
                <Pressable key={service.name} style={styles.thirdPartyItem} onPress={() => handleOpenUrl(service.url)}>
                  <View style={styles.thirdPartyInfo}>
                    <Text style={styles.thirdPartyName}>{service.name}</Text>
                    <Text style={styles.thirdPartyPurpose}>{service.purpose}</Text>
                  </View>
                  <Ionicons name="open-outline" size={20} color={themeColors.textMuted} />
                </Pressable>
              ))}
            </View>
          </View>
        </Card>

        <Card style={styles.section} variant="outlined">
          <Text style={styles.sectionTitle}>裝置權限</Text>

          <View style={styles.privacyContent}>
            <Text style={styles.privacyParagraph}>
              本應用請求以下裝置權限，僅用於對應功能：
            </Text>

            <View style={styles.permissionList}>
              {[
                { permission: '通知權限', purpose: '發送行程提醒、每日摘要、成就解鎖通知', required: true },
                { permission: '精確鬧鐘 (Android)', purpose: '確保提醒在設定時間準時觸發', required: true },
                { permission: '震動', purpose: '觸感回饋與通知震動', required: false },
                { permission: '前台服務 (Android)', purpose: '專注模式計時器在背景持續運作', required: true },
                { permission: '儲存空間', purpose: '匯出/匯入 JSON 備份檔案', required: false },
              ].map((perm, index) => (
                <View key={index} style={styles.permissionItem}>
                  <View style={styles.permissionHeader}>
                    <Text style={styles.permissionName}>{perm.permission}</Text>
                    <Badge variant={perm.required ? 'warning' : 'info'} size="xs">
                      {perm.required ? '必要' : '選擇性'}
                    </Badge>
                  </View>
                  <Text style={styles.permissionPurpose}>{perm.purpose}</Text>
                </View>
              ))}
            </View>
          </View>
        </Card>

        <Card style={styles.section} variant="outlined">
          <Text style={styles.sectionTitle}>資料控制權</Text>

          <View style={styles.privacyContent}>
            <Text style={styles.privacyParagraph}>
              您擁有對個人資料的完全控制權：
            </Text>

            <View style={styles.controlList}>
              {[
                '隨時匯出所有資料為 JSON 檔案（設定 → 備份與還原 → 匯出資料）',
                '隨時從 JSON 檔案匯入資料，覆蓋現有資料',
                '隨時清除所有本地資料（設定 → 備份與還原 → 清除所有資料），此操作不可復原',
                '關閉自動備份功能（設定 → 備份與還原 → 自動備份開關）',
                '關閉通知權限以停用所有推播（系統設定 → 通知 → 星穹鐵道規劃師）',
                '卸載應用即刪除所有本地資料',
              ].map((item, index) => (
                <Text key={index} style={styles.privacyItem}>• {item}</Text>
              ))}
            </View>
          </View>
        </Card>

        <Card style={styles.section} variant="outlined">
          <Text style={styles.sectionTitle}>資料安全</Text>

          <View style={styles.privacyContent}>
            <Text style={styles.privacyParagraph}>
              • 所有資料僅儲存在您的裝置本地，不經網路傳輸<br/>
              • SQLite 資料庫啟用 WAL 模式，確保資料完整性<br/>
              • 備份檔案由您自行管理，建議儲存於加密雲端硬碟<br/>
              • 無使用者追蹤、分析、廣告識別碼收集或行為分析<br/>
              • 無帳號系統，無雲端同步，無資料共享
            </Text>
          </View>
        </Card>

        <Card style={styles.section} variant="outlined">
          <Text style={styles.sectionTitle}>兒童隱私</Text>

          <View style={styles.privacyContent}>
            <Text style={styles.privacyParagraph}>
              本應用不針對 13 歲以下兒童設計，不會主動收集兒童個人資訊。
              若您發現兒童在未經父母同意下提供了資料，請聯繫我們以協助刪除。
            </Text>
          </View>
        </Card>

        <Card style={styles.section} variant="outlined">
          <Text style={styles.sectionTitle}>政策更新</Text>

          <View style={styles.privacyContent}>
            <Text style={styles.privacyParagraph}>
              本隱私權政策可能隨功能更新而修改。重大變更將在應用內通知，
              繼續使用即視為接受更新後的政策。建議定期查看最新版本。
            </Text>

            <View style={styles.contactInfo}>
              <Text style={styles.contactLabel}>聯繫我們：</Text>
              <Pressable onPress={() => handleOpenUrl('mailto:privacy@starrailplanner.example.com')}>
                <Text style={styles.contactEmail}>privacy@starrailplanner.example.com</Text>
              </Pressable>
            </View>
          </View>
        </Card>

        <View style={styles.lastUpdated}>
          <Text style={styles.lastUpdatedText}>最後更新：2024 年 1 月</Text>
          <Text style={styles.lastUpdatedText}>版本：1.0.0</Text>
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
  privacyContent: {
    lineHeight: 22,
  },
  privacyParagraph: {
    fontSize: 14,
    fontFamily: 'ui',
    opacity: 0.8,
    marginBottom: 12,
    lineHeight: 22,
  },
  privacySubtitle: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'ui',
    marginBottom: 8,
    marginTop: 16,
  },
  privacyList: {
    marginBottom: 8,
  },
  privacyItem: {
    fontSize: 13,
    fontFamily: 'ui',
    opacity: 0.7,
    marginBottom: 6,
    lineHeight: 20,
  },
  thirdPartyList: {
    gap: 8,
  },
  thirdPartyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
  },
  thirdPartyInfo: {
    flex: 1,
  },
  thirdPartyName: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'ui',
    marginBottom: 2,
  },
  thirdPartyPurpose: {
    fontSize: 12,
    fontFamily: 'ui',
    opacity: 0.6,
  },
  permissionList: {
    gap: 12,
  },
  permissionItem: {
    padding: 12,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
  },
  permissionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  permissionName: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'ui',
  },
  permissionPurpose: {
    fontSize: 12,
    fontFamily: 'ui',
    opacity: 0.6,
  },
  controlList: {
    marginBottom: 8,
  },
  contactInfo: {
    marginTop: 16,
    gap: 4,
  },
  contactLabel: {
    fontSize: 13,
    fontWeight: '600',
    fontFamily: 'ui',
  },
  contactEmail: {
    fontSize: 13,
    fontFamily: 'ui',
    color: '#00D4FF',
  },
  lastUpdated: {
    alignItems: 'center',
    paddingVertical: 24,
    marginTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#2A3448',
  },
  lastUpdatedText: {
    fontSize: 12,
    fontFamily: 'mono',
    opacity: 0.4,
    marginBottom: 2,
  },
});

import { Badge } from '@/components/ui/Badge';