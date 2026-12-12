import React from 'react';
import { Provider as ReduxProvider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { selectThemeMode } from '../../features/preferences/preferencesSlice';
import { darkTheme, lightTheme } from '../../theme/theme';
import { ThemeProvider } from '../../theme/ThemeProvider';
import { useAppSelector } from '../hooks';
import { store } from '../store';

interface AppProvidersProps {
  children: React.ReactNode;
}

/** Picks the light or dark tokens from the saved preference (restored on launch). */
function PreferredThemeProvider({ children }: AppProvidersProps) {
  const mode = useAppSelector(selectThemeMode);
  return (
    <ThemeProvider theme={mode === 'dark' ? darkTheme : lightTheme}>
      {children}
    </ThemeProvider>
  );
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <ReduxProvider store={store}>
      <SafeAreaProvider>
        <PreferredThemeProvider>{children}</PreferredThemeProvider>
      </SafeAreaProvider>
    </ReduxProvider>
  );
}
