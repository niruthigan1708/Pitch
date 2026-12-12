import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { ProfileScreen } from '../features/profile/screens/ProfileScreen';
import { AppIcon, type FeatherIconName } from '../shared/components/AppIcon';
import { useTheme } from '../theme/ThemeProvider';
import { FavouritesStack } from './FavouritesStack';
import { HomeStack } from './HomeStack';
import { MyXiStack } from './MyXiStack';
import { useBrandedHeaderOptions } from './stackScreenOptions';
import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

const TAB_ICONS: Record<keyof MainTabParamList, FeatherIconName> = {
  Home: 'home',
  Favourites: 'heart',
  MyXi: 'users',
  Profile: 'user',
};

function renderTabIcon(routeName: keyof MainTabParamList) {
  return ({ color, size }: { color: string; size: number }) => (
    <AppIcon name={TAB_ICONS[routeName]} color={color} size={size} />
  );
}

export function MainTabs() {
  const theme = useTheme();
  const header = useBrandedHeaderOptions();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        ...header,
        tabBarLabelStyle: { fontWeight: '700' },
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.tabInactive,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
        },
        tabBarItemStyle: { minHeight: theme.minTouchTarget },
        tabBarIcon: renderTabIcon(route.name),
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeStack}
        options={{ headerShown: false }}
      />
      <Tab.Screen
        name="Favourites"
        component={FavouritesStack}
        options={{ headerShown: false }}
      />
      <Tab.Screen
        name="MyXi"
        component={MyXiStack}
        options={{ headerShown: false, title: 'My XI' }}
      />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
