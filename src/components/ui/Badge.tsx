import { View, Text, ViewStyle, TextStyle, StyleSheet } from 'react-native';
import { useUIStore } from '@/stores/uiStore';
import React from 'react';

export interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'path' | 'priority' | 'success' | 'warning' | 'error' | 'info' | 'custom';
  path?: 'destruction' | 'preservation' | 'hunt' | 'erudition' | 'harmony' | 'nihility' | 'abundance';
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  size?: 'sm' | 'md' | 'lg';
  dot?: boolean;
  pulse?: boolean;
  customColor?: string;
  className?: string;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

const SIZE_STYLES = {
  sm: { paddingHorizontal: 6, paddingVertical: 2, fontSize: 10, borderRadius: 8, dotSize: 6 },
  md: { paddingHorizontal: 8, paddingVertical: 3, fontSize: 11, borderRadius: 10, dotSize: 8 },
  lg: { paddingHorizontal: 10, paddingVertical: 4, fontSize: 12, borderRadius: 12, dotSize: 10 },
} as const;

const PRIORITY_COLORS = {
  low: { bg: 'rgba(0, 204, 136, 0.15)', text: '#00CC88', border: 'rgba(0, 204, 136, 0.3)' },
  medium: { bg: 'rgba(0, 212, 255, 0.15)', text: '#00D4FF', border: 'rgba(0, 212, 255, 0.3)' },
  high: { bg: 'rgba(255, 184, 0, 0.15)', text: '#FFB800', border: 'rgba(255, 184, 0, 0.3)' },
  urgent: { bg: 'rgba(255, 68, 102, 0.15)', text: '#FF4466', border: 'rgba(255, 68, 102, 0.3)' },
} as const;

const VARIANT_COLORS = {
  default: { bg: 'bg-primary/15', text: 'text-primary', border: 'border-primary/30' },
  success: { bg: 'bg-success/15', text: 'text-success', border: 'border-success/30' },
  warning: { bg: 'bg-warning/15', text: 'text-warning', border: 'border-warning/30' },
  error: { bg: 'bg-error/15', text: 'text-error', border: 'border-error/30' },
  info: { bg: 'bg-info/15', text: 'text-info', border: 'border-info/30' },
} as const;

export const Badge = ({
  children,
  variant = 'default',
  path,
  priority,
  size = 'md',
  dot = false,
  pulse = false,
  className = '',
  style,
  textStyle,
}: BadgeProps) => {
  const { themeColors, getPathColor, reduceMotion } = useUIStore();
  const sizes = SIZE_STYLES[size];

  let bgColor: string, textColor: string, borderColor: string;

  if (priority) {
    const colors = PRIORITY_COLORS[priority];
    bgColor = colors.bg;
    textColor = colors.text;
    borderColor = colors.border;
  } else if (path) {
    const pathColor = getPathColor(path);
    bgColor = `${pathColor}26`; // 15% opacity
    textColor = pathColor;
    borderColor = `${pathColor}4D`; // 30% opacity
  } else if (variant === 'custom' && customColor) {
    bgColor = `${customColor}26`;
    textColor = customColor;
    borderColor = `${customColor}4D`;
  } else {
    const colors = VARIANT_COLORS[variant];
    // Handle NativeWind class names - convert to actual colors
    const colorMap: Record<string, string> = {
      'bg-primary/15': `${themeColors.primary}26`,
      'text-primary': themeColors.primary,
      'border-primary/30': `${themeColors.primary}4D`,
      'bg-success/15': `${themeColors.success}26`,
      'text-success': themeColors.success,
      'border-success/30': `${themeColors.success}4D`,
      'bg-warning/15': `${themeColors.warning}26`,
      'text-warning': themeColors.warning,
      'border-warning/30': `${themeColors.warning}4D`,
      'bg-error/15': `${themeColors.destruction}26`,
      'text-error': themeColors.destruction,
      'border-error/30': `${themeColors.destruction}4D`,
      'bg-info/15': `${themeColors.info}26`,
      'text-info': themeColors.info,
      'border-info/30': `${themeColors.info}4D`,
    };
    bgColor = colorMap[colors.bg] || `${themeColors.primary}26`;
    textColor = colorMap[colors.text] || themeColors.primary;
    borderColor = colorMap[colors.border] || `${themeColors.primary}4D`;
  }

  const containerStyle: ViewStyle = {
    paddingHorizontal: sizes.paddingHorizontal,
    paddingVertical: sizes.paddingVertical,
    borderRadius: sizes.borderRadius,
    backgroundColor: bgColor,
    borderWidth: 1,
    borderColor: borderColor,
    flexDirection: 'row',
    alignItems: 'center',
  };

  const pulseStyle = pulse && !reduceMotion ? styles.pulse : {};

  return (
    <View style={[containerStyle, style, pulseStyle]} className={className}>
      {dot && (
        <View
          style={[
            styles.dot,
            { width: sizes.dotSize, height: sizes.dotSize, borderRadius: sizes.dotSize / 2, backgroundColor: textColor },
          ]}
        />
      )}
      <Text
        style={[
          styles.text,
          { color: textColor, fontSize: sizes.fontSize, fontWeight: '600', fontFamily: 'ui' },
          textStyle,
        ]}
      >
        {children}
      </Text>
    </View>
  );
};

Badge.displayName = 'Badge';

const styles = StyleSheet.create({
  text: {
    marginLeft: 4,
  },
  dot: {},
  pulse: {
    animation: 'pulse 2s ease-in-out infinite',
  },
});

export const PriorityBadge = ({ priority, size = 'md', ...props }: { priority: 'low' | 'medium' | 'high' | 'urgent'; size?: 'sm' | 'md' | 'lg' } & Omit<BadgeProps, 'priority' | 'variant'>) => (
  <Badge priority={priority} size={size} {...props} />
);

export const PathBadge = ({ path, size = 'md', ...props }: { path: 'destruction' | 'preservation' | 'hunt' | 'erudition' | 'harmony' | 'nihility' | 'abundance'; size?: 'sm' | 'md' | 'lg' } & Omit<BadgeProps, 'path' | 'variant'>) => (
  <Badge path={path} size={size} variant="path" {...props} />
);