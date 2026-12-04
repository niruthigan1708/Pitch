import React from 'react';
import type { MainTabScreenProps } from '../../../navigation/types';
import { PlaceholderContent } from '../../../shared/components/PlaceholderContent';
import { PrimaryButton } from '../../../shared/components/PrimaryButton';
import { Screen } from '../../../shared/components/Screen';

type Props = MainTabScreenProps<'Profile'>;

/** Stage 1 placeholder. User name and real logout arrive in Stage 2. */
export function ProfileScreen({ navigation }: Props) {
  return (
    <Screen edges={['left', 'right']}>
      <PlaceholderContent
        icon="user"
        title="Profile"
        message="Your account details will appear here."
      >
        <PrimaryButton
          label="Back to login"
          icon="log-out"
          onPress={() => navigation.replace('Auth', { screen: 'Login' })}
        />
      </PlaceholderContent>
    </Screen>
  );
}
