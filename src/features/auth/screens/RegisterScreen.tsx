import React from 'react';
import type { AuthStackScreenProps } from '../../../navigation/types';
import { PlaceholderContent } from '../../../shared/components/PlaceholderContent';
import { PrimaryButton } from '../../../shared/components/PrimaryButton';
import { Screen } from '../../../shared/components/Screen';

type Props = AuthStackScreenProps<'Register'>;

/** Stage 1 placeholder. Real form and simulated registration arrive in Stage 2. */
export function RegisterScreen({ navigation }: Props) {
  return (
    <Screen edges={['bottom', 'left', 'right']}>
      <PlaceholderContent
        icon="user-plus"
        title="Create account"
        message="Registration form coming next."
      >
        <PrimaryButton
          label="Back to login"
          icon="arrow-left"
          onPress={() => navigation.navigate('Login')}
        />
      </PlaceholderContent>
    </Screen>
  );
}
