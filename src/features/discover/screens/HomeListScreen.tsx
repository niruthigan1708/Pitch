import React from 'react';
import type { HomeStackScreenProps } from '../../../navigation/types';
import { PlaceholderContent } from '../../../shared/components/PlaceholderContent';
import { PrimaryButton } from '../../../shared/components/PrimaryButton';
import { Screen } from '../../../shared/components/Screen';

type Props = HomeStackScreenProps<'HomeList'>;

/** Stage 1 placeholder. Cricket list with Players / Teams / Grounds in Stage 3. */
export function HomeListScreen({ navigation }: Props) {
  return (
    <Screen edges={['left', 'right']}>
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
