import { View, Text, Pressable, ScrollView, StyleSheet, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useUIStore } from '@/stores/uiStore';
import { Card } from '@/components/ui/Card';
import { router } from 'expo-router';

const LICENSES = [
  {
    name: 'React Native',
    version: '0.74.x',
    license: 'MIT',
    url: 'https://github.com/facebook/react-native',
    description: 'A framework for building native apps with React',
  },
  {
    name: 'Expo',
    version: '50.x',
    license: 'MIT',
    url: 'https://github.com/expo/expo',
    description: 'Universal React Native framework',
  },
  {
    name: 'Expo Router',
    version: '3.x',
    license: 'MIT',
    url: 'https://github.com/expo/expo/tree/main/packages/expo-router',
    description: 'File-based routing for React Native',
  },
  {
    name: 'Zustand',
    version: '4.x',
    license: 'MIT',
    url: 'https://github.com/pmndrs/zustand',
    description: 'Bear necessities for state management in React',
  },
  {
    name: 'NativeWind',
    version: '4.x',
    license: 'MIT',
    url: 'https://github.com/nativewind/nativewind',
    description: 'Tailwind CSS for React Native',
  },
  {
    name: 'date-fns',
    version: '3.x',
    license: 'MIT',
    url: 'https://github.com/date-fns/date-fns',
    description: 'Modern JavaScript date utility library',
  },
  {
    name: 'rrule',
    version: '2.x',
    license: 'BSD-3-Clause',
    url: 'https://github.com/jakubroztocil/rrule',
    description: 'JavaScript library for working with recurrence rules',
  },
  {
    name: 'expo-sqlite',
    version: '13.x',
    license: 'MIT',
    url: 'https://github.com/expo/expo/tree/main/packages/expo-sqlite',
    description: 'SQLite database for Expo',
  },
  {
    name: 'expo-notifications',
    version: '0.27.x',
    license: 'MIT',
    url: 'https://github.com/expo/expo/tree/main/packages/expo-notifications',
    description: 'Push notifications for Expo',
  },
  {
    name: 'expo-av',
    version: '13.x',
    license: 'MIT',
    url: 'https://github.com/expo/expo/tree/main/packages/expo-av',
    description: 'Audio and video for Expo',
  },
  {
    name: 'expo-file-system',
    version: '16.x',
    license: 'MIT',
    url: 'https://github.com/expo/expo/tree/main/packages/expo-file-system',
    description: 'File system access for Expo',
  },
  {
    name: 'expo-sharing',
    version: '11.x',
    license: 'MIT',
    url: 'https://github.com/expo/expo/tree/main/packages/expo-sharing',
    description: 'Sharing files for Expo',
  },
  {
    name: 'expo-document-picker',
    version: '12.x',
    license: 'MIT',
    url: 'https://github.com/expo/expo/tree/main/packages/expo-document-picker',
    description: 'Document picker for Expo',
  },
  {
    name: 'expo-application',
    version: '5.x',
    license: 'MIT',
    url: 'https://github.com/expo/expo/tree/main/packages/expo-application',
    description: 'Application metadata for Expo',
  },
  {
    name: 'expo-constants',
    version: '15.x',
    license: 'MIT',
    url: 'https://github.com/expo/expo/tree/main/packages/expo-constants',
    description: 'Constants for Expo',
  },
  {
    name: 'expo-device',
    version: '5.x',
    license: 'MIT',
    url: 'https://github.com/expo/expo/tree/main/packages/expo-device',
    description: 'Device information for Expo',
  },
  {
    name: 'expo-haptics',
    version: '12.x',
    license: 'MIT',
    url: 'https://github.com/expo/expo/tree/main/packages/expo-haptics',
    description: 'Haptic feedback for Expo',
  },
  {
    name: '@expo/vector-icons',
    version: '14.x',
    license: 'MIT',
    url: 'https://github.com/expo/expo/tree/main/packages/expo-vector-icons',
    description: 'Vector icons for Expo',
  },
  {
    name: 'react-native-gesture-handler',
    version: '2.x',
    license: 'MIT',
    url: 'https://github.com/software-mansion/react-native-gesture-handler',
    description: 'Gesture handler for React Native',
  },
  {
    name: 'react-native-reanimated',
    version: '3.x',
    license: 'MIT',
    url: 'https://github.com/software-mansion/react-native-reanimated',
    description: 'Animations for React Native',
  },
  {
    name: 'react-native-safe-area-context',
    version: '4.x',
    license: 'MIT',
    url: 'https://github.com/th3rdwave/react-native-safe-area-context',
    description: 'Safe area context for React Native',
  },
  {
    name: 'react-native-screens',
    version: '3.x',
    license: 'MIT',
    url: 'https://github.com/software-mansion/react-native-screens',
    description: 'Native screens for React Native',
  },
  {
    name: 'react-native-svg',
    version: '14.x',
    license: 'MIT',
    url: 'https://github.com/software-mansion/react-native-svg',
    description: 'SVG support for React Native',
  },
  {
    name: '@react-native-async-storage/async-storage',
    version: '1.x',
    license: 'MIT',
    url: 'https://github.com/react-native-async-storage/async-storage',
    description: 'Async storage for React Native',
  },
  {
    name: '@react-native-community/netinfo',
    version: '11.x',
    license: 'MIT',
    url: 'https://github.com/react-native-netinfo/react-native-netinfo',
    description: 'Network information for React Native',
  },
  {
    name: 'tailwindcss',
    version: '3.x',
    license: 'MIT',
    url: 'https://github.com/tailwindlabs/tailwindcss',
    description: 'Utility-first CSS framework',
  },
];

