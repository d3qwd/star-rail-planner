import { View, Text, Pressable, ScrollView, StyleSheet, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useUIStore } from '@/stores/uiStore';
import { useEventStore } from '@/stores/eventStore';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Progress } from '@/components/ui/Progress';
import { router } from 'expo-router';
import { ACHIEVEMENTS, PATH_COLORS } from '@/constants';
import { useEffect, useRef } from 'react';

export default function AchievementsScreen() {
  const { themeColors, getPathColor } = useUIStore();
  const { achievements: userAchievements, getStatistics } = useEventStore();
  const stats = getStatistics();

  const [animatedAchievements, setAnimatedAchievements] = useState<Set<string>>(new Set());
  const animationRefs = useRef<Record<string, Animated.Value>>({});

  useEffect(() => {
    // Check for newly unlocked achievements
    userAchievements.forEach(achievement => {
      if (achievement.unlocked && !animatedAchievements.has(achievement.id)) {
        triggerUnlockAnimation(achievement.id);
      }
    });
  }, [userAchievements]);

  const triggerUnlockAnimation = (id: string) => {
    const anim = new Animated.Value(0);
    animationRefs.current[id] = anim;
    setAnimatedAchievements(prev => new Set(prev).add(id));

    Animated.sequence([
      Animated.timing(anim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: false,
      }),
      Animated.delay(2000),
      Animated.timing(anim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: false,
      }),
    ]).start();
  };

  const getProgress = (achievement: typeof ACHIEVEMENTS[0]) => {
    switch (achievement.id) {
      case 'first_event':
        return Math.min(stats.totalEvents / 1, 1);
      case 'event_master':
        return Math.min(stats.totalEvents / 100, 1);
      case 'completionist':
        return stats.totalEvents > 0 ? stats.completedEvents / stats.totalEvents : 0;
      case 'streak_3':
        return Math.min(stats.currentStreak / 3, 1);
      case 'streak_7':
        return Math.min(stats.currentStreak / 7, 1);
      case 'streak_30':
        return Math.min(stats.currentStreak / 30, 1);
      case 'focus_novice':
        return Math.min(stats.totalFocusSessions / 10, 1);
      case 'focus_expert':
        return Math.min(stats.totalFocusSessions / 100, 1);
      case 'focus_master':
        return Math.min(stats.totalFocusTime / (60 * 100), 1);
      case 'path_explorer':
        const pathsUsed = new Set(Object.values(userAchievements).flatMap(a => a.path || [])).size;
        return Math.min(pathsUsed / 7, 1);
      case 'early_bird':
        return 0; // Would need specific tracking
      case 'night_owl':
        return 0;
      case 'perfectionist':
        return stats.totalEvents > 0 && stats.completedEvents === stats.totalEvents ? 1 : 0;
      case 'planner':
        return 0;
      case 'archivist':
        return 0;
      case 'trailblazer':
        return 0;
      default:
        return 0;
    }
  };

  const isUnlocked = (id: string) => {
    return userAchievements[id]?.unlocked || false;
  };

  const sortedAchievements = [...ACHIEVEMENTS].sort((a, b) => {
    const aUnlocked = isUnlocked(a.id);
    const bUnlocked = isUnlocked(b.id);
    if (aUnlocked !== bUnlocked) return bUnlocked ? 1 : -1;
    return a.id.localeCompare(b.id);
  });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={28} color={themeColors.textPrimary} />
        </Pressable>
        <Text style={styles.headerTitle}>成就系統</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.summaryCard}>
          <View style={styles.summaryStats}>
            {[
              { label: '已解鎖', value: Object.values(userAchievements).filter(a => a.unlocked).length, color: themeColors.success },
              { label: '總計', value: ACHIEVEMENTS.length, color: themeColors.primary },
              { label: '完成度', value: `${Math.round((Object.values(userAchievements).filter(a => a.unlocked).length / ACHIEVEMENTS.length) * 100)}%`, color: themeColors.harmony },
            ].map((stat) => (
              <View key={stat.label} style={styles.summaryStat}>
                <Text style={[styles.summaryValue, { color: stat.color }]}>{stat.value}</Text>
                <Text style={styles.summaryLabel}>{stat.label}</Text>
              </View>
            ))}
          </View>
          <Progress
            value={Object.values(userAchievements).filter(a => a.unlocked).length / ACHIEVEMENTS.length}
            color={themeColors.harmony}
            trackColor={themeColors.border}
            height={6}
            style={styles.summaryProgress}
          />
        </View>

        <View style={styles.categoryTabs}>
          {['all', 'events', 'focus', 'streak', 'special'].map((category) => (
            <Pressable
              key={category}
              style={[
                styles.categoryTab,
              ]}
            >
              <Text style={styles.categoryTabText}>
                {category === 'all' ? '全部' :
                 category === 'events' ? '行程' :
                 category === 'focus' ? '專注' :
                 category === 'streak' ? '連續' : '特殊'}
              </Text>
            </Pressable>
          ))}
        </View>

        {sortedAchievements.map((achievement) => {
          const unlocked = isUnlocked(achievement.id);
          const progress = getProgress(achievement);
          const pathColor = achievement.path ? PATH_COLORS[achievement.path as keyof typeof PATH_COLORS] : themeColors.primary;
          const anim = animationRefs.current[achievement.id];

          return (
            <Animated.View
              key={achievement.id}
              style={[
                styles.achievementCard,
                unlocked && styles.achievementUnlocked,
                animatedAchievements.has(achievement.id) && styles.achievementAnimating,
              ]}
            >
              <View style={styles.achievementIconContainer}>
                <View style={[
                  styles.achievementIcon,
                  { backgroundColor: unlocked ? pathColor : themeColors.border },
                ]}>
                  <Ionicons
                    name={achievement.icon}
                    size={28}
                    color={unlocked ? '#0A0E17' : themeColors.textMuted}
                  />
                </View>
                {unlocked && (
                  <Animated.View
                    style={[
                      styles.unlockBadge,
                      {
                        transform: [{
                          scale: anim?.interpolate({
                            inputRange: [0, 0.5, 1],
                            outputRange: [0, 1.2, 1],
                          }) || 1,
                        }],
                        opacity: anim?.interpolate({
                          inputRange: [0, 0.1, 0.9, 1],
                          outputRange: [0, 1, 1, 0],
                        }) || 1,
                      },
                    ]}
                  >
                    <Ionicons name="sparkles" size={16} color="#0A0E17" />
                  </Animated.View>
                )}
              </View>

              <View style={styles.achievementContent}>
                <View style={styles.achievementHeader}>
                  <Text style={[
                    styles.achievementName,
                    !unlocked && styles.achievementLocked,
                  ]}>
                    {achievement.name}
                  </Text>
                  {achievement.path && (
                    <Badge variant="custom" size="xs" customColor={pathColor}>
                      {achievement.path}
                    </Badge>
                  )}
                </View>

                <Text style={[
                  styles.achievementDesc,
                  !unlocked && styles.achievementLocked,
                ]}>
                  {achievement.description}
                </Text>

                {!unlocked && (
                  <View style={styles.progressContainer}>
                    <Progress
                      value={progress}
                      color={pathColor}
                      trackColor={themeColors.border}
                      height={4}
                      style={styles.achievementProgress}
                    />
                    <Text style={styles.progressText}>
                      {Math.round(progress * 100)}% 完成
                    </Text>
                  </View>
                )}

                {unlocked && userAchievements[achievement.id]?.unlockedAt && (
                  <Text style={styles.unlockedAt}>
                    解鎖於 {format(new Date(userAchievements[achievement.id].unlockedAt), 'yyyy年MM月dd日', { locale: zhTW })}
                  </Text>
                )}
              </View>

              {unlocked && (
                <View style={styles.achievementReward}>
                  <Ionicons name="star-outline" size={20} color={themeColors.warning} />
                  <Text style={styles.rewardText}>+{achievement.reward} 星鐵幣</Text>
                </View>
              )}
            </Animated.View>
          );
        })}

        <View style={styles.legend}>
          <Text style={styles.legendTitle}>圖示說明</Text>
          <View style={styles.legendItems}>
            {[
              { icon: 'lock-closed-outline', text: '未解鎖', color: themeColors.textMuted },
              { icon: 'lock-open-outline', text: '已解鎖', color: themeColors.success },
              { icon: 'sparkles', text: '剛解鎖 (動畫中)', color: themeColors.warning },
            ].map((item) => (
              <View key={item.icon} style={styles.legendItem}>
                <Ionicons name={item.icon} size={20} color={item.color} style={styles.legendIcon} />
                <Text style={styles.legendText}>{item.text}</Text>
              </View>
            ))}
          </View>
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
  summaryCard: {
    marginBottom: 16,
    padding: 20,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 212, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.2)',
  },
  summaryStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  summaryStat: {
    alignItems: 'center',
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: '700',
    fontFamily: 'title',
    marginBottom: 2,
  },
  summaryLabel: {
    fontSize: 12,
    fontFamily: 'ui',
    opacity: 0.6,
  },
  summaryProgress: {
    marginTop: 8,
  },
  categoryTabs: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  categoryTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
  },
  categoryTabText: {
    fontSize: 13,
    fontWeight: '600',
    fontFamily: 'ui',
  },
  achievementCard: {
    flexDirection: 'row',
    marginBottom: 12,
    padding: 16,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
  },
  achievementUnlocked: {
    borderColor: 'rgba(255, 204, 0, 0.3)',
    backgroundColor: 'rgba(255, 204, 0, 0.05)',
  },
  achievementAnimating: {
    borderColor: '#FFCC00',
    backgroundColor: 'rgba(255, 204, 0, 0.1)',
  },
  achievementIconContainer: {
    position: 'relative',
    marginRight: 16,
  },
  achievementIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  unlockBadge: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFCC00',
    borderWidth: 2,
    borderColor: '#0A0E17',
  },
  achievementContent: {
    flex: 1,
  },
  achievementHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  achievementName: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: 'title',
    flex: 1,
  },
  achievementLocked: {
    opacity: 0.5,
  },
  achievementDesc: {
    fontSize: 13,
    fontFamily: 'ui',
    opacity: 0.7,
    marginBottom: 12,
    lineHeight: 20,
  },
  progressContainer: {
    gap: 4,
  },
  achievementProgress: {
    borderRadius: 2,
  },
  progressText: {
    fontSize: 12,
    fontFamily: 'mono',
    color: '#00D4FF',
    textAlign: 'right',
  },
  unlockedAt: {
    fontSize: 11,
    fontFamily: 'mono',
    opacity: 0.5,
    marginTop: 8,
  },
  achievementReward: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#2A3448',
  },
  rewardText: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'ui',
    color: '#FFCC00',
  },
  legend: {
    marginTop: 24,
    padding: 16,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
  },
  legendTitle: {
    fontSize: 13,
    fontWeight: '600',
    fontFamily: 'ui',
    marginBottom: 12,
  },
  legendItems: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  legendIcon: {
    marginRight: 4,
  },
  legendText: {
    fontSize: 12,
    fontFamily: 'ui',
    opacity: 0.7,
  },
});

import { useState } from 'react';
import { format } from 'date-fns';
import { zhTW } from 'date-fns/locale';