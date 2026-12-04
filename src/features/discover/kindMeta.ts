import type { ItemKind } from '../../domain/item';
import type { FeatherIconName } from '../../shared/components/AppIcon';

interface KindMeta {
  plural: string;
  singular: string;
  icon: FeatherIconName;
  /** Team badges are logos and should not be cropped. */
  imageFit: 'cover' | 'contain';
}

export const KIND_META: Record<ItemKind, KindMeta> = {
  player: {
    plural: 'Players',
    singular: 'player',
    icon: 'user',
    imageFit: 'cover',
  },
  team: {
    plural: 'Teams',
    singular: 'team',
    icon: 'shield',
    imageFit: 'contain',
  },
  ground: {
    plural: 'Grounds',
    singular: 'ground',
    icon: 'map-pin',
    imageFit: 'cover',
  },
};
