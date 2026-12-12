import React from 'react';
import { StyleSheet, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ProfileScreen } from '../features/profile/screens/ProfileScreen';
import { AppIcon, type FeatherIconName } from '../shared/components/AppIcon';
import { useTheme } from '../theme/ThemeProvider';
import { FavouritesStack } from './FavouritesStack';
import { HomeStack } from './HomeStack';
import { MyXiStack } from './MyXiStack';
import { useBrandedHeaderOptions } from './stackScreenOptions';
import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

/** Room for the icon pill and label; at least the 48dp touch target. */
const TAB_BAR_CONTENT_HEIGHT = 52;
const TAB_BAR_PADDING = 6;

const TAB_ICONS: Record<keyof MainTabParamList, FeatherIconName> = {
  Home: 'home',
  Favourites: 'heart',
  MyXi: 'users',
  Profile: 'user',
};

function renderTabIcon(
  routeName: keyof MainTabParamList,
  activeBackground: string,
) {
  return ({
    color,
    size,
    focused,
  }: {
    color: string;
    size: number;
    focused: boolean;
  }) => (
    <View
      style={[
        styles.iconPill,
        focused ? { backgroundColor: activeBackground } : null,
      ]}
    >
      <AppIcon
        name={TAB_ICONS[routeName]}
        color={color}
        size={Math.min(size, 20)}
      />
    </View>
  );
}

export function MainTabs() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const header = useBrandedHeaderOptions();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        ...header,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
          letterSpacing: 0.2,
          marginTop: 2,
        },
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.tabInactive,
        // Overriding paddingBottom replaces the navigator's safe-area padding,
        // so the bottom inset (gesture bar / nav buttons) is added back here.
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          borderTopWidth: 1,
          height: TAB_BAR_CONTENT_HEIGHT + 2 * TAB_BAR_PADDING + insets.bottom,
          paddingTop: TAB_BAR_PADDING,
          paddingBottom: TAB_BAR_PADDING + insets.bottom,
        },
        tabBarItemStyle: { minHeight: theme.minTouchTarget },
        tabBarIcon: renderTabIcon(route.name, theme.colors.primarySoft),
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

const styles = StyleSheet.create({
  iconPill: {
    width: 48,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