export default function LicensesScreen() {
  const { themeColors } = useUIStore();

  const handleOpenUrl = (url: string) => {
    Linking.openURL(url);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={28} color={themeColors.textPrimary} />
        </Pressable>
        <Text style={styles.headerTitle}>開源授權</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.intro}>
          <Text style={styles.introText}>
            本應用使用以下開源專案，感謝所有貢獻者的辛勞付出。
            依授權條款，完整授權文字已包含於應用程式中。
          </Text>
        </View>

        {LICENSES.map((lib, index) => (
          <Card key={lib.name} style={styles.licenseCard} variant="outlined">
            <View style={styles.licenseHeader}>
              <View style={styles.licenseInfo}>
                <Text style={styles.licenseName}>{lib.name}</Text>
                <Text style={styles.licenseVersion}>v{lib.version}</Text>
              </View>
              <View style={styles.licenseMeta}>
                <Badge variant="info" size="xs">{lib.license}</Badge>
              </View>
            </View>
            <Text style={styles.licenseDesc}>{lib.description}</Text>
            <Pressable
              style={styles.licenseLink}
              onPress={() => handleOpenUrl(lib.url)}
            >
              <Ionicons name="open-outline" size={16} color={themeColors.primary} style={styles.linkIcon} />
              <Text style={styles.linkText}>查看原始碼與授權</Text>
            </Pressable>
          </Card>
        ))}

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            總計 {LICENSES.length} 個開源依賴專案
          </Text>
          <Text style={styles.footerText}>
            多數採用 MIT 授權，少數為 BSD-3-Clause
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
  intro: {
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
    backgroundColor: 'rgba(0, 212, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.2)',
  },
  introText: {
    fontSize: 13,
    fontFamily: 'ui',
    opacity: 0.8,
    lineHeight: 20,
    textAlign: 'center',
  },
  licenseCard: {
    marginBottom: 12,
  },
  licenseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  licenseInfo: {
    flex: 1,
  },
  licenseName: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'ui',
    marginBottom: 2,
  },
  licenseVersion: {
    fontSize: 12,
    fontFamily: 'mono',
    opacity: 0.5,
  },
  licenseMeta: {
    marginLeft: 12,
  },
  licenseDesc: {
    fontSize: 13,
    fontFamily: 'ui',
    opacity: 0.6,
    marginBottom: 12,
    lineHeight: 20,
  },
  licenseLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#2A3448',
  },
  linkIcon: {
    marginRight: 2,
  },
  linkText: {
    fontSize: 12,
    fontFamily: 'ui',
    color: '#00D4FF',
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
    fontFamily: 'mono',
    opacity: 0.4,
    marginBottom: 2,
  },
});

import { Badge } from '@/components/ui/Badge';