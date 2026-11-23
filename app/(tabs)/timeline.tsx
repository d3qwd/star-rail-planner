import { View, Text, Pressable, FlatList, StyleSheet, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useUIStore } from '@/stores/uiStore';
import { useEventStore } from '@/stores/eventStore';
import { useEffect, useState, useMemo } from 'react';
import { format, startOfDay, isSameDay, differenceInDays } from 'date-fns';
import { zhTW } from 'date-fns/locale';
import type { Event } from '@/types';
import { EventBlock } from '@/components/calendar/EventBlock';
import { PathBadge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/calendar/EmptyState';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { router } from 'expo-router';

export default function TimelineScreen() {
  const { themeColors } = useUIStore();
  const { events, loadEvents } = useEventStore();
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterPath, setFilterPath] = useState<string | null>(null);
  const [filterPriority, setFilterPriority] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadEvents();
    setRefreshing(false);
  };

  const filteredEvents = useMemo(() => {
    let result = [...events].sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter((e) =>
        e.title.toLowerCase().includes(query) ||
        e.description?.toLowerCase().includes(query) ||
        e.location?.toLowerCase().includes(query)
      );
    }

    if (filterPath) {
      result = result.filter((e) => e.path === filterPath);
    }

    if (filterPriority) {
      result = result.filter((e) => e.priority === filterPriority);
    }

    return result;
  }, [events, searchQuery, filterPath, filterPriority]);

  const groupedEvents = useMemo(() => {
    const groups: Record<string, Event[]> = {};
    filteredEvents.forEach((event) => {
      const dateKey = format(new Date(event.startTime), 'yyyy-MM-dd');
      if (!groups[dateKey]) groups[dateKey] = [];
      groups[dateKey].push(event);
    });
    return Object.entries(groups).sort(([a], [b]) => a.localeCompare(b));
  }, [filteredEvents]);

  const hasEvents = filteredEvents.length > 0;

  const handleEventPress = (event: Event) => {
    setSelectedEventId(event.id);
    router.push(`/event/${event.id}`);
  };

  const renderSectionHeader = ({ section }: { section: [string, Event[]] }) => {
    const [dateKey, dayEvents] = section;
    const date = new Date(dateKey);
    const isToday = isSameDay(date, new Date());
    const diff = differenceInDays(date, new Date());

    let dateLabel = format(date, 'yyyy年MM月dd日 EEEE', { locale: zhTW });
    if (diff === 0) dateLabel = '今天 ' + dateLabel;
    else if (diff === 1) dateLabel = '明天 ' + dateLabel;
    else if (diff === -1) dateLabel = '昨天 ' + dateLabel;

    return (
      <View style={styles.sectionHeader}>
        <View style={styles.sectionHeaderLeft}>
          <Text style={[
            styles.sectionDate,
            isToday && styles.sectionDateToday,
          ]}>
            {dateLabel}
          </Text>
          <PathBadge path={dayEvents[0].path} size="sm" style={{ marginLeft: 8 }} />
        </View>
        <Text style={styles.sectionCount}>{dayEvents.length} 個行程</Text>
      </View>
    );
  };

  const renderItem = ({ item }: { item: Event }) => (
    <Pressable
      key={item.id}
      onPress={() => handleEventPress(item)}
      style={[
        styles.eventItem,
        selectedEventId === item.id && styles.eventItemSelected,
      ]}
    >
      <EventBlock
        event={item}
        onPress={() => handleEventPress(item)}
        isSelected={selectedEventId === item.id}
        compact
      />
    </Pressable>
  );

  const PATHS = [
    { key: 'destruction', label: '毀滅' },
    { key: 'preservation', label: '存護' },
    { key: 'hunt', label: '獵識' },
    { key: 'erudition', label: '智識' },
    { key: 'harmony', label: '同諧' },
    { key: 'nihility', label: '虛無' },
    { key: 'abundance', label: '豐饒' },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>時間軸</Text>
        <Pressable
          onPress={() => setShowFilters(!showFilters)}
          style={styles.filterButton}
        >
          <Ionicons name="funnel-outline" size={24} color={themeColors.textPrimary} />
        </Pressable>
      </View>

      {showFilters && (
        <View style={styles.filters}>
          <View style={styles.filterRow}>
            <Text style={styles.filterLabel}>命途</Text>
            <View style={styles.filterChips}>
              <Pressable
                onPress={() => setFilterPath(null)}
                style={[styles.filterChip, !filterPath && styles.filterChipActive]}
              >
                <Text style={[styles.filterChipText, !filterPath && styles.filterChipTextActive]}>全部</Text>
              </Pressable>
              {PATHS.map((path) => (
                <Pressable
                  key={path.key}
                  onPress={() => setFilterPath(filterPath === path.key ? null : path.key)}
                  style={[styles.filterChip, filterPath === path.key && styles.filterChipActive]}
                >
                  <Text style={[styles.filterChipText, filterPath === path.key && styles.filterChipTextActive]}>
                    {path.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
          <View style={styles.filterRow}>
            <Text style={styles.filterLabel}>優先級</Text>
            <View style={styles.filterChips}>
              <Pressable
                onPress={() => setFilterPriority(null)}
                style={[styles.filterChip, !filterPriority && styles.filterChipActive]}
              >
                <Text style={[styles.filterChipText, !filterPriority && styles.filterChipTextActive]}>全部</Text>
              </Pressable>
              {['low', 'medium', 'high', 'urgent'].map((p) => (
                <Pressable
                  key={p}
                  onPress={() => setFilterPriority(filterPriority === p ? null : p)}
                  style={[styles.filterChip, filterPriority === p && styles.filterChipActive]}
                >
                  <Text style={[styles.filterChipText, filterPriority === p && styles.filterChipTextActive]}>
                    {p === 'low' ? '低' : p === 'medium' ? '中' : p === 'high' ? '高' : '急'}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        </View>
      )}

      <View style={styles.searchBar}>
        <Ionicons name="search-outline" size={20} color={themeColors.textMuted} style={styles.searchIcon} />
        <Text
          placeholder="搜尋行程..."
          placeholderTextColor={themeColors.textMuted}
          value={searchQuery}
          onChangeText={setSearchQuery}
          style={styles.searchInput}
        />
      </View>

      {hasEvents ? (
        <FlatList
          data={groupedEvents}
          keyExtractor={(item) => item[0]}
          renderItem={renderItem}
          renderSectionHeader={renderSectionHeader}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#00D4FF']}
            />
          }
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <EmptyState
          type={searchQuery || filterPath || filterPriority ? 'noSearchResults' : 'noEvents'}
          title={searchQuery || filterPath || filterPriority ? '找不到符合條件的行程' : '暫無行程'}
          message={searchQuery || filterPath || filterPriority ? '嘗試調整搜尋關鍵字或篩選條件' : '點擊右下角 + 新增第一個行程'}
        />
      )}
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
    justifyContent: 'space-between',
    alignItems: 'center',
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
  filterButton: {
    padding: 8,
  },
  filters: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#2A3448',
    backgroundColor: '#121826',
  },
  filterRow: {
    marginBottom: 12,
  },
  filterLabel: {
    fontSize: 13,
    fontWeight: '600',
    fontFamily: 'ui',
    marginBottom: 8,
    opacity: 0.7,
  },
  filterChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  filterChipActive: {
    backgroundColor: '#00D4FF',
    borderColor: '#00D4FF',
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '500',
    fontFamily: 'ui',
  },
  filterChipTextActive: {
    color: '#0A0E17',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#121826',
    borderBottomWidth: 1,
    borderBottomColor: '#2A3448',
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    fontFamily: 'ui',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingBottom: 100,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#2A3448',
  },
  sectionHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionDate: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'ui',
  },
  sectionDateToday: {
    color: '#00D4FF',
  },
  sectionCount: {
    fontSize: 12,
    fontFamily: 'ui',
    opacity: 0.5,
  },
  eventItem: {
    marginBottom: 8,
  },
  eventItemSelected: {
    backgroundColor: 'rgba(0, 212, 255, 0.1)',
    borderRadius: 12,
    padding: 4,
  },
});