import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { DetailsScreen } from '../features/discover/screens/DetailsScreen';
import { HomeListScreen } from '../features/discover/screens/HomeListScreen';
import { KIND_META } from '../features/discover/kindMeta';
import type { HomeStackParamList } from './types';

const Stack = createNativeStackNavigator<HomeStackParamList>();

export function HomeStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="HomeList"
        component={HomeListScreen}
        options={{ title: 'Discover' }}
      />
      <Stack.Screen
        name="Details"
        component={DetailsScreen}
        options={({ route }) => ({ title: KIND_META[route.params.kind].title })}
      />
    </Stack.Navigator>
  );
}
