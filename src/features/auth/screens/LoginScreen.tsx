import React from 'react';
import type { AuthStackScreenProps } from '../../../navigation/types';
import { PlaceholderContent } from '../../../shared/components/PlaceholderContent';
import { PrimaryButton } from '../../../shared/components/PrimaryButton';
import { Screen } from '../../../shared/components/Screen';

type Props = AuthStackScreenProps<'Login'>;

/** Stage 1 placeholder. Real form and DummyJSON login arrive in Stage 2. */
export function LoginScreen({ navigation }: Props) {
  return (
    <Screen>
      <PlaceholderContent
        icon="log-in"
        title="PITCH"
        message="Sign in to discover cricket players, teams and grounds."
      >
        <PrimaryButton
          label="Preview app"
          icon="arrow-right"
          accessibilityHint="Temporary skeleton shortcut to the main tabs"
          onPress={() =>
            navigation.replace('Main', {
              screen: 'Home',
              params: { screen: 'HomeList' },
            })
          }
        />
        <PrimaryButton
          label="Create account"
          icon="user-plus"
          onPress={() => navigation.navigate('Register')}
        />
      </PlaceholderContent>
    </Screen>
  );
}
