import { View, Animated, Easing, StyleSheet, Text } from 'react-native';
import { useUIStore } from '@/stores/uiStore';
import React, { useEffect } from 'react';

export interface ProgressProps {
  value: number;
  max?: number;
  variant?: 'bar' | 'circle' | 'ring';
  size?: 'sm' | 'md' | 'lg';
  color?: string;
  trackColor?: string;
  showLabel?: boolean;
  label?: string;
  animated?: boolean;
  className?: string;
  style?: ViewStyle;
}

export interface CircularProgressProps {
  value: number;
  max?: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  trackColor?: string;
  showLabel?: boolean;
  children?: React.ReactNode;
  className?: string;
  style?: ViewStyle;
}

export const Progress = ({
  value,
  max = 100,
  variant = 'bar',
  size = 'md',
  color,
  trackColor,
  showLabel = false,
  label,
  animated = true,
  className = '',
  style,
}: ProgressProps) => {
  const { themeColors, reduceMotion } = useUIStore();
  const progress = Math.max(0, Math.min(1, value / max));
  const animatedValue = React.useRef(new Animated.Value(0)).current;
  const progressColor = color || themeColors.primary;
  const progressTrackColor = trackColor || themeColors.border;

  useEffect(() => {
    if (animated) {
      Animated.timing(animatedValue, {
        toValue: progress,
        duration: reduceMotion ? 0 : 500,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }).start();
    } else {
      animatedValue.setValue(progress);
    }
  }, [progress, animated, animatedValue, reduceMotion]);

  if (variant === 'circle' || variant === 'ring') {
    return (
      <CircularProgress
        value={value}
        max={max}
        size={size === 'sm' ? 48 : size === 'md' ? 64 : 88}
        strokeWidth={size === 'sm' ? 4 : size === 'md' ? 6 : 8}
        color={progressColor}
        trackColor={progressTrackColor}
        showLabel={showLabel}
        className={className}
        style={style}
      >
        {label && <Text style={styles.circleLabel}>{label}</Text>}
      </CircularProgress>
    );
  }

  const height = size === 'sm' ? 4 : size === 'md' ? 8 : 12;
  const width = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={[styles.barContainer, style, className]}>
      {showLabel && (
        <View style={styles.labelRow}>
          <Text style={[styles.labelText, { color: themeColors.textSecondary }]}>
            {label || `${Math.round(progress * 100)}%`}
          </Text>
        </View>
      )}
      <View style={[styles.barTrack, { height, backgroundColor: progressTrackColor }]}>
        <Animated.View
          style={[
            styles.barFill,
            { height, backgroundColor: progressColor, width },
            { borderRadius: height / 2 },
          ]}
        />
      </View>
    </View>
  );
};

Progress.displayName = 'Progress';

export const CircularProgress = ({
  value,
  max = 100,
  size = 64,
  strokeWidth = 6,
  color,
  trackColor,
  showLabel = true,
  children,
  className = '',
  style,
}: CircularProgressProps) => {
  const { themeColors, reduceMotion } = useUIStore();
  const progress = Math.max(0, Math.min(1, value / max));
  const animatedValue = React.useRef(new Animated.Value(0)).current;
  const progressColor = color || themeColors.primary;
  const progressTrackColor = trackColor || themeColors.border;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  useEffect(() => {
    if (!reduceMotion) {
      Animated.timing(animatedValue, {
        toValue: progress,
        duration: 500,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }).start();
    } else {
      animatedValue.setValue(progress);
    }
  }, [progress, animatedValue, reduceMotion]);

  const animatedStrokeDashoffset = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [circumference, circumference * (1 - progress)],
  });

  return (
    <View style={[styles.circleContainer, { width: size, height: size }, style, className]}>
      <View style={StyleSheet.absoluteFill}>
        <Animated.View
          style={[
            styles.circleTrack,
            { width: size, height: size, borderWidth: strokeWidth, borderColor: progressTrackColor },
          ]}
        />
        <Animated.View
          style={[
            styles.circleProgress,
            { width: size, height: size, borderWidth: strokeWidth, borderColor: progressColor },
            { transform: [{ rotate: '-90deg' }] },
          ]}
        >
          <Animated.View
            style={[
              styles.circleStroke,
              {
                strokeDasharray: circumference,
                strokeDashoffset: animatedStrokeDashoffset,
              },
            ]}
          />
        </Animated.View>
      </View>
      {showLabel && (
        <View style={styles.circleCenter}>
          {children || (
            <Text style={[styles.circleValue, { color: themeColors.textPrimary, fontSize: size * 0.2 ]}>
              {Math.round(progress * 100)}%
            </Text>
          )}
        </View>
      )}
    </View>
  );
};

CircularProgress.displayName = 'CircularProgress';

const styles = StyleSheet.create({
  barContainer: {
    width: '100%',
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  labelText: {
    fontSize: 12,
    fontWeight: '500',
    fontFamily: 'ui',
  },
  barTrack: {
    borderRadius: 9999,
    overflow: 'hidden',
  },
  barFill: {
    borderRadius: 9999,
  },
  circleContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  circleTrack: {
    borderRadius: 9999,
  },
  circleProgress: {
    borderRadius: 9999,
  },
  circleStroke: {},
  circleCenter: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  circleValue: {
    fontWeight: '700',
    fontFamily: 'title',
  },
  circleLabel: {
    fontSize: 10,
    color: '#607090',
    fontFamily: 'ui',
  },
});