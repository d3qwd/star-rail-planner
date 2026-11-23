import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useUIStore } from '@/stores/uiStore';
import { Card } from '@/components/ui/Card';
import { Switch } from '@/components/ui/Switch';
import { Button } from '@/components/ui/Button';
import { CHARACTERS } from '@/constants';
import { router } from 'expo-router';

export default function ThemeSettingsScreen() {
  const { themeColors, preferences, themeMode, setThemeMode, currentCharacter, setCurrentCharacter, updatePreferences, reduceMotion, setReduceMotion, highContrast, setHighContrast, fontScale, setFontScale } = useUIStore();

  const handleCharacterSelect = (characterId: string) => {
    setCurrentCharacter(characterId);
    updatePreferences({ selectedCharacter: characterId });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={28} color={themeColors.textPrimary} />
        </Pressable>
        <Text style={styles.headerTitle}>主題與角色</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Card style={styles.section} variant="outlined">
          <Text style={styles.sectionTitle}>主題模式</Text>

          <View style={styles.themeOptions}>
            {['dark', 'light', 'auto'].map((mode) => (
              <Pressable
                key={mode}
                onPress={() => setThemeMode(mode as any)}
                style={[
                  styles.themeOption,
                  themeMode === mode && styles.themeOptionActive,
                ]}
              >
                <View style={[
                  styles.themeOptionPreview,
                  mode === 'dark' && styles.previewDark,
                  mode === 'light' && styles.previewLight,
                  mode === 'auto' && styles.previewAuto,
                ]} />
                <Text style={[
                  styles.themeOptionLabel,
                  themeMode === mode && styles.themeOptionLabelActive,
                ]}>
                  {mode === 'dark' ? '深色' : mode === 'light' ? '淺色' : '跟隨系統'}
                </Text>
              </Pressable>
            ))}
          </View>
        </Card>

        <Card style={styles.section} variant="outlined">
          <Text style={styles.sectionTitle}>角色主題</Text>
          <Text style={styles.sectionSubtitle}>選擇你的開拓者同伴，UI 將採用對應命途配色</Text>

          <View style={styles.characterGrid}>
            {CHARACTERS.map((character) => (
              <Pressable
                key={character.id}
                onPress={() => handleCharacterSelect(character.id)}
                style={[
                  styles.characterCard,
                  currentCharacter === character.id && styles.characterCardActive,
                ]}
              >
                <View style={[
                  styles.characterAvatar,
                  { borderColor: PATH_COLORS[character.path as keyof typeof PATH_COLORS] },
                ]}>
                  <Text style={styles.characterAvatarText}>{character.name[0]}</Text>
                </View>
                <Text style={[
                  styles.characterName,
                  currentCharacter === character.id && styles.characterNameActive,
                ]}>
                  {character.name}
                </Text>
                <Text style={[
                  styles.characterPath,
                  currentCharacter === character.id && styles.characterPathActive,
                ]}>
                  {character.path}
                </Text>
              </Pressable>
            ))}
          </View>
        </Card>

        <Card style={styles.section} variant="outlined">
          <Text style={styles.sectionTitle}>無障礙</Text>

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>減少動態效果</Text>
              <Text style={styles.settingDesc}>關閉過場動畫與過渡效果</Text>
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
              <Text style={styles.settingDesc}>提高介面對比度以利閱讀</Text>
            </View>
            <Switch
              value={highContrast}
              onValueChange={setHighContrast}
              size="md"
            />
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>字體大小</Text>
              <Text style={styles.settingDesc}>調整全應用字體縮放比例</Text>
            </View>
          </View>
          <View style={styles.fontScaleSlider}>
            <Text style={styles.fontScaleLabel}>小</Text>
            <Slider
              value={fontScale}
              onValueChange={setFontScale}
              min={0.8}
              max={1.5}
              step={0.1}
              trackColor={{ min: themeColors.border, max: themeColors.primary }}
              thumbColor={themeColors.background}
            />
            <Text style={styles.fontScaleLabel}>大</Text>
          </View>
        </Card>
      </ScrollView>
    </View>
  );
}

const PATH_COLORS = {
  destruction: '#FF3366',
  preservation: '#FFCC00',
  hunt: '#00CC99',
  erudition: '#9966FF',
  harmony: '#FF9933',
  nihility: '#CC33FF',
  abundance: '#00FFCC',
};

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
  themeOptions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  themeOption: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  themeOptionPreview: {
    width: 60,
    height: 60,
    borderRadius: 16,
    marginBottom: 8,
    borderWidth: 2,
  },
  previewDark: {
    backgroundColor: '#0A0E17',
    borderColor: '#2A3448',
  },
  previewLight: {
    backgroundColor: '#F0F4FA',
    borderColor: '#D0D8E8',
  },
  previewAuto: {
    backgroundColor: '#0A0E17',
    borderColor: '#00D4FF',
  },
  themeOptionLabel: {
    fontSize: 13,
    fontFamily: 'ui',
    textAlign: 'center',
  },
  themeOptionLabelActive: {
    color: '#00D4FF',
    fontWeight: '600',
  },
  themeOptionActive: {},
  characterGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  characterCard: {
    width: '31%',
    alignItems: 'center',
    padding: 12,
    borderRadius: 16,
    borderWidth: 2,
    backgroundColor: 'rgba(255,255,255,0.03)',
    marginBottom: 12,
  },
  characterCardActive: {
    borderColor: '#00D4FF',
    backgroundColor: 'rgba(0, 212, 255, 0.1)',
  },
  characterAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#121826',
    marginBottom: 8,
  },
  characterAvatarText: {
    fontSize: 24,
    fontWeight: '700',
    fontFamily: 'title',
  },
  characterName: {
    fontSize: 13,
    fontWeight: '600',
    fontFamily: 'ui',
    textAlign: 'center',
  },
  characterNameActive: {
    color: '#00D4FF',
  },
  characterPath: {
    fontSize: 11,
    fontFamily: 'ui',
    opacity: 0.6,
    textAlign: 'center',
    marginTop: 2,
  },
  characterPathActive: {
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
  fontScaleSlider: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 12,
  },
  fontScaleLabel: {
    fontSize: 13,
    fontFamily: 'ui',
    opacity: 0.6,
    width: 30,
  },
});

import { Slider } from '@/components/ui/Slider';