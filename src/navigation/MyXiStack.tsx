import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { KIND_META } from '../features/discover/kindMeta';
import { DiaryEntryScreen } from '../features/diary/screens/DiaryEntryScreen';
import { DetailsScreen } from '../features/discover/screens/DetailsScreen';
import { MatchDetailsScreen } from '../features/matches/screens/MatchDetailsScreen';
import { MyXiPickerScreen } from '../features/myXi/screens/MyXiPickerScreen';
import { MyXiScreen } from '../features/myXi/screens/MyXiScreen';
import {
  stackScreenOptions,
  useBrandedHeaderOptions,
} from './stackScreenOptions';
import type { MyXiStackParamList } from './types';

const Stack = createNativeStackNavigator<MyXiStackParamList>();

export function MyXiStack() {
  const header = useBrandedHeaderOptions();
  return (
    <Stack.Navigator
      screenOptions={args => ({ ...header, ...stackScreenOptions(args) })}
    >
      <Stack.Screen
        name="MyXiList"
        component={MyXiScreen}
        options={{ title: 'My XI' }}
      />
      <Stack.Screen
        name="MyXiPicker"
        component={MyXiPickerScreen}
        options={{ title: 'Add players' }}
      />
      <Stack.Screen
        name="Details"
        component={DetailsScreen}
        options={({ route }) => ({ title: KIND_META[route.params.kind].title })}
      />
      <Stack.Screen
        name="MatchDetails"
        component={MatchDetailsScreen}
        options={{ title: 'Match' }}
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
