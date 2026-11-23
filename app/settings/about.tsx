import { View, Text, Pressable, ScrollView, StyleSheet, Alert, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useUIStore } from '@/stores/uiStore';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { router } from 'expo-router';
import { APP_CONFIG, ACHIEVEMENTS } from '@/constants';
import * as Application from 'expo-application';

export default function AboutSettingsScreen() {
  const { themeColors } = useUIStore();
  const [appVersion, setAppVersion] = useState('1.0.0');
  const [buildNumber, setBuildNumber] = useState('1');

  useEffect(() => {
    const loadVersion = async () => {
      const version = await Application.getNativeApplicationVersionAsync();
      const build = await Application.getNativeBuildVersionAsync();
      setAppVersion(version || '1.0.0');
      setBuildNumber(build || '1');
    };
    loadVersion();
  }, []);

  const handleOpenUrl = (url: string) => {
    Linking.openURL(url);
  };

  const handleShowLicenses = () => {
    router.push('/settings/licenses');
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={28} color={themeColors.textPrimary} />
        </Pressable>
        <Text style={styles.headerTitle}>關於應用</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.appHeader}>
          <View style={styles.appIconContainer}>
            <Ionicons name="rocket-outline" size={64} color={themeColors.primary} />
          </View>
          <Text style={styles.appName}>星穹鐵道規劃師</Text>
          <Text style={styles.appTagline}>「願此行，終抵群星。」</Text>
          <View style={styles.versionContainer}>
            <Text style={styles.versionText}>版本 {appVersion} (Build {buildNumber})</Text>
          </View>
        </View>

        <Card style={styles.section} variant="outlined">
          <Text style={styles.sectionTitle}>應用資訊</Text>

          <View style={styles.infoGrid}>
            {[
              { label: '開發框架', value: 'React Native + Expo 50', icon: 'code-outline' },
              { label: '導航', value: 'Expo Router v3', icon: 'map-outline' },
              { label: '狀態管理', value: 'Zustand', icon: 'cube-outline' },
              { label: '本地資料庫', value: 'expo-sqlite (SQLite + WAL)', icon: 'hardware-chip-outline' },
              { label: '樣式系統', value: 'NativeWind (Tailwind CSS)', icon: 'brush-outline' },
              { label: '通知系統', value: 'expo-notifications', icon: 'notifications-outline' },
              { label: '音頻系統', value: 'expo-av', icon: 'musical-notes-outline' },
              { label: '日期處理', value: 'date-fns + rrule', icon: 'calendar-outline' },
            ].map((info) => (
              <View key={info.label} style={styles.infoItem}>
                <Ionicons name={info.icon} size={20} color={themeColors.primary} style={styles.infoIcon} />
                <View style={styles.infoText}>
                  <Text style={styles.infoLabel}>{info.label}</Text>
                  <Text style={styles.infoValue}>{info.value}</Text>
                </View>
              </View>
            ))}
          </View>
        </Card>

        <Card style={styles.section} variant="outlined">
          <Text style={styles.sectionTitle}>功能特色</Text>

          <View style={styles.featureList}>
            {[
              { icon: 'calendar-outline', title: '多視角日曆', desc: '日/週/月視圖，直觀規劃行程' },
              { icon: 'time-outline', title: '時間軸檢視', desc: '時間順序列表，支援搜尋篩選' },
              { icon: 'timer-outline', title: '專注模式', desc: '番茄鐘、深度工作、自訂計時' },
              { icon: 'notifications-outline', title: '智能提醒', desc: '多頻道通知，支援重複行程' },
              { icon: 'palette-outline', title: '角色主題', desc: '17 位開拓者同伴，命途配色' },
              { icon: 'musical-notes-outline', title: '沉浸音效', desc: '背景音樂、UI 音效、專注音樂' },
              { icon: 'trophy-outline', title: '成就系統', desc: '18 項成就，記錄你的軌跡' },
              { icon: 'cloud-outline', title: '資料備份', desc: 'JSON 匯出入，本地優先隱私' },
            ].map((feature) => (
              <View key={feature.title} style={styles.featureItem}>
                <Ionicons name={feature.icon} size={24} color={themeColors.primary} style={styles.featureIcon} />
                <View style={styles.featureText}>
                  <Text style={styles.featureTitle}>{feature.title}</Text>
                  <Text style={styles.featureDesc}>{feature.desc}</Text>
                </View>
              </View>
            ))}
          </View>
        </Card>

        <Card style={styles.section} variant="outlined">
          <Text style={styles.sectionTitle}>致謝與授權</Text>

          <View style={styles.creditsList}>
            <Pressable style={styles.creditItem} onPress={() => handleOpenUrl('https://github.com/Nwflower/star-rail-atlas')}>
              <Ionicons name="logo-github" size={24} color={themeColors.primary} style={styles.creditIcon} />
              <View style={styles.creditText}>
                <Text style={styles.creditTitle}>star-rail-atlas</Text>
                <Text style={styles.creditDesc}>角色立繪、光錐、遺器圖標素材來源</Text>
              </View>
              <Ionicons name="open-outline" size={20} color={themeColors.textMuted} />
            </Pressable>

            <Pressable style={styles.creditItem} onPress={() => handleOpenUrl('https://github.com/expo/expo')}>
              <Ionicons name="logo-github" size={24} color={themeColors.primary} style={styles.creditIcon} />
              <View style={styles.creditText}>
                <Text style={styles.creditTitle}>Expo</Text>
                <Text style={styles.creditDesc}>跨平台 React Native 開發框架</Text>
              </View>
              <Ionicons name="open-outline" size={20} color={themeColors.textMuted} />
            </Pressable>

            <Pressable style={styles.creditItem} onPress={() => handleOpenUrl('https://tailwindcss.com')}>
              <Ionicons name="logo-github" size={24} color={themeColors.primary} style={styles.creditIcon} />
              <View style={styles.creditText}>
                <Text style={styles.creditTitle}>Tailwind CSS / NativeWind</Text>
                <Text style={styles.creditDesc}>Utility-first CSS 框架</Text>
              </View>
              <Ionicons name="open-outline" size={20} color={themeColors.textMuted} />
            </Pressable>

            <Pressable style={styles.creditItem} onPress={() => handleOpenUrl('https://github.com/pmndrs/zustand')}>
              <Ionicons name="logo-github" size={24} color={themeColors.primary} style={styles.creditIcon} />
              <View style={styles.creditText}>
                <Text style={styles.creditTitle}>Zustand</Text>
                <Text style={styles.creditDesc}>輕量級狀態管理庫</Text>
              </View>
              <Ionicons name="open-outline" size={20} color={themeColors.textMuted} />
            </Pressable>

            <Pressable style={styles.creditItem} onPress={() => handleOpenUrl('https://date-fns.org')}>
              <Ionicons name="logo-github" size={24} color={themeColors.primary} style={styles.creditIcon} />
              <View style={styles.creditText}>
                <Text style={styles.creditTitle}>date-fns</Text>
                <Text style={styles.creditDesc}>現代化 JavaScript 日期工具庫</Text>
              </View>
              <Ionicons name="open-outline" size={20} color={themeColors.textMuted} />
            </Pressable>

            <Pressable style={styles.creditItem} onPress={() => handleShowLicenses()}>
              <Ionicons name="document-text-outline" size={24} color={themeColors.primary} style={styles.creditIcon} />
              <View style={styles.creditText}>
                <Text style={styles.creditTitle}>開源授權清單</Text>
                <Text style={styles.creditDesc}>查看所有使用的開源專案授權</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={themeColors.textMuted} />
            </Pressable>
          </View>
        </Card>

        <Card style={styles.section} variant="outlined">
          <Text style={styles.sectionTitle}>相關連結</Text>

          <View style={styles.linksGrid}>
            <Pressable style={styles.linkButton} onPress={() => handleOpenUrl('https://github.com/Nwflower/star-rail-atlas')}>
              <Ionicons name="logo-github" size={24} color={themeColors.primary} />
              <Text style={styles.linkText}>GitHub 素材倉庫</Text>
            </Pressable>
            <Pressable style={styles.linkButton} onPress={() => handleOpenUrl('https://hsr.hoyoverse.com/')}>
              <Ionicons name="globe-outline" size={24} color={themeColors.erudition} />
              <Text style={styles.linkText}>崩壞：星穹鐵道官網</Text>
            </Pressable>
            <Pressable style={styles.linkButton} onPress={() => handleOpenUrl('https://expo.dev')}>
              <Ionicons name="rocket-outline" size={24} color={themeColors.harmony} />
              <Text style={styles.linkText}>Expo 文檔</Text>
            </Pressable>
          </View>
        </Card>

        <Card style={styles.section} variant="outlined">
          <Text style={styles.sectionTitle}>隱私權與條款</Text>

          <View style={styles.legalButtons}>
            <Button variant="ghost" onPress={() => handleOpenUrl('https://example.com/privacy')} fullWidth style={{ marginBottom: 8 }}>
              隱私權政策
            </Button>
            <Button variant="ghost" onPress={() => handleOpenUrl('https://example.com/terms')} fullWidth>
              服務條款
            </Button>
          </View>
        </Card>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            這是一個非官方的粉絲製作應用程式
          </Text>
          <Text style={styles.footerText}>
            並非由 HoYoverse 開發、認可或贊助
          </Text>
          <Text style={styles.footerText}>
            所有遊戲資產版權歸 HoYoverse 所有
          </Text>
          <Text style={styles.copyright}>
            © 2024 Star Rail Planner. Built with ❤️ for Trailblazers.
          </Text>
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
  appHeader: {
    alignItems: 'center',
    paddingVertical: 24,
    marginBottom: 8,
  },
  appIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 212, 255, 0.1)',
    borderWidth: 2,
    borderColor: 'rgba(0, 212, 255, 0.3)',
    marginBottom: 16,
  },
  appName: {
    fontSize: 24,
    fontWeight: '700',
    fontFamily: 'title',
    marginBottom: 4,
  },
  appTagline: {
    fontSize: 14,
    fontFamily: 'ui',
    opacity: 0.6,
    marginBottom: 12,
  },
  versionContainer: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
  },
  versionText: {
    fontSize: 12,
    fontFamily: 'mono',
    opacity: 0.7,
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
  infoGrid: {
    gap: 12,
  },
  infoItem: {
    flexDirection: 'row',
    padding: 12,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
  },
  infoIcon: {
    marginRight: 12,
    marginTop: 2,
  },
  infoText: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'ui',
    opacity: 0.5,
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 14,
    fontFamily: 'ui',
  },
  featureList: {
    gap: 12,
  },
  featureItem: {
    flexDirection: 'row',
    padding: 12,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
  },
  featureIcon: {
    marginRight: 12,
    marginTop: 2,
  },
  featureText: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 15,
    fontWeight: '600',
    fontFamily: 'ui',
    marginBottom: 2,
  },
  featureDesc: {
    fontSize: 12,
    fontFamily: 'ui',
    opacity: 0.6,
  },
  creditsList: {
    gap: 8,
  },
  creditItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
  },
  creditIcon: {
    marginRight: 12,
  },
  creditText: {
    flex: 1,
  },
  creditTitle: {
    fontSize: 15,
    fontWeight: '600',
    fontFamily: 'ui',
    marginBottom: 2,
  },
  creditDesc: {
    fontSize: 12,
    fontFamily: 'ui',
    opacity: 0.6,
  },
  linksGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  linkButton: {
    flex: 1,
    minWidth: '45%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  linkText: {
    fontSize: 13,
    fontFamily: 'ui',
    fontWeight: '600',
  },
  legalButtons: {
    gap: 8,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 24,
    marginTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#2A3448',
  },
  footerText: {
    fontSize: 12,
    fontFamily: 'ui',
    opacity: 0.5,
    marginBottom: 4,
    textAlign: 'center',
  },
  copyright: {
    fontSize: 11,
    fontFamily: 'mono',
    opacity: 0.3,
    marginTop: 8,
  },
});

import { useState, useEffect } from 'react';