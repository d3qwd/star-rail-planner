import { Pressable, Text, TextStyle, ViewStyle } from 'react-native';
import { useUIStore } from '@/stores/uiStore';
import React from 'react';

export interface ButtonProps {
  children: React.ReactNode;
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'destructive' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  className?: string;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

const VARIANT_STYLES = {
  primary: 'bg-primary text-inverse shadow-glow',
  secondary: 'bg-secondary text-inverse shadow-glow-gold',
  ghost: 'bg-transparent text-primary',
  destructive: 'bg-error text-inverse',
  outline: 'border-2 border-primary text-primary bg-transparent',
} as const;

const SIZE_STYLES = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-5 py-2.5 text-base',
  lg: 'px-7 py-3.5 text-lg',
} as const;

export const Button = React.forwardRef<
  Pressable,
  ButtonProps
>(({
  children,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  fullWidth = false,
  leftIcon,
  rightIcon,
  className = '',
  style,
  textStyle,
}, ref) => {
  const { themeColors, reduceMotion } = useUIStore();
  const isDisabled = disabled || loading;

  const baseStyles = `
    flex-row items-center justify-center rounded-lg
    transition-colors duration-200
    active:opacity-70 active:scale-[0.98]
    disabled:opacity-50 disabled:active:scale-100
    ${reduceMotion ? 'transition-none' : ''}
  `;

  const variantStyle = VARIANT_STYLES[variant];
  const sizeStyle = SIZE_STYLES[size];
  const widthStyle = fullWidth ? 'w-full' : '';

  return (
    <Pressable
      ref={ref}
      onPress={onPress}
      disabled={isDisabled}
      accessibilityState={{ disabled: isDisabled }}
      style={[
        {
          backgroundColor: variant === 'primary' ? themeColors.primary :
                          variant === 'secondary' ? themeColors.secondary :
                          variant === 'destructive' ? themeColors.destruction :
                          'transparent',
          borderWidth: variant === 'outline' ? 2 : 0,
          borderColor: themeColors.primary,
        },
        {
          paddingHorizontal: size === 'sm' ? 12 : size === 'md' ? 20 : 28,
          paddingVertical: size === 'sm' ? 8 : size === 'md' ? 12 : 16,
          borderRadius: 12,
          width: fullWidth ? '100%' : 'auto',
        },
        style,
      ]}
      className={`${baseStyles} ${variantStyle} ${sizeStyle} ${widthStyle} ${className}`}
    >
      {loading ? (
        <LoadingSpinner size={size === 'sm' ? 16 : size === 'md' ? 20 : 24} color="current" />
      ) : (
        <>
          {leftIcon && <span className="mr-2">{leftIcon}</span>}
          <Text
            style={[
              {
                color: variant === 'ghost' || variant === 'outline' ? themeColors.primary :
                       variant === 'primary' || variant === 'secondary' || variant === 'destructive' ? themeColors.background :
                       themeColors.textPrimary,
                fontWeight: '600',
                fontFamily: 'ui',
              },
              textStyle,
            ]}
          >
            {children}
          </Text>
          {rightIcon && <span className="ml-2">{rightIcon}</span>}
        </>
      )}
    </Pressable>
  );
});

Button.displayName = 'Button';

import { LoadingSpinner } from './LoadingSpinner';