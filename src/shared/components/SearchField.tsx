import React, { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { cardSurface } from '../../theme/surfaces';
import { useTheme } from '../../theme/ThemeProvider';
import { AppIcon } from './AppIcon';

interface SearchFieldProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  /** Read by screen readers, e.g. "Search players". */
  accessibilityLabel: string;
}

/** Search box with a Feather search icon and a clear button. */
export function SearchField({
  value,
  onChangeText,
  placeholder,
  accessibilityLabel,
}: SearchFieldProps) {
  const theme = useTheme();
  const [focused, setFocused] = useState(false);

  return (
    <View
      style={[
        styles.box,
        cardSurface(theme),
        focused ? styles.boxFocused : null,
        value.length > 0 ? styles.boxWithClear : null,
        {
          borderRadius: theme.radius.pill,
          borderColor: focused ? theme.colors.primary : theme.colors.border,
          paddingLeft: theme.spacing.lg,
          paddingRight: value.length > 0 ? undefined : theme.spacing.lg,
          gap: theme.spacing.sm,
          minHeight: theme.minTouchTarget,
        },
      ]}
    >
      <AppIcon
        name="search"
        size={theme.iconSize.sm}
        color={focused ? theme.colors.primary : theme.colors.textMuted}
      />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.colors.textMuted}
        accessibilityLabel={accessibilityLabel}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        clearButtonMode="never"
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[
          styles.input,
          theme.typography.body,
          {
            color: theme.colors.textPrimary,
            minHeight: theme.minTouchTarget,
          },
        ]}
      />
      {value.length > 0 ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          onPress={() => onChangeText('')}
          style={({ pressed }) => [
            styles.clear,
            {
              minWidth: theme.minTouchTarget,
              minHeight: theme.minTouchTarget,
              opacity: pressed ? 0.6 : 1,
            },
          ]}
        >
          <View
            style={[
              styles.clearBadge,
              {
                backgroundColor: theme.colors.surfaceMuted,
                borderRadius: theme.radius.pill,
              },
            ]}
          >
            <AppIcon name="x" size={14} color={theme.colors.textSecondary} />
          </View>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flexDirection: 'row', alignItems: 'center' },
  boxFocused: { borderWidth: 1.5 },
  boxWithClear: { paddingRight: 0 },
  input: { flex: 1, paddingVertical: 0 },
  clear: { alignItems: 'center', justifyContent: 'center' },
  clearBadge: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
