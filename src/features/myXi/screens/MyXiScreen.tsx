import React, { useCallback, useLayoutEffect, useState } from 'react';
import { Pressable, Share, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { playerRole, type PlayerRole } from '../../../domain/myXi/balance';
import {
  formatXiForShare,
  XI_SIZE,
  type XiPlayer,
} from '../../../domain/myXi/myXi';
import type { MyXiStackScreenProps } from '../../../navigation/types';
import {
  ActionSheet,
  type SheetAction,
} from '../../../shared/components/ActionSheet';
import {
  AppIcon,
  type FeatherIconName,
} from '../../../shared/components/AppIcon';
import { AppText } from '../../../shared/components/AppText';
import { Notice } from '../../../shared/components/Notice';
import { RemoteImage } from '../../../shared/components/RemoteImage';
import {
  ReorderableList,
  type DragHandle,
} from '../../../shared/components/ReorderableList';
import { StatusView } from '../../../shared/components/StatusView';
import { cardSurface } from '../../../theme/surfaces';
import { useTheme } from '../../../theme/ThemeProvider';
import {
  selectMyXi,
  selectXiBalanceHints,
  selectXiSummary,
  xiCaptainSet,
  xiPlayerMoved,
  xiPlayerRemoved,
  xiViceCaptainSet,
} from '../myXiSlice';

type Props = MyXiStackScreenProps<'MyXiList'>;

const PHOTO_SIZE = 48;
const NUMBER_SIZE = 28;

/**
 * The user's XI in batting order. Drag a row by its grip to move it anywhere
 * in the order. Each row also has a ⋮ menu to make captain or vice-captain,
 * move up or down (for screen readers), swap for another player, view
 * details or remove.
 * The header share button sends the team sheet as text.
 */
export function MyXiScreen({ navigation }: Props) {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const xi = useAppSelector(selectMyXi);
  const summary = useAppSelector(selectXiSummary);
  const balanceHints = useAppSelector(selectXiBalanceHints);
  const [menuFor, setMenuFor] = useState<XiPlayer | null>(null);

  const pickPlayers = () => navigation.navigate('MyXiPicker', {});

  const hasPlayers = xi.players.length > 0;
  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: hasPlayers
        ? () => (
            <ShareXiButton
              onPress={() => {
                // The share sheet reports its own errors; nothing to handle.
                Share.share({ message: formatXiForShare(xi) }).catch(
                  () => undefined,
                );
              }}
            />
          )
        : undefined,
    });
  }, [navigation, hasPlayers, xi]);
  const moveTo = useCallback(
    (playerId: string, toIndex: number) =>
      dispatch(xiPlayerMoved({ playerId, toIndex })),
    [dispatch],
  );

  const renderItem = useCallback(
    (item: XiPlayer, position: number, handle: DragHandle) => (
      <XiRow
        player={item}
        number={position + 1}
        isFirst={position === 0}
        isLast={position === xi.players.length - 1}
        handle={handle}
        isCaptain={xi.captainId === item.id}
        isViceCaptain={xi.viceCaptainId === item.id}
        onOpen={() =>
          navigation.navigate('Details', { id: item.id, kind: 'player' })
        }
        onMenu={() => setMenuFor(item)}
        onMove={toIndex => moveTo(item.id, toIndex)}
      />
    ),
    [xi.captainId, xi.viceCaptainId, xi.players.length, navigation, moveTo],
  );

  const menuActions = (player: XiPlayer): SheetAction[] => {
    const index = xi.players.findIndex(p => p.id === player.id);
    const isCaptain = xi.captainId === player.id;
    const isViceCaptain = xi.viceCaptainId === player.id;
    return [
      {
        label: isCaptain ? 'Remove as captain' : 'Make captain',
        icon: 'award',
        onPress: () => dispatch(xiCaptainSet(isCaptain ? null : player.id)),
      },
      {
        label: isViceCaptain ? 'Remove as vice-captain' : 'Make vice-captain',
        icon: 'shield',
        onPress: () =>
          dispatch(xiViceCaptainSet(isViceCaptain ? null : player.id)),
      },
      {
        label: 'Move up',
        icon: 'arrow-up',
        disabled: index <= 0,
        onPress: () =>
          dispatch(xiPlayerMoved({ playerId: player.id, toIndex: index - 1 })),
      },
      {
        label: 'Move down',
        icon: 'arrow-down',
        disabled: index >= xi.players.length - 1,
        onPress: () =>
          dispatch(xiPlayerMoved({ playerId: player.id, toIndex: index + 1 })),
      },
      {
        label: 'Swap with another player',
        icon: 'repeat',
        onPress: () =>
          navigation.navigate('MyXiPicker', { swapOutId: player.id }),
      },
      {
        label: 'View details',
        icon: 'user',
        onPress: () =>
          navigation.navigate('Details', { id: player.id, kind: 'player' }),
      },
      {
        label: 'Remove from XI',
        icon: 'trash-2',
        destructive: true,
        onPress: () => dispatch(xiPlayerRemoved(player.id)),
      },
    ];
  };

  if (xi.players.length === 0) {
    return (
      <SafeAreaView
        edges={['left', 'right']}
        style={[styles.root, { backgroundColor: theme.colors.background }]}
      >
        <StatusView
          icon="users"
          title="Pick your XI"
          message={`Pick any ${XI_SIZE} players from any team or country, then choose a captain. Search by name, country or role.`}
          actionLabel="Add players"
          actionIcon="user-plus"
          onAction={pickPlayers}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      edges={['left', 'right']}
      style={[styles.root, { backgroundColor: theme.colors.background }]}
    >
      <ReorderableList
        items={xi.players}
        renderItem={renderItem}
        onMove={moveTo}
        gap={0}
        contentContainerStyle={[styles.content, { padding: theme.spacing.lg }]}
        header={
          <View
            style={{ gap: theme.spacing.md, paddingBottom: theme.spacing.md }}
          >
            <View
              style={[
                cardSurface(theme),
                { padding: theme.spacing.md, gap: theme.spacing.md },
              ]}
            >
              <View style={[styles.stats, { gap: theme.spacing.md }]}>
                <Stat
                  icon="users"
                  label="Players"
                  value={`${summary.count}/${XI_SIZE}`}
                />
                <View
                  style={[
                    styles.statDivider,
                    { backgroundColor: theme.colors.border },
                  ]}
                />
                <Stat
                  icon="globe"
                  label="Countries"
                  value={String(summary.countries)}
                />
              </View>
              <View
                style={[
                  styles.progressTrack,
                  {
                    backgroundColor: theme.colors.surfaceMuted,
                    borderRadius: theme.radius.pill,
                  },
                ]}
              >
                <View
                  style={[
                    styles.progressFill,
                    {
                      backgroundColor: summary.complete
                        ? theme.colors.success
                        : theme.colors.primary,
                      borderRadius: theme.radius.pill,
                      width: `${Math.min(
                        100,
                        (summary.count / XI_SIZE) * 100,
                      )}%`,
                    },
                  ]}
                />
              </View>
            </View>
            <Notice
              tone={summary.complete ? 'success' : 'info'}
              message={summary.status}
              actionLabel={summary.count < XI_SIZE ? 'Add players' : undefined}
              onAction={summary.count < XI_SIZE ? pickPlayers : undefined}
            />
            {balanceHints.length > 0 ? (
              <Notice
                tone="warning"
                icon="alert-triangle"
                message={`Team balance\n${balanceHints
                  .map(hint => `• ${hint}`)
                  .join('\n')}`}
              />
            ) : null}
            <View style={[styles.sectionBar, { gap: theme.spacing.sm }]}>
              <AppText variant="overline" color={theme.colors.textMuted}>
                MATCHDAY LINEUP
              </AppText>
              <View style={[styles.hintRow, { gap: theme.spacing.xs }]}>
                <AppIcon name="move" size={12} color={theme.colors.textMuted} />
                <AppText variant="caption" color={theme.colors.textMuted}>
                  Drag grip · Tap ⋮
                </AppText>
              </View>
            </View>
          </View>
        }
      />
      <ActionSheet
        visible={menuFor !== null}
        title={menuFor?.title ?? ''}
        actions={menuFor ? menuActions(menuFor) : []}
        onClose={() => setMenuFor(null)}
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
      style={[styles.stat, { gap: theme.spacing.md }]}
    >
      <View
        style={[
          styles.statBadge,
          {
            backgroundColor: theme.colors.primarySoft,
            borderRadius: theme.radius.sm,
          },
        ]}
      >
        <AppIcon
          name={icon}
          size={theme.iconSize.sm}
          color={theme.colors.primary}
        />
      </View>
      <View>
        <AppText variant="subtitle">{value}</AppText>
        <AppText variant="caption" color={theme.colors.textSecondary}>
          {label}
        </AppText>
      </View>
    </View>
  );
}

