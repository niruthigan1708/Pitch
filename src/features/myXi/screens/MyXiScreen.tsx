import React, { useCallback, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { XI_SIZE, type XiPlayer } from '../../../domain/myXi/myXi';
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
  selectXiSummary,
  xiCaptainSet,
  xiPlayerMoved,
  xiPlayerRemoved,
} from '../myXiSlice';

type Props = MyXiStackScreenProps<'MyXiList'>;

const PHOTO_SIZE = 52;
const NUMBER_SIZE = 28;

/**
 * The user's XI in batting order. Drag a row by its grip to move it anywhere
 * in the order. Each row also has a ⋮ menu to make captain, move up or down
 * (for screen readers), swap for another player, view details or remove.
 */
export function MyXiScreen({ navigation }: Props) {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const xi = useAppSelector(selectMyXi);
  const summary = useAppSelector(selectXiSummary);
  const [menuFor, setMenuFor] = useState<XiPlayer | null>(null);

  const pickPlayers = () => navigation.navigate('MyXiPicker', {});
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
        handle={handle}
        isCaptain={xi.captainId === item.id}
        onOpen={() =>
          navigation.navigate('Details', { id: item.id, kind: 'player' })
        }
        onMenu={() => setMenuFor(item)}
      />
    ),
    [xi.captainId, navigation],
  );

  const menuActions = (player: XiPlayer): SheetAction[] => {
    const index = xi.players.findIndex(p => p.id === player.id);
    const isCaptain = xi.captainId === player.id;
    return [
      {
        label: isCaptain ? 'Remove as captain' : 'Make captain',
        icon: 'award',
        onPress: () => dispatch(xiCaptainSet(isCaptain ? null : player.id)),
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
        gap={theme.spacing.sm}
        contentContainerStyle={[styles.content, { padding: theme.spacing.lg }]}
        header={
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
                label="Countries"
                value={String(summary.countries)}
              />
            </View>
            <Notice
              tone={summary.complete ? 'success' : 'info'}
              message={summary.status}
              actionLabel={summary.count < XI_SIZE ? 'Add players' : undefined}
              onAction={summary.count < XI_SIZE ? pickPlayers : undefined}
            />
            <AppText variant="caption" color={theme.colors.textSecondary}>
              Drag a player by the grip to change the order. Tap ⋮ to choose the
              captain or swap a player out.
            </AppText>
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
      style={[
        styles.stat,
        cardSurface(theme),
        { padding: theme.spacing.md, gap: theme.spacing.md },
      ]}
    >
      <AppIcon
        name={icon}
        size={theme.iconSize.md}
        color={theme.colors.primary}
      />
      <View>
        <AppText variant="subtitle">{value}</AppText>
        <AppText variant="caption" color={theme.colors.textSecondary}>
          {label}
        </AppText>
      </View>
    </View>
  );
}

interface XiRowProps {
  player: XiPlayer;
  number: number;
  isCaptain: boolean;
  handle: DragHandle;
  onOpen: () => void;
  onMenu: () => void;
}

function XiRow({
  player,
  number,
  isCaptain,
  handle,
  onOpen,
  onMenu,
}: XiRowProps) {
  const theme = useTheme();

  return (
    <View
      style={[
        styles.row,
        cardSurface(theme),
        isCaptain
          ? [styles.captainRow, { borderColor: theme.colors.highlight }]
          : null,
        handle.active ? { borderColor: theme.colors.primary } : null,
        { paddingRight: theme.spacing.xs },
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
          size={theme.iconSize.md}
          color={handle.active ? theme.colors.primary : theme.colors.textMuted}
        />
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${number}. ${player.title}${
          isCaptain ? ', captain' : ''
        }`}
        accessibilityHint="Opens player details"
        onPress={onOpen}
        style={({ pressed }) => [
          styles.rowBody,
          {
            paddingVertical: theme.spacing.md,
            paddingRight: theme.spacing.sm,
            gap: theme.spacing.md,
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
          {isCaptain ? (
            <AppText variant="overline" color={theme.colors.primary}>
              CAPTAIN
            </AppText>
          ) : null}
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
  stats: { flexDirection: 'row' },
  stat: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  row: { flexDirection: 'row', alignItems: 'center' },
  captainRow: { borderWidth: 2 },
  rowBody: { flex: 1, flexDirection: 'row', alignItems: 'center' },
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
    width: 44,
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
