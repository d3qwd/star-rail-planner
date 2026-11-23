import { View, Image, Text, ViewStyle, TextStyle, StyleSheet } from 'react-native';
import { useUIStore } from '@/stores/uiStore';
import React from 'react';

export interface AvatarProps {
  source?: { uri: string } | number;
  name?: string;
  path?: 'destruction' | 'preservation' | 'hunt' | 'erudition' | 'harmony' | 'nihility' | 'abundance';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  shape?: 'circle' | 'square';
  status?: 'online' | 'offline' | 'busy' | 'away';
  className?: string;
  style?: ViewStyle;
}

const SIZE_VALUES = {
  xs: 24,
  sm: 32,
  md: 40,
  lg: 56,
  xl: 80,
} as const;

const STATUS_SIZE = {
  xs: 6,
  sm: 8,
  md: 10,
  lg: 14,
  xl: 18,
} as const;

const STATUS_COLORS = {
  online: '#00CC88',
  offline: '#607090',
  busy: '#FF4466',
  away: '#FFB800',
} as const;

export const Avatar = ({
  source,
  name,
  path,
  size = 'md',
  shape = 'circle',
  status,
  className = '',
  style,
}: AvatarProps) => {
  const { themeColors, getPathColor } = useUIStore();
  const dimension = SIZE_VALUES[size];
  const statusDimension = STATUS_SIZE[size];
  const borderRadius = shape === 'circle' ? dimension / 2 : 8;
  const pathColor = path ? getPathColor(path) : themeColors.primary;

  const getInitials = (fullName: string) => {
    return fullName
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const bgColor = `hsl(${Math.abs(name?.split('').reduce((a, c) => a + c.charCodeAt(0), 0) || 0) % 360}, 60%, 45%)`;

  return (
    <View style={style} className={className}>
      <View
        style={[
          styles.container,
          { width: dimension, height: dimension, borderRadius },
          { borderColor: pathColor, borderWidth: path ? 2 : 0 },
        ]}
      >
        {source ? (
          typeof source === 'number' ? (
            <Image
              source={source}
              style={[
                styles.image,
                { width: dimension, height: dimension, borderRadius },
              ]}
              resizeMode="cover"
            />
          ) : (
            <Image
              source={source}
              style={[
                styles.image,
                { width: dimension, height: dimension, borderRadius },
              ]}
              resizeMode="cover"
            />
          )
        ) : name ? (
          <Text
            style={[
              styles.initials,
              { fontSize: dimension * 0.35, color: themeColors.background },
            ]}
          >
            {getInitials(name)}
          </Text>
        ) : (
          <View
            style={[
              styles.placeholder,
              { width: dimension, height: dimension, borderRadius, backgroundColor: bgColor },
            ]}
          />
        )}
      </View>
      {status && (
        <View
          style={[
            styles.status,
            {
              width: statusDimension,
              height: statusDimension,
              borderRadius: statusDimension / 2,
              backgroundColor: STATUS_COLORS[status],
              borderColor: themeColors.background,
              borderWidth: 2,
              bottom: statusDimension / 2,
              right: statusDimension / 2,
            },
          ]}
        />
      )}
    </View>
  );
};

Avatar.displayName = 'Avatar';

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {},
  initials: {
    fontWeight: '700',
    fontFamily: 'title',
  },
  placeholder: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  status: {
    position: 'absolute',
  },
});