const ROLE_TAGS: Record<PlayerRole, string> = {
  wicketkeeper: 'WK',
  'all-rounder': 'AR',
  bowler: 'BOWL',
  batsman: 'BAT',
};

function roleTag(subtitle: string): string | undefined {
  const role = playerRole(subtitle);
  return role ? ROLE_TAGS[role] : undefined;
}

interface XiRowProps {
  player: XiPlayer;
  number: number;
  isFirst: boolean;
  isLast: boolean;
  isCaptain: boolean;
  isViceCaptain: boolean;
  handle: DragHandle;
  onOpen: () => void;
  onMenu: () => void;
  /** Moves this row to a new index (screen-reader actions). */
  onMove: (toIndex: number) => void;
}

/** Header button that opens the system share sheet with the team sheet. */
function ShareXiButton({ onPress }: { onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Share my XI"
      onPress={onPress}
      hitSlop={theme.spacing.xs}
      style={({ pressed }) => [
        styles.menuButton,
        {
          minWidth: theme.minTouchTarget,
          minHeight: theme.minTouchTarget,
          marginRight: -theme.spacing.sm,
          opacity: pressed ? 0.6 : 1,
        },
      ]}
    >
      <AppIcon name="share-2" color={theme.colors.textPrimary} />
    </Pressable>
  );
}

