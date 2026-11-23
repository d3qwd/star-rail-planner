import { View, Text, Animated, Easing, StyleSheet, Pressable } from 'react-native';
import { useUIStore } from '@/stores/uiStore';
import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';

export type ToastType = 'default' | 'success' | 'warning' | 'error' | 'info';

export interface Toast {
  id: string;
  message: string;
  type?: ToastType;
  duration?: number;
  action?: { label: string; onPress: () => void };
}

interface ToastContextValue {
  show: (message: string, options?: Omit<Toast, 'id' | 'message'>) => string;
  hide: (id: string) => void;
  hideAll: () => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

export const ToastProvider = ({ children }: { children: React.ReactNode }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const show = useCallback((message: string, options: Omit<Toast, 'id' | 'message'> = {}) => {
    const id = Math.random().toString(36).substring(7);
    const toast: Toast = {
      id,
      message,
      type: options.type || 'default',
      duration: options.duration ?? 4000,
      action: options.action,
    };
    setToasts((prev) => [...prev, toast]);
    return id;
  }, []);

  const hide = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const hideAll = useCallback(() => {
    setToasts([]);
  }, []);

  return (
    <ToastContext.Provider value={{ show, hide, hideAll }}>
      {children}
      <ToastContainer toasts={toasts} onHide={hide} />
    </ToastContext.Provider>
  );
};

interface ToastContainerProps {
  toasts: Toast[];
  onHide: (id: string) => void;
}

const ToastContainer = ({ toasts, onHide }: ToastContainerProps) => {
  const { themeColors } = useUIStore();

  if (toasts.length === 0) return null;

  return (
    <View style={styles.container} pointerEvents="box-none">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onHide={onHide} />
      ))}
    </View>
  );
};

const ToastItem = ({ toast, onHide }: { toast: Toast; onHide: (id: string) => void }) => {
  const { themeColors, reduceMotion } = useUIStore();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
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

    if (toast.duration && toast.duration > 0) {
      const timer = setTimeout(() => onHide(toast.id), toast.duration);
      return () => clearTimeout(timer);
    }
  }, [toast.id, onHide, reduceMotion, fadeAnim, slideAnim]);

  const typeColors = {
    default: { bg: themeColors.card, border: themeColors.border, text: themeColors.textPrimary, icon: 'information-circle-outline' },
    success: { bg: themeColors.card, border: themeColors.hunt, text: themeColors.hunt, icon: 'checkmark-circle-outline' },
    warning: { bg: themeColors.card, border: themeColors.preservation, text: themeColors.preservation, icon: 'alert-circle-outline' },
    error: { bg: themeColors.card, border: themeColors.destruction, text: themeColors.destruction, icon: 'close-circle-outline' },
    info: { bg: themeColors.card, border: themeColors.primary, text: themeColors.primary, icon: 'information-circle-outline' },
  };

  const colors = typeColors[toast.type || 'default'];
  const Ionicons = require('@expo/vector-icons').Ionicons;

  return (
    <Animated.View
      style={[
        styles.toast,
        {
          backgroundColor: colors.bg,
          borderLeftColor: colors.border,
          transform: [{ translateX: slideAnim }],
          opacity: fadeAnim,
        },
      ]}
      pointerEvents="box-only"
    >
      <Ionicons name={colors.icon} size={20} color={colors.text} style={styles.icon} />
      <Text style={[styles.message, { color: colors.text }]} numberOfLines={3}>
        {toast.message}
      </Text>
      {toast.action && (
        <Pressable
          onPress={() => {
            toast.action.onPress();
            onHide(toast.id);
          }}
          style={styles.action}
        >
          <Text style={[styles.actionText, { color: colors.text }]}>{toast.action.label}</Text>
        </Pressable>
      )}
      <Pressable
        onPress={() => onHide(toast.id)}
        style={styles.close}
        accessibilityLabel="關閉"
      >
        <Ionicons name="close" size={18} color={themeColors.textMuted} />
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 60,
    left: 16,
    right: 16,
    zIndex: 9999,
    pointerEvents: 'box-none',
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 14,
    borderRadius: 12,
    borderLeftWidth: 4,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
    minWidth: 280,
    maxWidth: '100%',
  },
  icon: {
    marginRight: 10,
    marginTop: 2,
  },
  message: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'ui',
    lineHeight: 20,
  },
  action: {
    marginLeft: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  actionText: {
    fontSize: 13,
    fontWeight: '600',
    fontFamily: 'ui',
  },
  close: {
    marginLeft: 8,
    padding: 4,
  },
});