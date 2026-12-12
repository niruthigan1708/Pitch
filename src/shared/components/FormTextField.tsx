import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import { AppIcon } from './AppIcon';
import { AppText } from './AppText';

interface FormTextFieldProps
  extends Omit<TextInputProps, 'style' | 'secureTextEntry'> {
  label: string;
  error?: string;
  /** Renders a password field with a show/hide toggle. */
  secure?: boolean;
  /** Lets a form move focus here (e.g. from the previous field's "Next" key). */
  inputRef?: React.Ref<React.ComponentRef<typeof TextInput>>;
}

export function FormTextField({
  label,
  error,
  secure = false,
  inputRef,
  ...inputProps
}: FormTextFieldProps) {
  const theme = useTheme();
  const [hidden, setHidden] = useState(secure);
  const [focused, setFocused] = useState(false);

  const borderColor = error
    ? theme.colors.danger
    : focused
    ? theme.colors.primary
    : theme.colors.border;

  return (
    <View style={{ gap: theme.spacing.xs }}>
      <AppText variant="subtitle" style={theme.typography.caption}>
        {label}
      </AppText>
      <View
        style={[
          styles.inputRow,
          {
            minHeight: theme.minTouchTarget,
            borderColor,
            borderRadius: theme.radius.md,
            backgroundColor: theme.colors.surface,
          },
        ]}
      >
        <TextInput
          {...inputProps}
          ref={inputRef}
          accessibilityLabel={label}
          accessibilityHint={error}
          secureTextEntry={secure && hidden}
          placeholderTextColor={theme.colors.textMuted}
          onFocus={event => {
            setFocused(true);
            inputProps.onFocus?.(event);
          }}
          onBlur={event => {
            setFocused(false);
            inputProps.onBlur?.(event);
          }}
          style={[
            styles.input,
            theme.typography.body,
            {
              color: theme.colors.textPrimary,
              paddingHorizontal: theme.spacing.md,
              minHeight: theme.minTouchTarget,
            },
          ]}
        />
        {secure ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
            onPress={() => setHidden(value => !value)}
            style={[
              styles.toggle,
              { width: theme.minTouchTarget, height: theme.minTouchTarget },
            ]}
          >
            <AppIcon
              name={hidden ? 'eye' : 'eye-off'}
              color={theme.colors.textSecondary}
            />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <View style={[styles.errorRow, { gap: theme.spacing.xs }]}>
          <AppIcon
            name="alert-circle"
            size={theme.iconSize.sm}
            color={theme.colors.danger}
          />
          <AppText variant="caption" color={theme.colors.danger}>
            {error}
          </AppText>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
  },
  input: { flex: 1 },
  toggle: { alignItems: 'center', justifyContent: 'center' },
  errorRow: { flexDirection: 'row', alignItems: 'center' },
});
