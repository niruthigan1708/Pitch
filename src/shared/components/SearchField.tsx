import React from 'react';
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
  return (
    <View
      style={[
        styles.box,
        cardSurface(theme),
        {
          borderRadius: theme.radius.md,
          paddingLeft: theme.spacing.md,
          gap: theme.spacing.sm,
          minHeight: theme.minTouchTarget,
        },
      ]}
    >
      <AppIcon
        name="search"
        size={theme.iconSize.sm}
        color={theme.colors.textMuted}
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
          <AppIcon
            name="x"
            size={theme.iconSize.sm}
            color={theme.colors.textSecondary}
          />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flexDirection: 'row', alignItems: 'center' },
  input: { flex: 1, paddingVertical: 0 },
  clear: { alignItems: 'center', justifyContent: 'center' },
});
