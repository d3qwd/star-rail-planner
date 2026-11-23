import { Modal as RNModal, View, Text, Pressable, ViewStyle, TextStyle, StyleSheet, Animated, Easing } from 'react-native';
import { useUIStore } from '@/stores/uiStore';
import React, { useEffect, useRef } from 'react';
import { BlurView } from 'expo-blur';

export interface ModalProps {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
  title?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  closeOnOverlayPress?: boolean;
  showCloseButton?: boolean;
  className?: string;
  style?: ViewStyle;
}

const SIZE_STYLES = {
  sm: 'max-w-[300px]',
  md: 'max-w-[400px]',
  lg: 'max-w-[500px]',
  xl: 'max-w-[600px]',
  full: 'max-w-full mx-4',
} as const;

export const Modal = ({
  visible,
  onClose,
  children,
  title,
  size = 'md',
  closeOnOverlayPress = true,
  showCloseButton = true,
  className = '',
  style,
}: ModalProps) => {
  const { themeColors, reduceMotion } = useUIStore();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: reduceMotion ? 0 : 200,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: reduceMotion ? 0 : 300,
          easing: Easing.out(Easing.back(1.2)),
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: reduceMotion ? 0 : 150,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 50,
          duration: reduceMotion ? 0 : 200,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start(() => {});
    }
  }, [visible, reduceMotion, fadeAnim, slideAnim]);

  const overlayStyle = StyleSheet.absoluteFillObject;
  const containerStyle: ViewStyle = {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  };

  const modalStyle: ViewStyle = [
    {
      width: '100%',
      backgroundColor: themeColors.card,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: themeColors.border,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 20 },
      shadowOpacity: 0.5,
      shadowRadius: 40,
      elevation: 20,
      overflow: 'hidden',
      transform: [{ translateY: slideAnim }],
      opacity: fadeAnim,
    },
    style,
  ];

  const sizeClass = SIZE_STYLES[size];

  if (!visible) return null;

  return (
    <RNModal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <Pressable
        style={overlayStyle}
        onPress={closeOnOverlayPress ? onClose : undefined}
        accessibilityElementsHidden={!closeOnOverlayPress}
        importantForAccessibility={closeOnOverlayPress ? 'yes' : 'no-hide-descendants'}
      >
        <BlurView
          intensity={80}
          style={overlayStyle}
          blurType="dark"
        />
      </Pressable>

      <Animated.View style={containerStyle} pointerEvents="box-none">
        <Animated.View
          style={modalStyle}
          className={sizeClass}
          pointerEvents="box-only"
        >
          {(title || showCloseButton) && (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingHorizontal: 20,
                paddingVertical: 16,
                borderBottomWidth: 1,
                borderBottomColor: themeColors.border,
              }}
            >
              {title && (
                <Text
                  style={{
                    color: themeColors.textPrimary,
                    fontSize: 18,
                    fontWeight: '700',
                    fontFamily: 'title',
                  }}
                >
                  {title}
                </Text>
              )}
              {showCloseButton && (
                <Pressable
                  onPress={onClose}
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 18,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: themeColors.elevated,
                  }}
                  accessibilityLabel="關閉"
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Text style={{ color: themeColors.textSecondary, fontSize: 24, lineHeight: 24 }}>✕</Text>
                </Pressable>
              )}
            </View>
          )}
          <View style={{ padding: 20 }}>{children}</View>
        </Animated.View>
      </Animated.View>
    </RNModal>
  );
};

Modal.displayName = 'Modal';

export interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
  title?: string;
  snapPoints?: number[];
  className?: string;
  style?: ViewStyle;
}

export const BottomSheet = ({
  visible,
  onClose,
  children,
  title,
  snapPoints = ['50%', '90%'],
  className = '',
  style,
}: BottomSheetProps) => {
  const { themeColors, reduceMotion } = useUIStore();
  const translateY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.timing(translateY, {
        toValue: 0,
        duration: reduceMotion ? 0 : 300,
        easing: Easing.out(Easing.back(1.2)),
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(translateY, {
        toValue: 500,
        duration: reduceMotion ? 0 : 200,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }).start();
    }
  }, [visible, reduceMotion, translateY]);

  if (!visible) return null;

  return (
    <RNModal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <Pressable
        style={StyleSheet.absoluteFillObject}
        onPress={onClose}
      >
        <BlurView
          intensity={60}
          style={StyleSheet.absoluteFillObject}
          blurType="dark"
        />
      </Pressable>

      <Animated.View
        style={[
          {
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            backgroundColor: themeColors.card,
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            borderWidth: 1,
            borderColor: themeColors.border,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: -10 },
            shadowOpacity: 0.3,
            shadowRadius: 20,
            elevation: 20,
            transform: [{ translateY }],
          },
          style,
        ]}
        className={className}
      >
        <View style={{ height: 6, width: 48, borderRadius: 3, backgroundColor: themeColors.border, alignSelf: 'center', marginTop: 8, marginBottom: 16 }} />
        {title && (
          <Text
            style={{
              color: themeColors.textPrimary,
              fontSize: 18,
              fontWeight: '700',
              fontFamily: 'title',
              paddingHorizontal: 20,
              marginBottom: 16,
            }}
          >
            {title}
          </Text>
        )}
        <View style={{ paddingHorizontal: 20, paddingBottom: 30 }}>{children}</View>
      </Animated.View>
    </RNModal>
  );
};

BottomSheet.displayName = 'BottomSheet';