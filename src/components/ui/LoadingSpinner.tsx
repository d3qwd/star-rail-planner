import { View, Animated, Easing, StyleSheet, Text } from 'react-native';
import { useUIStore } from '@/stores/uiStore';
import React, { useEffect, useRef } from 'react';

export interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  color?: string;
  variant?: 'spinner' | 'dots' | 'pulse' | 'warp';
  label?: string;
  className?: string;
  style?: ViewStyle;
}

const SIZE_CONFIG = {
  sm: { size: 20, stroke: 2, dotSize: 6 },
  md: { size: 32, stroke: 3, dotSize: 8 },
  lg: { size: 48, stroke: 4, dotSize: 12 },
  xl: { size: 64, stroke: 5, dotSize: 16 },
} as const;

export const LoadingSpinner = ({
  size = 'md',
  color,
  variant = 'spinner',
  label,
  className = '',
  style,
}: LoadingSpinnerProps) => {
  const { themeColors, reduceMotion } = useUIStore();
  const config = SIZE_CONFIG[size];
  const spinnerColor = color || themeColors.primary;

  if (variant === 'dots') return <DotsSpinner size={size} color={spinnerColor} label={label} className={className} style={style} />;
  if (variant === 'pulse') return <PulseSpinner size={size} color={spinnerColor} label={label} className={className} style={style} />;
  if (variant === 'warp') return <WarpSpinner size={size} color={spinnerColor} label={label} className={className} style={style} />;

  const rotation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!reduceMotion) {
      rotation.setValue(0);
      Animated.loop(
        Animated.timing(rotation, {
          toValue: 1,
          duration: 1000,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      ).start();
    }
  }, [rotation, reduceMotion]);

  const rotate = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={[styles.container, style, className]}>
      <Animated.View
        style={[
          styles.spinner,
          {
            width: config.size,
            height: config.size,
            borderWidth: config.stroke,
            borderColor: themeColors.border,
            borderTopColor: spinnerColor,
          },
          { transform: [{ rotate }] },
        ]}
      />
      {label && <Text style={[styles.label, { color: themeColors.textSecondary }]}>{label}</Text>}
    </View>
  );
};

LoadingSpinner.displayName = 'LoadingSpinner';

const DotsSpinner = ({ size = 'md', color, label, className = '', style }: LoadingSpinnerProps) => {
  const { themeColors, reduceMotion } = useUIStore();
  const config = SIZE_CONFIG[size];
  const dotColor = color || themeColors.primary;
  const animatedValues = [
    useRef(new Animated.Value(0)).current,
    useRef(new Animated.Value(0)).current,
    useRef(new Animated.Value(0)).current,
  ];

  useEffect(() => {
    if (reduceMotion) return;
    animatedValues.forEach((anim, i) => {
      anim.setValue(0);
      Animated.loop(
        Animated.sequence([
          Animated.timing(anim, {
            toValue: 1,
            duration: 600,
            easing: Easing.inOut(Easing.cubic),
            delay: i * 150,
            useNativeDriver: true,
          }),
          Animated.timing(anim, {
            toValue: 0,
            duration: 600,
            easing: Easing.inOut(Easing.cubic),
            delay: i * 150,
            useNativeDriver: true,
          }),
        ])
      ).start();
    });
  }, [animatedValues, reduceMotion]);

  return (
    <View style={[styles.dotsContainer, style, className]}>
      {animatedValues.map((anim, i) => (
        <Animated.View
          key={i}
          style={[
            styles.dot,
            {
              width: config.dotSize,
              height: config.dotSize,
              borderRadius: config.dotSize / 2,
              backgroundColor: dotColor,
              transform: [{
                scale: anim.interpolate({
                  inputRange: [0, 0.5, 1],
                  outputRange: [0.5, 1, 0.5],
                }),
              }],
            },
          ]}
        />
      ))}
      {label && <Text style={[styles.label, { color: themeColors.textSecondary, marginTop: 8 }]}>{label}</Text>}
    </View>
  );
};

DotsSpinner.displayName = 'DotsSpinner';

const PulseSpinner = ({ size = 'md', color, label, className = '', style }: LoadingSpinnerProps) => {
  const { themeColors, reduceMotion } = useUIStore();
  const config = SIZE_CONFIG[size];
  const pulseColor = color || themeColors.primary;
  const scale = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (reduceMotion) return;
    Animated.loop(
      Animated.parallel([
        Animated.timing(scale, {
          toValue: 1,
          duration: 1000,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 1000,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [scale, opacity, reduceMotion]);

  return (
    <View style={[styles.pulseContainer, style, className]}>
      <Animated.View
        style={[
          styles.pulseRing,
          {
            width: config.size,
            height: config.size,
            borderRadius: config.size / 2,
            borderWidth: 2,
            borderColor: pulseColor,
            transform: [{ scale }],
            opacity,
          },
        ]}
      />
      <Animated.View
        style={[
          styles.pulseRing,
          {
            width: config.size,
            height: config.size,
            borderRadius: config.size / 2,
            borderWidth: 2,
            borderColor: pulseColor,
            transform: [{ scale: scale.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1.5] }) }],
            opacity: opacity.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
          },
        ]}
      />
      <View style={{ width: config.size * 0.6, height: config.size * 0.6, borderRadius: config.size * 0.3, backgroundColor: pulseColor }} />
      {label && <Text style={[styles.label, { color: themeColors.textSecondary, marginTop: 8 }]}>{label}</Text>}
    </View>
  );
};

PulseSpinner.displayName = 'PulseSpinner';

const WarpSpinner = ({ size = 'md', color, label, className = '', style }: LoadingSpinnerProps) => {
  const { themeColors, reduceMotion } = useUIStore();
  const config = SIZE_CONFIG[size];
  const warpColor = color || themeColors.primary;
  const rotation = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (reduceMotion) return;
    Animated.loop(
      Animated.timing(rotation, {
        toValue: 1,
        duration: 2000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(scale, { toValue: 0.5, duration: 1000, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }),
        Animated.timing(scale, { toValue: 1, duration: 1000, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }),
      ])
    ).start();
  }, [rotation, scale, reduceMotion]);

  const rotate = rotation.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  return (
    <View style={[styles.warpContainer, style, className]}>
      {[0, 1, 2].map((i) => (
        <Animated.View
          key={i}
          style={[
            styles.warpRing,
            {
              width: config.size * (0.6 + i * 0.2),
              height: config.size * (0.6 + i * 0.2),
              borderRadius: config.size * (0.3 + i * 0.1),
              borderWidth: 2,
              borderColor: `${warpColor}${Math.floor(255 * (1 - i * 0.3)).toString(16).padStart(2, '0')}`,
              transform: [
                { rotate: rotate.interpolate({ inputRange: [0, 1], outputRange: [0, 360 * (i % 2 === 0 ? 1 : -1)] }) },
                { scale },
              ],
            },
          ]}
        />
      ))}
      {label && <Text style={[styles.label, { color: themeColors.textSecondary, marginTop: 8 }]}>{label}</Text>}
    </View>
  );
};

WarpSpinner.displayName = 'WarpSpinner';

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  spinner: {
    borderRadius: 9999,
  },
  dotsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    marginHorizontal: 3,
  },
  pulseContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  pulseRing: {
    position: 'absolute',
  },
  warpContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  warpRing: {
    position: 'absolute',
  },
  label: {
    marginTop: 12,
    fontSize: 14,
    fontFamily: 'ui',
    textAlign: 'center',
  },
});