function XiRow({
  player,
  number,
  isFirst,
  isLast,
  isCaptain,
  isViceCaptain,
  handle,
  onOpen,
  onMenu,
  onMove,
}: XiRowProps) {
  const theme = useTheme();
  const tag = roleTag(player.subtitle);

  return (
    <View
      style={[
        styles.row,
        cardSurface(theme, handle.active),
        styles.sheetRow,
        styles.squareCorners,
        isFirst || handle.active ? styles.topRounded : null,
        isLast || handle.active ? styles.bottomRounded : null,
        !isFirst && !handle.active ? styles.rowDivider : null,
        isCaptain ? styles.captainRow : null,
        handle.active ? styles.activeRow : null,
        {
          borderTopColor: theme.colors.border,
          borderLeftColor: isCaptain
            ? theme.colors.highlight
            : theme.colors.border,
          borderColor: handle.active
            ? theme.colors.primary
            : theme.colors.border,
          paddingRight: theme.spacing.xs,
        },
      ]}
    >
      <View
        {...handle.handlers}
        accessible
        accessibilityLabel={`Drag to reorder ${player.title}`}
        accessibilityHint="Or use the options menu to move up or down"
        hitSlop={8}
        style={[styles.grip, { minHeight: theme.minTouchTarget }]}
      >
        <AppIcon
          name="menu"
          size={theme.iconSize.sm}
          color={handle.active ? theme.colors.primary : theme.colors.textMuted}
        />
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${number}. ${player.title}${
          isCaptain ? ', captain' : isViceCaptain ? ', vice-captain' : ''
        }`}
        accessibilityHint="Opens player details"
        accessibilityActions={[
          ...(isFirst ? [] : [{ name: 'moveUp', label: 'Move up' }]),
          ...(isLast ? [] : [{ name: 'moveDown', label: 'Move down' }]),
          { name: 'options', label: 'Options' },
        ]}
        onAccessibilityAction={event => {
          if (event.nativeEvent.actionName === 'moveUp') {
            onMove(number - 2);
          } else if (event.nativeEvent.actionName === 'moveDown') {
            onMove(number);
          } else if (event.nativeEvent.actionName === 'options') {
            onMenu();
          }
        }}
        onPress={onOpen}
        style={({ pressed }) => [
          styles.rowBody,
          {
            paddingVertical: theme.spacing.md,
            paddingRight: theme.spacing.sm,
            gap: theme.spacing.sm + 2,
            minHeight: theme.minTouchTarget,
            opacity: pressed ? 0.85 : 1,
          },
        ]}
      >
        <View
          style={[
            styles.number,
            {
              backgroundColor: isCaptain
                ? theme.colors.highlight
                : theme.colors.surfaceMuted,
            },
          ]}
        >
          <AppText
            variant="caption"
            color={
              isCaptain ? theme.colors.onHighlight : theme.colors.textSecondary
            }
            style={styles.bold}
          >
            {number}
          </AppText>
        </View>
        <RemoteImage
          uri={player.imageUrl}
          size={PHOTO_SIZE}
          fallbackIcon="user"
          rounded
        />
        <View style={[styles.flex, { gap: theme.spacing.xxs }]}>
          <View style={[styles.nameRow, { gap: theme.spacing.xs }]}>
            <AppText
              variant="subtitle"
              numberOfLines={1}
              style={styles.nameText}
            >
              {player.title}
            </AppText>
            {isCaptain ? (
              <View
                style={[
                  styles.captainBadge,
                  {
                    backgroundColor: theme.colors.highlight,
                    borderRadius: theme.radius.pill,
                    paddingHorizontal: theme.spacing.xs + 2,
                  },
                ]}
              >
                <AppIcon
                  name="award"
                  size={11}
                  color={theme.colors.onHighlight}
                />
                <AppText
                  variant="overline"
                  color={theme.colors.onHighlight}
                  style={styles.captainText}
                >
                  C
                </AppText>
              </View>
            ) : null}
            {isViceCaptain ? (
              <View
                style={[
                  styles.captainBadge,
                  {
                    backgroundColor: theme.colors.primarySoft,
                    borderRadius: theme.radius.pill,
                    paddingHorizontal: theme.spacing.xs + 2,
                  },
                ]}
              >
                <AppIcon name="shield" size={11} color={theme.colors.primary} />
                <AppText
                  variant="overline"
                  color={theme.colors.primary}
                  style={styles.captainText}
                >
                  VC
                </AppText>
              </View>
            ) : null}
          </View>
          <View style={[styles.subRow, { gap: theme.spacing.xs }]}>
            {tag ? (
              <View
                style={[
                  styles.roleChip,
                  {
                    backgroundColor: theme.colors.primarySoft,
                    borderRadius: theme.radius.sm,
                    paddingHorizontal: theme.spacing.xs + 1,
                  },
                ]}
              >
                <AppText
                  variant="overline"
                  color={theme.colors.primary}
                  style={styles.roleChipText}
                >
                  {tag}
                </AppText>
              </View>
            ) : null}
            <AppText
              variant="caption"
              color={theme.colors.textSecondary}
              numberOfLines={1}
              style={styles.subText}
            >
              {player.subtitle}
            </AppText>
          </View>
        </View>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Options for ${player.title}`}
        onPress={onMenu}
        style={({ pressed }) => [
          styles.menuButton,
          {
            minWidth: theme.minTouchTarget,
            minHeight: theme.minTouchTarget,
            borderRadius: theme.radius.pill,
            opacity: pressed ? 0.6 : 1,
          },
        ]}
      >
        <AppIcon
          name="more-vertical"
          size={theme.iconSize.md}
          color={theme.colors.textSecondary}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { width: '100%', maxWidth: 720, alignSelf: 'center' },
  stats: { flexDirection: 'row', alignItems: 'center' },
  stat: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  statDivider: { width: 1, alignSelf: 'stretch' },
  statBadge: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressTrack: { height: 6, width: '100%', overflow: 'hidden' },
  progressFill: { height: '100%' },
  sectionBar: {
    flexDirection: 'row',
    // Wraps the hint onto its own line at large text sizes.
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  hintRow: { flexDirection: 'row', alignItems: 'center' },
  row: { flexDirection: 'row', alignItems: 'center' },
  sheetRow: { elevation: 1 },
  squareCorners: { borderRadius: 0 },
  topRounded: { borderTopLeftRadius: 16, borderTopRightRadius: 16 },
  bottomRounded: { borderBottomLeftRadius: 16, borderBottomRightRadius: 16 },
  rowDivider: { borderTopWidth: StyleSheet.hairlineWidth },
  captainRow: { borderLeftWidth: 3.5 },
  activeRow: { borderWidth: 1.5 },
  rowBody: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  nameRow: { flexDirection: 'row', alignItems: 'center' },
  nameText: { flexShrink: 1 },
  subRow: { flexDirection: 'row', alignItems: 'center' },
  subText: { flexShrink: 1 },
  roleChip: { paddingVertical: 1 },
  roleChipText: { fontSize: 10, lineHeight: 13 },
  captainBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 1,
    gap: 3,
  },
  captainText: { fontSize: 10, lineHeight: 13 },
  number: {
    width: NUMBER_SIZE,
    height: NUMBER_SIZE,
    borderRadius: NUMBER_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bold: { fontWeight: '800' },
  flex: { flex: 1 },
  menuButton: { alignItems: 'center', justifyContent: 'center' },
  grip: {
    width: 38,
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
