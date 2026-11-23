import { TextInput, TextInputProps, View, Text, ViewStyle, TextStyle } from 'react-native';
import { useUIStore } from '@/stores/uiStore';
import React, { forwardRef, useId } from 'react';

export interface InputProps extends Omit<TextInputProps, 'onChangeText' | 'value' | 'defaultValue'> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  className?: string;
  containerStyle?: ViewStyle;
  inputStyle?: TextStyle;
  labelStyle?: TextStyle;
}

export const Input = forwardRef<TextInput, InputProps>(({
  label,
  error,
  helperText,
  leftIcon,
  rightIcon,
  className = '',
  containerStyle,
  inputStyle,
  labelStyle,
  style,
  ...props
}, ref) => {
  const { themeColors, getPathColor } = useUIStore();
  const inputId = useId();
  const errorId = `${inputId}-error`;
  const helperId = `${inputId}-helper`;
  const hasError = !!error;

  const focusColor = hasError ? themeColors.error : themeColors.primary;

  return (
    <View style={containerStyle} className={`w-full ${className}`}>
      {label && (
        <Text
          id={`${inputId}-label`}
          style={[
            {
              color: themeColors.textPrimary,
              fontSize: 14,
              fontWeight: '500',
              marginBottom: 6,
              fontFamily: 'ui',
            },
            labelStyle,
          ]}
        >
          {label}
        </Text>
      )}
      <View
        style={[
          {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: themeColors.elevated,
            borderWidth: 1,
            borderColor: hasError ? themeColors.error : themeColors.border,
            borderRadius: 10,
            paddingHorizontal: 12,
            transition: 'border-color 0.2s, box-shadow 0.2s',
          },
          style,
        ]}
        className="focus-within:ring-2 focus-within:ring-primary/30"
      >
        {leftIcon && (
          <View className="mr-3 text-textMuted">{leftIcon}</View>
        )}
        <TextInput
          ref={ref}
          id={inputId}
          style={[
            {
              flex: 1,
              color: themeColors.textPrimary,
              fontSize: 16,
              fontFamily: 'ui',
              paddingVertical: 12,
            },
            inputStyle,
          ]}
          aria-describedby={hasError ? errorId : helperText ? helperId : undefined}
          aria-invalid={hasError}
          {...props}
        />
        {rightIcon && (
          <View className="ml-3 text-textMuted">{rightIcon}</View>
        )}
      </View>
      {hasError && (
        <Text
          id={errorId}
          style={{
            color: themeColors.error,
            fontSize: 12,
            marginTop: 4,
            fontFamily: 'ui',
          }}
          role="alert"
        >
          {error}
        </Text>
      )}
      {!hasError && helperText && (
        <Text
          id={helperId}
          style={{
            color: themeColors.textMuted,
            fontSize: 12,
            marginTop: 4,
            fontFamily: 'ui',
          }}
        >
          {helperText}
        </Text>
      )}
    </View>
  );
});

Input.displayName = 'Input';

export interface TextAreaProps extends Omit<TextInputProps, 'onChangeText' | 'value' | 'defaultValue' | 'multiline'> {
  label?: string;
  error?: string;
  helperText?: string;
  rows?: number;
  className?: string;
  containerStyle?: ViewStyle;
  inputStyle?: TextStyle;
}

export const TextArea = forwardRef<TextInput, TextAreaProps>(({
  label,
  error,
  helperText,
  rows = 4,
  className = '',
  containerStyle,
  inputStyle,
  ...props
}, ref) => {
  const { themeColors } = useUIStore();
  const inputId = useId();
  const errorId = `${inputId}-error`;
  const helperId = `${inputId}-helper`;
  const hasError = !!error;

  return (
    <View style={containerStyle} className={`w-full ${className}`}>
      {label && (
        <Text
          style={{
            color: themeColors.textPrimary,
            fontSize: 14,
            fontWeight: '500',
            marginBottom: 6,
            fontFamily: 'ui',
          }}
        >
          {label}
        </Text>
      )}
      <TextInput
        ref={ref}
        id={inputId}
        multiline
        numberOfLines={rows}
        style={[
          {
            backgroundColor: themeColors.elevated,
            borderWidth: 1,
            borderColor: hasError ? themeColors.error : themeColors.border,
            borderRadius: 10,
            padding: 12,
            color: themeColors.textPrimary,
            fontSize: 16,
            fontFamily: 'ui',
            textAlignVertical: 'top',
            minHeight: rows * 24,
          },
          inputStyle,
        ]}
        aria-describedby={hasError ? errorId : helperText ? helperId : undefined}
        aria-invalid={hasError}
        {...props}
      />
      {hasError && (
        <Text
          id={errorId}
          style={{
            color: themeColors.error,
            fontSize: 12,
            marginTop: 4,
            fontFamily: 'ui',
          }}
          role="alert"
        >
          {error}
        </Text>
      )}
      {!hasError && helperText && (
        <Text
          id={helperId}
          style={{
            color: themeColors.textMuted,
            fontSize: 12,
            marginTop: 4,
            fontFamily: 'ui',
          }}
        >
          {helperText}
        </Text>
      )}
    </View>
  );
});

TextArea.displayName = 'TextArea';