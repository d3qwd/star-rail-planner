import { Pressable, View, Animated, Easing, StyleSheet } from 'react-native';
import { useUIStore } from '@/stores/uiStore';
import React, { forwardRef, useEffect, useImperativeHandle } from 'react';

export interface SwitchProps {
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  trackColor?: { true: string; false: string };
  thumbColor?: { true: string; false: string };
  className?: string;
  style?: ViewStyle;
}

const SIZE_CONFIG = {
  sm: { width: 36, height: 20, thumbSize: 16, padding: 2 },
  md: { width: 52, height: 28, thumbSize: 24, padding: 2 },
  lg: { width: 64, height: 34, thumbSize: 30, padding: 2 },
} as const;

export const Switch = forwardRef<{ toggle: () => void }, SwitchProps>(({
  value,
  onValueChange,
  disabled = false,
  size = 'md',
  trackColor,
  thumbColor,
  className = '',
  style,
}, ref) => {
  const { themeColors, reduceMotion } = useUIStore();
  const config = SIZE_CONFIG[size];
  const animatedValue = React.useRef(new Animated.Value(value ? 1 : 0)).current;

  const trackColors = trackColor || {
    true: themeColors.primary,
    false: themeColors.border,
  };
  const thumbColors = thumbColor || {
    true: themeColors.background,
    false: themeColors.textMuted,
  };

  useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: value ? 1 : 0,
      duration: reduceMotion ? 0 : 200,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [value, animatedValue, reduceMotion]);

  const handlePress = () => {
    if (!disabled) {
      onValueChange(!value);
    }
  };

  const toggle = () => handlePress();

  useImperativeHandle(ref, () => ({ toggle }), []);

  const thumbTranslate = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [config.padding, config.width - config.thumbSize - config.padding],
  });

  const trackBgColor = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [trackColors.false, trackColors.true],
  });

  const thumbBgColor = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [thumbColors.false, thumbColors.true],
  });

  const borderColor = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [themeColors.border, trackColors.true],
  });

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled}
      accessibilityRole="switch"
      accessibilityState={{ checked: value, disabled }}
      style={[
        styles.container,
        { width: config.width, height: config.height },
        style,
        className,
      ]}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
    >
      <Animated.View
        style={[
          styles.track,
          {
            width: config.width,
            height: config.height,
            borderRadius: config.height / 2,
            backgroundColor: trackBgColor,
            borderWidth: 1,
            borderColor,
          },
        ]}
      />
      <Animated.View
        style={[
          styles.thumb,
          {
            width: config.thumbSize,
            height: config.thumbSize,
            borderRadius: config.thumbSize / 2,
            backgroundColor: thumbBgColor,
            transform: [{ translateX: thumbTranslate }],
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.2,
            shadowRadius: 4,
            elevation: 3,
          },
        ]}
      />
    </Pressable>
  );
});

Switch.displayName = 'Switch';

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
  },
  track: {
    overflow: 'hidden',
  },
  thumb: {
    position: 'absolute',
    top: 2,
  },
});