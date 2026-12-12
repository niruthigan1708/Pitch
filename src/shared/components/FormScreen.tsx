import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { cardSurface } from '../../theme/surfaces';
import { useTheme } from '../../theme/ThemeProvider';

interface FormScreenProps {
  children: React.ReactNode;
  edges?: readonly Edge[];
  /** "center" suits short forms (login); "top" suits screens under a header. */
  align?: 'center' | 'top';
  /**
   * Full-width band above the form (the Login hero). The form then sits in a
   * raised card that overlaps the band's bottom edge.
   */
  header?: React.ReactNode;
}

/** Scrollable, keyboard-aware screen for forms; content is width-capped on tablets. */
export function FormScreen({
  children,
  edges = ['top', 'bottom', 'left', 'right'],
  align = 'center',
  header,
}: FormScreenProps) {
  const theme = useTheme();
  if (header) {
    return (
      <SafeAreaView
        edges={['bottom', 'left', 'right']}
        style={[styles.root, { backgroundColor: theme.colors.background }]}
      >
        <KeyboardAvoidingView
          style={styles.root}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={[
              styles.withHeader,
              { paddingBottom: theme.spacing.xl },
            ]}
          >
            {header}
            <View
              style={[
                styles.card,
                cardSurface(theme, true),
                {
                  marginTop: -theme.spacing.xxl,
                  marginHorizontal: theme.spacing.lg,
                  padding: theme.spacing.xl,
                  gap: theme.spacing.lg,
                },
              ]}
            >
              {children}
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }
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
  withHeader: { flexGrow: 1 },
  card: { width: 'auto', maxWidth: 480, alignSelf: 'stretch' },
});
