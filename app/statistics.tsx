import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useUIStore } from '@/stores/uiStore';
import { useEventStore } from '@/stores/eventStore';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Progress } from '@/components/ui/Progress';
import { router } from 'expo-router';
import { PATH_COLORS, CHARACTERS } from '@/constants';
import { format } from 'date-fns';
import { zhTW } from 'date-fns/locale';

export default function StatisticsScreen() {
  const { themeColors, currentCharacter, getPathColor } = useUIStore();
  const { getStatistics, events } = useEventStore();

  const stats = getStatistics();
  const pathColor = getPathColor(currentCharacter);
  const character = CHARACTERS.find(c => c.id === currentCharacter) || CHARACTERS[0];

  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'year'>('week');
  const [pathDistribution, setPathDistribution] = useState<Record<string, number>>({});

  useEffect(() => {
    calculatePathDistribution();
  }, [events]);

  const calculatePathDistribution = () => {
    const dist: Record<string, number> = {};
    events.forEach(event => {
      dist[event.path] = (dist[event.path] || 0) + 1;
    });
    setPathDistribution(dist);
  };

  const getPeriodStats = () => {
    const now = new Date();
    let startDate: Date;

    switch (selectedPeriod) {
      case 'week':
        startDate = new Date(now);
        startDate.setDate(now.getDate() - 7);
        break;
      case 'month':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case 'year':
        startDate = new Date(now.getFullYear(), 0, 1);
        break;
    }

    const periodEvents = events.filter(e => new Date(e.startTime) >= startDate);
    const completed = periodEvents.filter(e => e.completed).length;
    const total = periodEvents.length;

    return { completed, total, completionRate: total > 0 ? (completed / total) * 100 : 0 };
  };

  const periodStats = getPeriodStats();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={28} color={themeColors.textPrimary} />
        </Pressable>
        <Text style={styles.headerTitle}>統計與成就</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.characterBanner}>
          <View style={styles.bannerBackground} />
          <View style={styles.bannerContent}>
            <View style={styles.characterAvatar}>
              <Text style={styles.avatarText}>{character.name[0]}</Text>
            </View>
            <View style={styles.characterInfo}>
              <Text style={styles.characterName}>{character.name}</Text>
              <Text style={styles.characterPath}>{character.path}</Text>
            </View>
            <View style={styles.bannerStats}>
              <Text style={styles.bannerStatValue}>{stats.currentStreak}</Text>
              <Text style={styles.bannerStatLabel}>連續天數</Text>
            </View>
          </View>
        </View>

        <Card style={styles.section} variant="outlined">
          <Text style={styles.sectionTitle}>總覽</Text>

          <View style={styles.overviewGrid}>
            {[
              { label: '總行程', value: stats.totalEvents, icon: 'calendar-outline', color: themeColors.primary },
              { label: '已完成', value: stats.completedEvents, icon: 'checkmark-done-outline', color: themeColors.success },
              { label: '完成率', value: stats.totalEvents > 0 ? `${Math.round((stats.completedEvents / stats.totalEvents) * 100)}%` : '0%', icon: 'trending-up-outline', color: themeColors.harmony },
              { label: '專注時長', value: `${Math.floor(stats.totalFocusTime / 60)} 分鐘`, icon: 'timer-outline', color: themeColors.erudition },
              { label: '專注次數', value: stats.totalFocusSessions, icon: 'play-outline', color: themeColors.destruction },
              { label: '最長連續', value: `${stats.longestStreak} 天`, icon: 'flame-outline', color: themeColors.abundance },
            ].map((stat) => (
              <View key={stat.label} style={styles.statCard}>
                <View style={[styles.statIconContainer, { backgroundColor: `${stat.color}20` }]}>
                  <Ionicons name={stat.icon} size={24} color={stat.color} />
                </View>
                <Text style={styles.statValue}>{stat.value}</Text>
                <Text style={styles.statLabel}>{stat.label}</Text>
              </View>
            ))}
          </View>
        </Card>

        <Card style={styles.section} variant="outlined">
          <Text style={styles.sectionTitle}>近期表現</Text>

          <View style={styles.periodSelector}>
            {['week', 'month', 'year'].map((period) => (
              <Pressable
                key={period}
                onPress={() => setSelectedPeriod(period as any)}
                style={[
                  styles.periodOption,
                  selectedPeriod === period && styles.periodOptionActive,
                ]}
              >
                <Text style={[
                  styles.periodOptionText,
                  selectedPeriod === period && styles.periodOptionTextActive,
                ]}>
                  {period === 'week' ? '近 7 天' : period === 'month' ? '本月' : '今年'}
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.periodStats}>
            <View style={styles.periodStatCard}>
              <View style={[styles.periodStatIcon, { backgroundColor: `${themeColors.success}20` }]}>
                <Ionicons name="checkmark-circle-outline" size={24} color={themeColors.success} />
              </View>
              <Text style={styles.periodStatValue}>{periodStats.completed}</Text>
              <Text style={styles.periodStatLabel}>已完成</Text>
            </View>
            <View style={styles.periodStatCard}>
              <View style={[styles.periodStatIcon, { backgroundColor: `${themeColors.primary}20` }]}>
                <Ionicons name="calendar-outline" size={24} color={themeColors.primary} />
              </View>
              <Text style={styles.periodStatValue}>{periodStats.total}</Text>
              <Text style={styles.periodStatLabel}>總行程</Text>
            </View>
            <View style={styles.periodStatCard}>
              <View style={[styles.periodStatIcon, { backgroundColor: `${themeColors.harmony}20` }]}>
                <Ionicons name="trending-up-outline" size={24} color={themeColors.harmony} />
              </View>
              <Text style={styles.periodStatValue}>{periodStats.completionRate.toFixed(1)}%</Text>
              <Text style={styles.periodStatLabel}>完成率</Text>
            </View>
          </View>

          <View style={styles.progressSection}>
            <Text style={styles.progressLabel}>完成率進度</Text>
            <Progress
              value={periodStats.completionRate / 100}
              color={themeColors.harmony}
              trackColor={themeColors.border}
              height={8}
              showLabel
              label={`${periodStats.completionRate.toFixed(1)}%`}
            />
          </View>
        </Card>

        <Card style={styles.section} variant="outlined">
          <Text style={styles.sectionTitle}>命途分佈</Text>
          <Text style={styles.sectionSubtitle}>您的行程按命途分類統計</Text>

          <View style={styles.pathDistGrid}>
            {Object.entries(PATH_COLORS).map(([path, color]) => {
              const count = pathDistribution[path] || 0;
              const percentage = stats.totalEvents > 0 ? (count / stats.totalEvents) * 100 : 0;
              return (
                <View key={path} style={styles.pathDistItem}>
                  <View style={styles.pathDistHeader}>
                    <View style={[styles.pathColorDot, { backgroundColor: color }]} />
                    <Text style={styles.pathDistName}>{path}</Text>
                  </View>
                  <Text style={styles.pathDistCount}>{count} 項</Text>
                  <Progress
                    value={percentage / 100}
                    color={color}
                    trackColor={themeColors.border}
                    height={4}
                    style={styles.pathDistProgress}
                  />
                  <Text style={styles.pathDistPercent}>{percentage.toFixed(1)}%</Text>
                </View>
              );
            })}
          </View>
        </Card>

        <Card style={styles.section} variant="outlined">
          <Text style={styles.sectionTitle}>專注統計</Text>

          <View style={styles.focusStats}>
            <View style={styles.focusStatItem}>
              <Text style={styles.focusStatValue}>{Math.floor(stats.totalFocusTime / 60)}</Text>
              <Text style={styles.focusStatLabel}>總分鐘數</Text>
            </View>
            <View style={styles.focusStatItem}>
              <Text style={styles.focusStatValue}>{stats.totalFocusSessions}</Text>
              <Text style={styles.focusStatLabel}>總次數</Text>
            </View>
            <View style={styles.focusStatItem}>
              <Text style={styles.focusStatValue}>
                {stats.totalFocusSessions > 0
                  ? Math.round(stats.totalFocusTime / stats.totalFocusSessions)
                  : 0}
              </Text>
              <Text style={styles.focusStatLabel}>平均分鐘/次</Text>
            </View>
            <View style={styles.focusStatItem}>
              <Text style={styles.focusStatValue}>
                {stats.averageSessionLength ? Math.round(stats.averageSessionLength) : 0}
              </Text>
              <Text style={styles.focusStatLabel}>平均時長</Text>
            </View>
          </View>

          <View style={styles.focusTypes}>
            <Text style={styles.focusTypeTitle}>專注類型分佈</Text>
            <View style={styles.focusTypeGrid}>
              {[
                { type: 'pomodoro', label: '番茄鐘', color: themeColors.destruction },
                { type: 'deep_work', label: '深度工作', color: themeColors.erudition },
                { type: 'break', label: '休息', color: themeColors.harmony },
                { type: 'custom', label: '自訂', color: themeColors.primary },
              ].map((item) => (
                <View key={item.type} style={styles.focusTypeItem}>
                  <View style={[styles.focusTypeColor, { backgroundColor: item.color }]} />
                  <Text style={styles.focusTypeLabel}>{item.label}</Text>
                  <Text style={styles.focusTypeCount}>統計中...</Text>
                </View>
              ))}
            </View>
          </View>
        </Card>

        <Card style={styles.section} variant="outlined">
          <Text style={styles.sectionTitle}>優先級分佈</Text>

          <View style={styles.priorityGrid}>
            {[
              { priority: 'urgent', label: '緊急', color: themeColors.destruction },
              { priority: 'high', label: '高', color: themeColors.warning },
              { priority: 'medium', label: '中', color: themeColors.info },
              { priority: 'low', label: '低', color: themeColors.success },
            ].map((item) => {
              const count = events.filter(e => e.priority === item.priority).length;
              const percentage = stats.totalEvents > 0 ? (count / stats.totalEvents) * 100 : 0;
              return (
                <View key={item.priority} style={styles.priorityItem}>
                  <View style={styles.priorityHeader}>
                    <Badge variant={item.priority === 'urgent' ? 'error' : item.priority === 'high' ? 'warning' : item.priority === 'medium' ? 'info' : 'success'} size="sm">
                      {item.label}
                    </Badge>
                    <Text style={styles.priorityCount}>{count} 項 ({percentage.toFixed(1)}%)</Text>
                  </View>
                  <Progress
                    value={percentage / 100}
                    color={item.color}
                    trackColor={themeColors.border}
                    height={4}
                  />
                </View>
              );
            })}
          </View>
        </Card>

        <Card style={styles.section} variant="outlined">
          <Text style={styles.sectionTitle}>快速操作</Text>

          <View style={styles.quickActions}>
            <Button variant="primary" onPress={() => router.push('/achievements')} fullWidth style={{ marginBottom: 8 }} leftIcon={<Ionicons name="trophy-outline" size={20} />}>
              查看成就詳情
            </Button>
            <Button variant="outline" onPress={() => router.push('/focus/session')} fullWidth leftIcon={<Ionicons name="timer-outline" size={20} />}>
              開始專注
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
  characterBanner: {
    position: 'relative',
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 16,
  },
  bannerBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 212, 255, 0.1)',
  },
  bannerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    justifyContent: 'space-between',
  },
  characterAvatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#121826',
    borderWidth: 2,
    borderColor: '#00D4FF',
  },
  avatarText: {
    fontSize: 28,
    fontWeight: '700',
    fontFamily: 'title',
    color: '#00D4FF',
  },
  characterInfo: {
    flex: 1,
    marginLeft: 16,
  },
  characterName: {
    fontSize: 20,
    fontWeight: '700',
    fontFamily: 'title',
  },
  characterPath: {
    fontSize: 13,
    fontFamily: 'ui',
    opacity: 0.6,
  },
  bannerStats: {
    alignItems: 'flex-end',
  },
  bannerStatValue: {
    fontSize: 32,
    fontWeight: '700',
    fontFamily: 'title',
    color: '#00D4FF',
  },
  bannerStatLabel: {
    fontSize: 12,
    fontFamily: 'ui',
    opacity: 0.6,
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
  overviewGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statCard: {
    flex: 1,
    minWidth: '30%',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
  },
  statIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
    fontFamily: 'title',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 12,
    fontFamily: 'ui',
    opacity: 0.6,
    textAlign: 'center',
  },
  periodSelector: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  periodOption: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
    alignItems: 'center',
  },
  periodOptionActive: {
    backgroundColor: 'rgba(0, 212, 255, 0.15)',
    borderColor: '#00D4FF',
  },
  periodOptionText: {
    fontSize: 13,
    fontWeight: '600',
    fontFamily: 'ui',
  },
  periodOptionTextActive: {
    color: '#00D4FF',
  },
  periodStats: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  periodStatCard: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
  },
  periodStatIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  periodStatValue: {
    fontSize: 20,
    fontWeight: '700',
    fontFamily: 'title',
    marginBottom: 2,
  },
  periodStatLabel: {
    fontSize: 12,
    fontFamily: 'ui',
    opacity: 0.6,
  },
  progressSection: {
    marginTop: 8,
  },
  progressLabel: {
    fontSize: 13,
    fontWeight: '600',
    fontFamily: 'ui',
    marginBottom: 8,
  },
  pathDistGrid: {
    gap: 12,
  },
  pathDistItem: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
  },
  pathDistHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  pathColorDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  pathDistName: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'ui',
  },
  pathDistCount: {
    fontSize: 13,
    fontFamily: 'ui',
    color: '#00D4FF',
    marginBottom: 8,
  },
  pathDistProgress: {
    marginBottom: 4,
  },
  pathDistPercent: {
    fontSize: 12,
    fontFamily: 'mono',
    opacity: 0.6,
    textAlign: 'right',
  },
  focusStats: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  focusStatItem: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
  },
  focusStatValue: {
    fontSize: 24,
    fontWeight: '700',
    fontFamily: 'title',
    marginBottom: 2,
  },
  focusStatLabel: {
    fontSize: 12,
    fontFamily: 'ui',
    opacity: 0.6,
    textAlign: 'center',
  },
  focusTypes: {
    marginTop: 8,
  },
  focusTypeTitle: {
    fontSize: 13,
    fontWeight: '600',
    fontFamily: 'ui',
    marginBottom: 12,
  },
  focusTypeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  focusTypeItem: {
    flex: 1,
    minWidth: '40%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
  },
  focusTypeColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  focusTypeLabel: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'ui',
  },
  focusTypeCount: {
    fontSize: 12,
    fontFamily: 'ui',
    opacity: 0.6,
    marginLeft: 'auto',
  },
  priorityGrid: {
    gap: 12,
  },
  priorityItem: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
  },
  priorityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  priorityCount: {
    fontSize: 13,
    fontFamily: 'ui',
    opacity: 0.7,
  },
  quickActions: {
    gap: 8,
  },
});

import { useState, useEffect } from 'react';