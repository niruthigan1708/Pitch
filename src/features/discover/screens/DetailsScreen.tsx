import React from 'react';
import type { HomeStackScreenProps } from '../../../navigation/types';
import { PlaceholderContent } from '../../../shared/components/PlaceholderContent';
import { Screen } from '../../../shared/components/Screen';

type Props = HomeStackScreenProps<'Details'>;

/** Stage 1 placeholder. Loads its own data by { id, kind } in Stage 4. */
export function DetailsScreen({ route }: Props) {
  const { id, kind } = route.params;
  return (
    <Screen edges={['left', 'right', 'bottom']}>
      <PlaceholderContent
        icon="info"
        title="Details"
        message={`Received ${kind} with id "${id}".`}
      />
    </Screen>
  );
}
