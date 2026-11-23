import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useUIStore } from '@/stores/uiStore';
import { TabBar } from '@/components/ui/TabBar';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';

const Tab = createBottomTabNavigator();

const TABS = [
  { name: 'index', label: '日曆', icon: 'calendar-outline', activeIcon: 'calendar' },
  { name: 'week', label: '周曆', icon: 'calendar-number-outline', activeIcon: 'calendar-number' },
  { name: 'month', label: '月曆', icon: 'calendar-outline', activeIcon: 'calendar' },
  { name: 'timeline', label: '時間軸', icon: 'timeline-outline', activeIcon: 'timeline' },
  { name: 'planning', label: '規劃', icon: 'rocket-outline', activeIcon: 'rocket' },
] as const;

export default function TabLayout() {
  const { activeTab, setActiveTab, themeColors } = useUIStore();
  const isDark = themeColors.background === '#0A0E17';

  const tabBarProps = React.useMemo(() => ({
    activeTab,
    onTabChange: setActiveTab,
    tabs: TABS,
    activeColor: themeColors.primary,
    inactiveColor: themeColors.textMuted,
    backgroundColor: themeColors.elevated,
    borderColor: themeColors.border,
  }), [activeTab, setActiveTab, themeColors]);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarActiveTintColor: themeColors.primary,
        tabBarInactiveTintColor: themeColors.textMuted,
        tabBarStyle: {
          backgroundColor: themeColors.elevated,
          borderTopWidth: 1,
          borderTopColor: themeColors.border,
          height: 70,
          paddingBottom: 10,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          fontFamily: 'ui',
        },
        headerShown: false,
      })}
      tabBar={(props) => <TabBar {...props} {...tabBarProps} />}
    >
      {TABS.map((tab) => (
        <Tab.Screen
          key={tab.name}
          name={tab.name}
          options={{
            tabBarIcon: ({ focused, color, size }) => (
              <Ionicons
                name={focused ? tab.activeIcon : tab.icon}
                size={size}
                color={color}
              />
            ),
          }}
        />
      ))}
    </Tab.Navigator>
  );
}