import React from 'react';
import { View } from 'react-native';
import { useAppSelector } from '../../../app/hooks';
import type { HomeStackScreenProps } from '../../../navigation/types';
import { AppText } from '../../../shared/components/AppText';
import { PlaceholderContent } from '../../../shared/components/PlaceholderContent';
import { PrimaryButton } from '../../../shared/components/PrimaryButton';
import { Screen } from '../../../shared/components/Screen';
import { useTheme } from '../../../theme/ThemeProvider';
import { selectCurrentUser } from '../../auth/authSlice';

type Props = HomeStackScreenProps<'HomeList'>;

/** Cricket list with Players / Teams / Grounds arrives in Stage 3. */
export function HomeListScreen({ navigation }: Props) {
  const theme = useTheme();
  const user = useAppSelector(selectCurrentUser);
  const firstName = user?.firstName || user?.username || 'there';

  return (
    <Screen edges={['left', 'right']}>
      <View style={{ gap: theme.spacing.xs }}>
        <AppText variant="title">Welcome, {firstName}</AppText>
        <AppText color={theme.colors.textSecondary}>
          Discover cricket players, teams and grounds.
        </AppText>
      </View>
      <PlaceholderContent
        icon="compass"
        title="Discover"
        message="Players, teams and grounds will appear here."
      >
        <PrimaryButton
          label="Open sample details"
          icon="chevron-right"
          onPress={() =>
            navigation.navigate('Details', { id: 'sample', kind: 'player' })
          }
        />
      </PlaceholderContent>
    </Screen>
  );
}
