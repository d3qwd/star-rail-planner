import { View, PanResponder, Animated, StyleSheet, Text } from 'react-native';
import { useUIStore } from '@/stores/uiStore';
import React, { forwardRef, useEffect, useImperativeHandle } from 'react';

export interface SliderProps {
  value: number;
  onValueChange: (value: number) => void;
  onSlidingComplete?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  trackColor?: { min: string; max: string };
  thumbColor?: string;
  showValue?: boolean;
  valuePrefix?: string;
  valueSuffix?: string;
  className?: string;
  style?: ViewStyle;
}

export interface SliderRef {
  focus: () => void;
  blur: () => void;
}

export const Slider = forwardRef<SliderRef, SliderProps>(({
  value,
  onValueChange,
  onSlidingComplete,
  min = 0,
  max = 100,
  step = 1,
  disabled = false,
  trackColor,
  thumbColor,
  showValue = false,
  valuePrefix = '',
  valueSuffix = '',
  className = '',
  style,
}, ref) => {
  const { themeColors, reduceMotion } = useUIStore();
  const animatedValue = React.useRef(new Animated.Value(value)).current;
  const panResponder = React.useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => !disabled,
      onPanResponderGrant: () => {
        animatedValue.setOffset(animatedValue._value);
        animatedValue.setValue(0);
      },
      onPanResponderMove: (_, gesture) => {
        const width = 280; // Will be calculated from layout
        const ratio = Math.max(0, Math.min(1, gesture.moveX / width));
        const newValue = min + ratio * (max - min);
        const steppedValue = Math.round(newValue / step) * step;
        const clampedValue = Math.max(min, Math.min(max, steppedValue));
        animatedValue.setValue(clampedValue - animatedValue._offset);
        onValueChange(clampedValue);
      },
      onPanResponderRelease: (_, gesture) => {
        animatedValue.flattenOffset();
        const width = 280;
        const ratio = Math.max(0, Math.min(1, gesture.moveX / width));
        const newValue = min + ratio * (max - min);
        const steppedValue = Math.round(newValue / step) * step;
        const clampedValue = Math.max(min, Math.min(max, steppedValue));
        onSlidingComplete?.(clampedValue);
      },
    })
  ).current;

  useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: value,
      duration: reduceMotion ? 0 : 100,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [value, animatedValue, reduceMotion]);

  const trackColors = trackColor || {
    min: themeColors.border,
    max: themeColors.primary,
  };

  const thumbBgColor = thumbColor || themeColors.background;

  const trackProgress = (animatedValue._value - min) / (max - min);

  const progressWidth = animatedValue.interpolate({
    inputRange: [min, max],
    outputRange: ['0%', '100%'],
  });

  useImperativeHandle(ref, () => ({
    focus: () => {},
    blur: () => {},
  }), []);

  return (
    <View style={[styles.container, style, className]}>
      {showValue && (
        <View style={styles.valueContainer}>
          <Text style={[styles.valueText, { color: themeColors.textPrimary }]}>
            {valuePrefix}{value}{valueSuffix}
          </Text>
        </View>
      )}
      <View
        {...panResponder.panHandlers}
        style={[
          styles.trackContainer,
          { height: 6, borderRadius: 3 },
        ]}
        accessibilityRole="adjustable"
        accessibilityValue={{ min, max, now: value }}
        accessibilityLabel={`Slider, value ${value}`}
      >
        <View style={[styles.track, { backgroundColor: trackColors.min }]} />
        <Animated.View
          style={[
            styles.track,
            { backgroundColor: trackColors.max, width: progressWidth },
          ]}
        />
        <Animated.View
          style={[
            styles.thumb,
            {
              width: 20,
              height: 20,
              borderRadius: 10,
              backgroundColor: thumbBgColor,
              left: progressWidth,
              marginLeft: -10,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.3,
              shadowRadius: 4,
              elevation: 4,
            },
          ]}
        />
      </View>
    </View>
  );
});

Slider.displayName = 'Slider';

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  valueContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  valueText: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'ui',
  },
  trackContainer: {
    position: 'relative',
    overflow: 'visible',
  },
  track: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    borderRadius: 3,
  },
  thumb: {
    position: 'absolute',
    top: -7,
  },
});