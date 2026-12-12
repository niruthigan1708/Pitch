import React from 'react';
import { StatusBar } from 'react-native';
import { RootNavigator } from '../navigation/RootNavigator';
import { AppProviders } from './providers/AppProviders';

/** Every screen starts with the brand-green header or hero, so icons are light. */
function ThemedStatusBar() {
  return <StatusBar barStyle="light-content" />;
}

export default function App() {
  return (
    <AppProviders>
      <ThemedStatusBar />
      <RootNavigator />
    </AppProviders>
  );
}
