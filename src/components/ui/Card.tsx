import { View, ViewStyle, ReactNode } from 'react-native';
import { useUIStore } from '@/stores/uiStore';
import React from 'react';

export interface CardProps {
  children: ReactNode;
  variant?: 'default' | 'elevated' | 'outlined' | 'path';
  path?: 'destruction' | 'preservation' | 'hunt' | 'erudition' | 'harmony' | 'nihility' | 'abundance';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  onPress?: () => void;
  className?: string;
  style?: ViewStyle;
}

const PADDING_STYLES = {
  none: '',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-6',
} as const;

export const Card = React.forwardRef<View, CardProps>(({
  children,
  variant = 'default',
  path,
  padding = 'md',
  onPress,
  className = '',
  style,
}, ref) => {
  const { themeColors, getPathColor } = useUIStore();
  const pathColor = path ? getPathColor(path) : themeColors.primary;

  const baseStyle: ViewStyle = {
    borderRadius: 16,
    backgroundColor: themeColors.card,
  };

  const variantStyles: ViewStyle = variant === 'elevated'
    ? { ...baseStyle, shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.4, shadowRadius: 16, elevation: 8 }
    : variant === 'outlined'
    ? { ...baseStyle, borderWidth: 1, borderColor: themeColors.border }
    : variant === 'path'
    ? { ...baseStyle, borderWidth: 2, borderColor: pathColor }
    : baseStyle;

  const paddingStyle = PADDING_STYLES[padding];

  const Component = onPress ? require('react-native').Pressable : View;

  return (
    <Component
      ref={ref}
      onPress={onPress}
      style={[
        variantStyles,
        style,
      ]}
      className={paddingStyle}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityState={onPress ? { disabled: false } : undefined}
    >
      {children}
    </Component>
  );
});

Card.displayName = 'Card';

export const CardHeader = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <View className={`mb-3 ${className}`}>{children}</View>
);

export const CardContent = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <View className={className}>{children}</View>
);

export const CardFooter = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <View className={`mt-3 pt-3 border-t border-border ${className}`}>{children}</View>
);