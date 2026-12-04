import React from 'react';
import { PlaceholderContent } from '../../../shared/components/PlaceholderContent';
import { Screen } from '../../../shared/components/Screen';

/** Stage 1 placeholder. Persisted favourites list arrives in Stage 4. */
export function FavouritesScreen() {
  return (
    <Screen edges={['left', 'right']}>
      <PlaceholderContent
        icon="heart"
        title="Favourites"
        message="Items you favourite will be listed here."
      />
    </Screen>
  );
}
