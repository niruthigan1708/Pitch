import React, { useEffect } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppDispatch } from '../../../app/hooks';
import {
  failureMessage,
  fallbackMessage,
  isFallbackOrigin,
} from '../../../domain/catalog/fallback';
import type { CatalogItem, ItemFact } from '../../../domain/item';
import type { DetailsParams } from '../../../navigation/types';
import { AppText } from '../../../shared/components/AppText';
import { Notice } from '../../../shared/components/Notice';
import {
  RemoteImage,
  WideRemoteImage,
} from '../../../shared/components/RemoteImage';
import { StatusView } from '../../../shared/components/StatusView';
import { useTheme } from '../../../theme/ThemeProvider';
import { DiarySection } from '../../diary/components/DiarySection';
import { FavouriteButton } from '../../favourites/components/FavouriteButton';
import { refreshFavourite } from '../../favourites/favouritesSlice';
import { MyXiButton } from '../../myXi/components/MyXiButton';
import { reasonFromError, useGetItemDetailsQuery } from '../api/sportsDbApi';
import { KIND_META } from '../kindMeta';

/** TheSportsDB team banners are 1000×185. */
const BANNER_ASPECT = 1000 / 185;
const GROUND_PHOTO_ASPECT = 16 / 9;
const PLAYER_PHOTO_SIZE = 168;
const TEAM_BADGE_SIZE = 112;

/**
 * Used by both the Home and the Favourites stacks, so it only depends on the
 * route params: { id, kind }. Never the whole item.
 */
interface DetailsScreenProps {
  route: { params: DetailsParams };
}

export function DetailsScreen({ route }: DetailsScreenProps) {
  const { id, kind } = route.params;
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const meta = KIND_META[kind];
  const query = useGetItemDetailsQuery({ id, kind });
  const { data, error, isError, isFetching, refetch } = query;

  // Keep a saved favourite's title and image up to date with fresh data.
  const item = data?.item;
  const freshData = data?.origin === 'network';
  useEffect(() => {
    if (item && freshData) {
      dispatch(refreshFavourite(item));
    }
  }, [dispatch, item, freshData]);

  if (!data) {
    if (isError) {
      return (
        <StatusView
          icon="cloud-off"
          title={`Couldn't load this ${meta.singular}`}
          message={failureMessage(reasonFromError(error))}
          actionLabel={isFetching ? 'Retrying…' : 'Retry'}
          onAction={() => refetch()}
        />
      );
    }
    return <StatusView loading title={`Loading ${meta.singular}…`} />;
  }

  // Saved data (rate-limited, offline, or a failed refresh): say so, offer Retry.
  const showSavedNotice = isFallbackOrigin(data.origin) || isError;
  const noticeReason = data.reason ?? reasonFromError(error);

  return (
    <SafeAreaView
      edges={['left', 'right', 'bottom']}
      style={[styles.root, { backgroundColor: theme.colors.background }]}
    >
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { padding: theme.spacing.lg, gap: theme.spacing.lg },
        ]}
      >
        {showSavedNotice ? (
          <Notice
            tone="warning"
            message={fallbackMessage(noticeReason)}
            actionLabel={isFetching ? 'Retrying…' : 'Retry'}
            actionDisabled={isFetching}
            onAction={() => refetch()}
          />
        ) : null}

        <DetailsHero item={data.item} />

        <View style={[styles.titleRow, { gap: theme.spacing.md }]}>
          <View style={[styles.flex, { gap: theme.spacing.xxs }]}>
            <AppText variant="title" accessibilityRole="header">
              {data.item.title}
            </AppText>
            {data.item.subtitle ? (
              <AppText color={theme.colors.primary}>
                {data.item.subtitle}
              </AppText>
            ) : null}
          </View>
          <FavouriteButton item={data.item} />
        </View>

        {data.item.facts.length > 0 ? (
          <FactsCard facts={data.item.facts} />
        ) : null}

        {data.item.kind === 'player' ? <MyXiButton item={data.item} /> : null}

        <DiarySection item={data.item} />

        <View style={{ gap: theme.spacing.sm }}>
          <AppText variant="subtitle" accessibilityRole="header">
            About
          </AppText>
          <AppText
            color={
              data.item.description
                ? theme.colors.textPrimary
                : theme.colors.textSecondary
            }
          >
            {data.item.description ||
              `No description is available for this ${meta.singular} yet.`}
          </AppText>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

/** Player: square photo. Team: banner + badge. Ground: wide photo. */
function DetailsHero({ item }: { item: CatalogItem }) {
  const theme = useTheme();
  const meta = KIND_META[item.kind];

  if (item.kind === 'ground') {
    return (
      <WideRemoteImage
        uri={item.imageUrl}
        aspectRatio={GROUND_PHOTO_ASPECT}
        fallbackIcon={meta.icon}
      />
    );
  }

  if (item.kind === 'team') {
    return (
      <View style={[styles.center, { gap: theme.spacing.md }]}>
        {item.bannerUrl ? (
          <WideRemoteImage
            uri={item.bannerUrl}
            aspectRatio={BANNER_ASPECT}
            fallbackIcon={meta.icon}
          />
        ) : null}
        <RemoteImage
          uri={item.imageUrl}
          size={TEAM_BADGE_SIZE}
          fallbackIcon={meta.icon}
          resizeMode="contain"
        />
      </View>
    );
  }

  return (
    <View style={styles.center}>
      <RemoteImage
        uri={item.imageUrl}
        size={PLAYER_PHOTO_SIZE}
        fallbackIcon={meta.icon}
      />
    </View>
  );
}

function FactsCard({ facts }: { facts: ItemFact[] }) {
  const theme = useTheme();
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderRadius: theme.radius.lg,
          paddingHorizontal: theme.spacing.lg,
        },
      ]}
    >
      {facts.map((fact, index) => (
        <View
          key={fact.label}
          accessible
          accessibilityLabel={`${fact.label}: ${fact.value}`}
          style={[
            styles.factRow,
            index > 0 ? styles.factDivider : null,
            {
              gap: theme.spacing.md,
              paddingVertical: theme.spacing.md,
              borderTopColor: theme.colors.border,
            },
          ]}
        >
          <AppText color={theme.colors.textSecondary} style={styles.factLabel}>
            {fact.label}
          </AppText>
          <AppText style={styles.factValue}>{fact.value}</AppText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { width: '100%', maxWidth: 720, alignSelf: 'center' },
  center: { alignItems: 'center' },
  titleRow: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
  card: { borderWidth: 1 },
  factRow: { flexDirection: 'row', alignItems: 'flex-start' },
  factDivider: { borderTopWidth: StyleSheet.hairlineWidth },
  factLabel: { flex: 2 },
  factValue: { flex: 3, textAlign: 'right' },
});
