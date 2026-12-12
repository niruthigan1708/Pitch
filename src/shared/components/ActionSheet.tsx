import React from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { cardSurface } from '../../theme/surfaces';
import { useTheme } from '../../theme/ThemeProvider';
import { AppIcon, type FeatherIconName } from './AppIcon';
import { AppText } from './AppText';

export interface SheetAction {
  label: string;
  icon: FeatherIconName;
  onPress: () => void;
  destructive?: boolean;
  disabled?: boolean;
}

interface ActionSheetProps {
  visible: boolean;
  title: string;
  actions: readonly SheetAction[];
  onClose: () => void;
}

/**
 * Bottom sheet of options (used by the ⋮ menu on My XI rows). Android's
 * Alert allows only three buttons, so this is a small themed sheet instead.
 */
export function ActionSheet({
  visible,
  title,
  actions,
  onClose,
}: ActionSheetProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable
        accessibilityLabel="Close options"
        onPress={onClose}
        style={[styles.backdrop, { backgroundColor: theme.colors.backdrop }]}
      >
        <Pressable
          accessibilityViewIsModal
          onPress={() => undefined}
          style={[
            styles.sheet,
            cardSurface(theme, true),
            styles.squareBottom,
            {
              paddingTop: theme.spacing.lg,
              paddingBottom: insets.bottom + theme.spacing.md,
              paddingHorizontal: theme.spacing.md,
            },
          ]}
        >
          <AppText
            variant="subtitle"
            accessibilityRole="header"
            numberOfLines={1}
            style={{
              paddingHorizontal: theme.spacing.md,
              paddingBottom: theme.spacing.sm,
            }}
          >
            {title}
          </AppText>
          {actions.map(action => {
            const color = action.destructive
              ? theme.colors.danger
              : theme.colors.textPrimary;
            return (
              <Pressable
                key={action.label}
                accessibilityRole="button"
                accessibilityLabel={action.label}
                accessibilityState={{ disabled: !!action.disabled }}
                disabled={action.disabled}
                onPress={() => {
                  onClose();
                  action.onPress();
                }}
                style={({ pressed }) => [
                  styles.row,
                  {
                    minHeight: theme.minTouchTarget,
                    gap: theme.spacing.md,
                    paddingHorizontal: theme.spacing.md,
                    borderRadius: theme.radius.md,
                    backgroundColor: pressed
                      ? theme.colors.surfaceMuted
                      : 'transparent',
                    opacity: action.disabled ? 0.4 : 1,
                  },
                ]}
              >
                <AppIcon
                  name={action.icon}
                  size={theme.iconSize.md}
                  color={color}
                />
                <AppText color={color}>{action.label}</AppText>
              </Pressable>
            );
          })}
          <View style={{ height: theme.spacing.xs }} />
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end' },
  sheet: { width: '100%', maxWidth: 560, alignSelf: 'center' },
  row: { flexDirection: 'row', alignItems: 'center' },
  squareBottom: { borderBottomLeftRadius: 0, borderBottomRightRadius: 0 },
});
