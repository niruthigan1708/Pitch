import React, { useCallback } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import {
  MAX_OVERSEAS,
  XI_SIZE,
  type XiPlayer,
} from '../../../domain/myXi/myXi';
import type { MyXiStackScreenProps } from '../../../navigation/types';
import {
  AppIcon,
  type FeatherIconName,
} from '../../../shared/components/AppIcon';
import { AppText } from '../../../shared/components/AppText';
import { Notice } from '../../../shared/components/Notice';
import { RemoteImage } from '../../../shared/components/RemoteImage';
import { StatusView } from '../../../shared/components/StatusView';
import { useTheme } from '../../../theme/ThemeProvider';
import {
  selectMyXi,
  selectXiSummary,
  xiCaptainSet,
  xiPlayerRemoved,
} from '../myXiSlice';

type Props = MyXiStackScreenProps<'MyXiList'>;

const PHOTO_SIZE = 56;

/** The user's XI: counts, captain choice and removal. Works offline. */
export function MyXiScreen({ navigation }: Props) {
  const theme = useTheme();
  const xi = useAppSelector(selectMyXi);
  const summary = useAppSelector(selectXiSummary);

  const openDetails = useCallback(
    (player: XiPlayer) =>
      navigation.navigate('Details', { id: player.id, kind: 'player' }),
    [navigation],
  );

  const renderItem = useCallback(
    ({ item, index }: { item: XiPlayer; index: number }) => (
      <XiRow
        player={item}
        number={index + 1}
        isCaptain={xi.captainId === item.id}
        onOpen={openDetails}
      />
    ),
    [xi.captainId, openDetails],
  );

  const browse = () => navigation.navigate('Home', { screen: 'HomeList' });

  if (xi.players.length === 0) {
    return (
      <SafeAreaView
        edges={['left', 'right']}
        style={[styles.root, { backgroundColor: theme.colors.background }]}
      >
        <StatusView
          icon="users"
          title="Pick your XI"
          message={`Open any player and tap "Add to My XI". Pick ${XI_SIZE} players, at most ${MAX_OVERSEAS} from overseas, then choose a captain.`}
          actionLabel="Browse players"
          actionIcon="search"
          onAction={browse}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      edges={['left', 'right']}
      style={[styles.root, { backgroundColor: theme.colors.background }]}
    >
      <FlatList
        data={xi.players}
        keyExtractor={player => player.id}
        renderItem={renderItem}
        contentContainerStyle={[
          styles.content,
          { padding: theme.spacing.lg, gap: theme.spacing.sm },
        ]}
        ListHeaderComponent={
          <View
            style={{ gap: theme.spacing.md, paddingBottom: theme.spacing.sm }}
          >
            <View style={[styles.stats, { gap: theme.spacing.sm }]}>
              <Stat
                icon="users"
                label="Players"
                value={`${summary.count}/${XI_SIZE}`}
              />
              <Stat
                icon="globe"
                label="Overseas"
                value={`${summary.overseas}/${MAX_OVERSEAS}`}
              />
              <Stat
                icon="award"
                label="Captain"
                value={summary.hasCaptain ? 'Yes' : 'No'}
              />
            </View>
            <Notice
              tone={summary.complete ? 'success' : 'info'}
              message={summary.status}
              actionLabel={summary.count < XI_SIZE ? 'Add players' : undefined}
              onAction={summary.count < XI_SIZE ? browse : undefined}
            />
          </View>
        }
      />
    </SafeAreaView>
  );
}

function Stat({
  icon,
  label,
  value,
}: {
  icon: FeatherIconName;
  label: string;
  value: string;
}) {
  const theme = useTheme();
  return (
    <View
      accessible
      accessibilityLabel={`${label}: ${value}`}
      style={[
        styles.stat,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderRadius: theme.radius.lg,
          padding: theme.spacing.md,
          gap: theme.spacing.xxs,
        },
      ]}
    >
      <AppIcon
        name={icon}
        size={theme.iconSize.sm}
        color={theme.colors.primary}
      />
      <AppText variant="subtitle">{value}</AppText>
      <AppText variant="caption" color={theme.colors.textSecondary}>
        {label}
      </AppText>
    </View>
  );
}

interface XiRowProps {
  player: XiPlayer;
  number: number;
  isCaptain: boolean;
  onOpen: (player: XiPlayer) => void;
}

function XiRow({ player, number, isCaptain, onOpen }: XiRowProps) {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const tags = [
    isCaptain ? 'Captain' : null,
    player.overseas ? 'Overseas' : null,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <View
      style={[
        styles.row,
        {
          backgroundColor: theme.colors.surface,
          borderColor: isCaptain ? theme.colors.primary : theme.colors.border,
          borderRadius: theme.radius.lg,
          paddingRight: theme.spacing.xs,
        },
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${number}. ${player.title}${
          tags ? `, ${tags}` : ''
        }`}
        accessibilityHint="Opens player details"
        onPress={() => onOpen(player)}
        style={({ pressed }) => [
          styles.rowBody,
          {
            padding: theme.spacing.md,
            gap: theme.spacing.md,
            minHeight: theme.minTouchTarget,
            opacity: pressed ? 0.85 : 1,
          },
        ]}
      >
        <RemoteImage
          uri={player.imageUrl}
          size={PHOTO_SIZE}
          fallbackIcon="user"
        />
        <View style={[styles.flex, { gap: theme.spacing.xxs }]}>
          <AppText variant="subtitle" numberOfLines={1}>
            {player.title}
          </AppText>
          <AppText
            variant="caption"
            color={theme.colors.textSecondary}
            numberOfLines={1}
          >
            {player.subtitle}
          </AppText>
          {tags ? (
            <AppText variant="caption" color={theme.colors.primary}>
              {tags}
            </AppText>
          ) : null}
        </View>
      </Pressable>
      <IconButton
        icon="award"
        label={
          isCaptain
            ? `Remove ${player.title} as captain`
            : `Make ${player.title} captain`
        }
        selected={isCaptain}
        onPress={() => dispatch(xiCaptainSet(isCaptain ? null : player.id))}
      />
      <IconButton
        icon="x"
        label={`Remove ${player.title} from My XI`}
        onPress={() => dispatch(xiPlayerRemoved(player.id))}
      />
    </View>
  );
}

function IconButton({
  icon,
  label,
  selected = false,
  onPress,
}: {
  icon: FeatherIconName;
  label: string;
  selected?: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.iconButton,
        {
          minWidth: theme.minTouchTarget,
          minHeight: theme.minTouchTarget,
          borderRadius: theme.radius.pill,
          backgroundColor: selected ? theme.colors.primary : 'transparent',
          opacity: pressed ? 0.6 : 1,
        },
      ]}
    >
      <AppIcon
        name={icon}
        size={theme.iconSize.md}
        color={selected ? theme.colors.onPrimary : theme.colors.textMuted}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { width: '100%', maxWidth: 720, alignSelf: 'center' },
  stats: { flexDirection: 'row' },
  stat: { flex: 1, borderWidth: 1, alignItems: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', borderWidth: 1 },
  rowBody: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
  iconButton: { alignItems: 'center', justifyContent: 'center' },
});
