import { View, Pressable, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';

export interface TabBarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  tabs: Array<{
    name: string;
    label: string;
    icon: string;
    activeIcon: string;
  }>;
  activeColor: string;
  inactiveColor: string;
  backgroundColor: string;
  borderColor: string;
}

export const TabBar = ({
  activeTab,
  onTabChange,
  tabs,
  activeColor,
  inactiveColor,
  backgroundColor,
  borderColor,
}: TabBarProps) => {
  return (
    <View
      style={[
        styles.container,
        { backgroundColor, borderTopColor: borderColor },
      ]}
    >
      <View style={styles.tabsContainer}>
        {tabs.map((tab) => {
          const isActive = activeTab === tab.name;
          return (
            <Pressable
              key={tab.name}
              onPress={() => onTabChange(tab.name)}
              style={[
                styles.tab,
                isActive && styles.tabActive,
              ]}
              accessibilityRole="button"
              accessibilityState={{ selected: isActive }}
              accessibilityLabel={tab.label}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons
                name={isActive ? tab.activeIcon : tab.icon}
                size={26}
                color={isActive ? activeColor : inactiveColor}
              />
              <Text
                style={[
                  styles.label,
                  { color: isActive ? activeColor : inactiveColor },
                ]}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderTopWidth: 1,
    paddingBottom: 8,
    paddingHorizontal: 8,
  },
  tabsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 8,
    minHeight: 56,
    justifyContent: 'center',
  },
  tabActive: {},
  label: {
    marginTop: 2,
    fontSize: 11,
    fontWeight: '600',
    fontFamily: 'ui',
  },
});