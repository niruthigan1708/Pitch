import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeProvider';

interface FormScreenProps {
  children: React.ReactNode;
  edges?: readonly Edge[];
  /** "center" suits short forms (login); "top" suits screens under a header. */
  align?: 'center' | 'top';
}

/** Scrollable, keyboard-aware screen for forms; content is width-capped on tablets. */
export function FormScreen({
  children,
  edges = ['top', 'bottom', 'left', 'right'],
  align = 'center',
}: FormScreenProps) {
  const theme = useTheme();
  return (
    <SafeAreaView
      edges={edges}
      style={[styles.root, { backgroundColor: theme.colors.background }]}
    >
      <KeyboardAvoidingView
        style={styles.root}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            styles.content,
            align === 'top' ? styles.top : null,
            { padding: theme.spacing.xl, gap: theme.spacing.lg },
          ]}
        >
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
  },
  top: { justifyContent: 'flex-start' },
});
