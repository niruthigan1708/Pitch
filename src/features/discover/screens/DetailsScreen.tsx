import React, { useEffect } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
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
import { DetailsSkeleton } from '../../../shared/components/Skeleton';
import { StatusView } from '../../../shared/components/StatusView';
import { usePullToRefresh } from '../../../shared/hooks/usePullToRefresh';
import { cardSurface } from '../../../theme/surfaces';
import { useTheme } from '../../../theme/ThemeProvider';
import { DiarySection } from '../../diary/components/DiarySection';
import { FavouriteButton } from '../../favourites/components/FavouriteButton';
import { TeamFormSection } from '../../matches/components/TeamFormSection';
import { refreshFavourite } from '../../favourites/favouritesSlice';
import { MyXiButton } from '../../myXi/components/MyXiButton';
import {
  reasonFromError,
  useGetItemDetailsQuery,
  useGetMatchesQuery,
} from '../api/sportsDbApi';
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
  // A team page also shows the team's form, so a pull refreshes the matches.
  const matches = useGetMatchesQuery(undefined, { skip: kind !== 'team' });
  const refresh = usePullToRefresh(() =>
    Promise.all([
      refetch(),
      kind === 'team' ? matches.refetch() : Promise.resolve(),
    ]),
  );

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
    return (
      <SafeAreaView
        edges={['left', 'right', 'bottom']}
        style={[styles.root, { backgroundColor: theme.colors.background }]}
      >
        <DetailsSkeleton label={`Loading ${meta.singular}…`} />
      </SafeAreaView>
    );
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
        refreshControl={<RefreshControl {...refresh} />}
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

        <View
          style={[
            cardSurface(theme),
            { padding: theme.spacing.lg, gap: theme.spacing.lg },
          ]}
        >
          <DetailsHero item={data.item} />

          <View style={[styles.titleRow, { gap: theme.spacing.md }]}>
            <View style={[styles.flex, { gap: theme.spacing.xs }]}>
              <View style={styles.kindRow}>
                <View
                  style={[
                    styles.kindPill,
                    {
                      backgroundColor: theme.colors.primarySoft,
                      borderRadius: theme.radius.pill,
                      paddingHorizontal: theme.spacing.sm,
                      paddingVertical: theme.spacing.xxs + 1,
                    },
                  ]}
                >
                  <AppText variant="overline" color={theme.colors.primary}>
                    {meta.title.toUpperCase()}
                  </AppText>
                </View>
              </View>
              <AppText variant="title" accessibilityRole="header">
                {data.item.title}
              </AppText>
              {data.item.subtitle ? (
                <AppText color={theme.colors.textSecondary}>
                  {data.item.subtitle}
                </AppText>
              ) : null}
            </View>
            <FavouriteButton item={data.item} />
          </View>

          {data.item.kind === 'player' ? (
            <View
              style={[
                styles.xiBox,
                {
                  borderTopColor: theme.colors.border,
                  paddingTop: theme.spacing.md,
                },
              ]}
            >
              <MyXiButton item={data.item} />
            </View>
          ) : null}
        </View>

        {data.item.facts.length > 0 ? (
          <View style={{ gap: theme.spacing.sm }}>
            <AppText
              variant="overline"
              color={theme.colors.textMuted}
              style={{ paddingHorizontal: theme.spacing.xs }}
            >
              KEY DETAILS
            </AppText>
            <FactsCard facts={data.item.facts} />
          </View>
        ) : null}

        {data.item.kind === 'team' ? (
          <TeamFormSection teamId={data.item.id} />
        ) : null}

        <DiarySection item={data.item} />

        <View style={{ gap: theme.spacing.sm }}>
          <AppText
            variant="overline"
            color={theme.colors.textMuted}
            accessibilityRole="header"
            style={{ paddingHorizontal: theme.spacing.xs }}
          >
            ABOUT
          </AppText>
          <View style={[cardSurface(theme), { padding: theme.spacing.lg }]}>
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
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

/** Player: circular portrait. Team: banner + framed badge. Ground: wide photo. */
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
        rounded
      />
    </View>
  );
}

function FactsCard({ facts }: { facts: ItemFact[] }) {
  const theme = useTheme();
  const rows: ItemFact[][] = [];
  for (let i = 0; i < facts.length; i += 2) {
    rows.push(facts.slice(i, i + 2));
  }

  return (
    <View style={{ gap: theme.spacing.sm }}>
      {rows.map((pair, rowIndex) => (
        <View
          key={rowIndex}
          style={[styles.factGridRow, { gap: theme.spacing.sm }]}
        >
          {pair.map(fact => (
            <View
              key={fact.label}
              accessible
              accessibilityLabel={`${fact.label}: ${fact.value}`}
              style={[
                cardSurface(theme),
                styles.factTile,
                { padding: theme.spacing.md, gap: theme.spacing.xs },
              ]}
            >
              <AppText variant="overline" color={theme.colors.textMuted}>
                {fact.label.toUpperCase()}
              </AppText>
              <AppText style={styles.factValue}>{fact.value}</AppText>
            </View>
          ))}
          {pair.length === 1 ? <View style={styles.factTileSpacer} /> : null}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { width: '100%', maxWidth: 720, alignSelf: 'center' },
  center: { alignItems: 'center' },
  kindRow: { flexDirection: 'row' },
  kindPill: { alignSelf: 'flex-start' },
  xiBox: { borderTopWidth: StyleSheet.hairlineWidth },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start' },
  flex: { flex: 1 },
  factGridRow: { flexDirection: 'row' },
  factTile: { flex: 1, justifyContent: 'center' },
  factTileSpacer: { flex: 1 },
  factValue: { fontWeight: '700' },
});
