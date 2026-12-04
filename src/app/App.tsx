import React from 'react';
import { StatusBar } from 'react-native';
import { RootNavigator } from '../navigation/RootNavigator';
import { useTheme } from '../theme/ThemeProvider';
import { AppProviders } from './providers/AppProviders';

function ThemedStatusBar() {
  const theme = useTheme();
  return <StatusBar barStyle={theme.dark ? 'light-content' : 'dark-content'} />;
}

export default function App() {
  return (
    <AppProviders>
      <ThemedStatusBar />
      <RootNavigator />
    </AppProviders>
  );
}
