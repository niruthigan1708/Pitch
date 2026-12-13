import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { DiaryEntryScreen } from '../features/diary/screens/DiaryEntryScreen';
import { DiaryListScreen } from '../features/diary/screens/DiaryListScreen';
import { DetailsScreen } from '../features/discover/screens/DetailsScreen';
import { HomeListScreen } from '../features/discover/screens/HomeListScreen';
import { KIND_META } from '../features/discover/kindMeta';
import { MatchDetailsScreen } from '../features/matches/screens/MatchDetailsScreen';
import { MatchesScreen } from '../features/matches/screens/MatchesScreen';
import {
  stackScreenOptions,
  useBrandedHeaderOptions,
} from './stackScreenOptions';
import type { HomeStackParamList } from './types';

const Stack = createNativeStackNavigator<HomeStackParamList>();

export function HomeStack() {
  const header = useBrandedHeaderOptions();
  return (
    <Stack.Navigator
      screenOptions={args => ({ ...header, ...stackScreenOptions(args) })}
    >
      <Stack.Screen
        name="HomeList"
        component={HomeListScreen}
        // The Home hero band replaces the header on this screen.
        options={{ title: 'Discover', headerShown: false }}
      />
      <Stack.Screen
        name="Details"
        component={DetailsScreen}
        options={({ route }) => ({ title: KIND_META[route.params.kind].title })}
      />
      <Stack.Screen
        name="Matches"
        component={MatchesScreen}
        options={{ title: 'Matches' }}
      />
      <Stack.Screen
        name="MatchDetails"
        component={MatchDetailsScreen}
        options={{ title: 'Match' }}
      />
      <Stack.Screen
        name="DiaryList"
        component={DiaryListScreen}
        options={{ title: 'Diary' }}
      />
      <Stack.Screen
        name="DiaryEntry"
        component={DiaryEntryScreen}
        options={({ route }) => ({
          title: route.params.entryId ? 'Edit diary entry' : 'New diary entry',
        })}
      />
    </Stack.Navigator>
  );
}
