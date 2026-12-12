import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import {
  compareMonths,
  formatDay,
  monthGrid,
  monthOf,
  monthTitle,
  shiftMonth,
  WEEKDAY_LABELS,
  type IsoDay,
  type MonthRef,
} from '../../domain/diary/diaryDate';
import { cardSurface } from '../../theme/surfaces';
import { useTheme } from '../../theme/ThemeProvider';
import { AppIcon, type FeatherIconName } from './AppIcon';
import { AppText } from './AppText';
import { TextButton } from './TextButton';

interface DatePickerFieldProps {
  label: string;
  value: IsoDay;
  onChange: (day: IsoDay) => void;
  /** Latest day that can be picked (today for diary entries). */
  maxDay: IsoDay;
  disabled?: boolean;
}

/**
 * A field showing the chosen day; tapping it opens a month calendar.
 * Built from plain views (no native date picker), so it follows the theme.
 */
export function DatePickerField({
  label,
  value,
  onChange,
  maxDay,
  disabled = false,
}: DatePickerFieldProps) {
  const theme = useTheme();
  const [open, setOpen] = useState(false);

  return (
    <View style={{ gap: theme.spacing.xs }}>
      <AppText
        variant="caption"
        color={theme.colors.textSecondary}
        style={styles.label}
      >
        {label}
      </AppText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${formatDay(value)}`}
        accessibilityHint="Opens a calendar to change the date"
        disabled={disabled}
        onPress={() => setOpen(true)}
        style={({ pressed }) => [
          styles.field,
          {
            minHeight: theme.minTouchTarget,
            borderRadius: theme.radius.md,
            borderColor: theme.colors.border,
            backgroundColor: theme.colors.surfaceMuted,
            paddingHorizontal: theme.spacing.md,
            gap: theme.spacing.sm,
            opacity: pressed || disabled ? 0.7 : 1,
          },
        ]}
      >
        <AppIcon
          name="calendar"
          size={theme.iconSize.sm}
          color={theme.colors.primary}
        />
        <AppText style={styles.flex}>{formatDay(value)}</AppText>
        <View
          style={[
            styles.changePill,
            {
              backgroundColor: theme.colors.surface,
              borderRadius: theme.radius.sm,
              borderColor: theme.colors.border,
              paddingHorizontal: theme.spacing.sm,
              paddingVertical: theme.spacing.xs,
            },
          ]}
        >
          <AppText
            variant="caption"
            color={theme.colors.primary}
            style={styles.bold}
          >
            Change
          </AppText>
        </View>
      </Pressable>
      {open ? (
        <CalendarModal
          value={value}
          maxDay={maxDay}
          onClose={() => setOpen(false)}
          onPick={day => {
            onChange(day);
            setOpen(false);
          }}
        />
      ) : null}
    </View>
  );
}

interface CalendarModalProps {
  value: IsoDay;
  maxDay: IsoDay;
  onPick: (day: IsoDay) => void;
  onClose: () => void;
}

function CalendarModal({ value, maxDay, onPick, onClose }: CalendarModalProps) {
  const theme = useTheme();
  const [month, setMonth] = useState<MonthRef>(monthOf(value));
  const canGoForward = compareMonths(month, monthOf(maxDay)) < 0;

  return (
    <Modal transparent animationType="fade" onRequestClose={onClose}>
      <Pressable
        accessibilityLabel="Close calendar"
        onPress={onClose}
        style={[styles.backdrop, { backgroundColor: theme.colors.backdrop }]}
      >
        {/* Inner Pressable stops taps on the card from closing the modal. */}
        <Pressable
          accessibilityViewIsModal
          onPress={() => undefined}
          style={[
            styles.card,
            cardSurface(theme, true),
            { padding: theme.spacing.lg, gap: theme.spacing.md },
          ]}
        >
          <View style={styles.monthRow}>
            <NavButton
              icon="chevron-left"
              label="Previous month"
              onPress={() => setMonth(shiftMonth(month, -1))}
            />
            <AppText
              variant="subtitle"
              accessibilityRole="header"
              accessibilityLiveRegion="polite"
              style={styles.monthTitle}
            >
              {monthTitle(month)}
            </AppText>
            <NavButton
              icon="chevron-right"
              label="Next month"
              disabled={!canGoForward}
              onPress={() => setMonth(shiftMonth(month, 1))}
            />
          </View>

          <View style={styles.week}>
            {WEEKDAY_LABELS.map(day => (
              <AppText
                key={day}
                variant="caption"
                color={theme.colors.textSecondary}
                style={styles.weekday}
                importantForAccessibility="no"
              >
                {day}
              </AppText>
            ))}
          </View>

          {monthGrid(month).map((week, row) => (
            <View key={row} style={styles.week}>
              {week.map((day, col) =>
                day ? (
                  <DayCell
                    key={day}
                    day={day}
                    selected={day === value}
                    isToday={day === maxDay}
                    disabled={day > maxDay}
                    onPick={onPick}
                  />
                ) : (
                  <View key={`blank-${col}`} style={styles.cell} />
                ),
              )}
            </View>
          ))}

          <View style={[styles.footer, { gap: theme.spacing.md }]}>
            <TextButton label="Today" onPress={() => onPick(maxDay)} />
            <TextButton label="Cancel" onPress={onClose} />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

interface DayCellProps {
  day: IsoDay;
  selected: boolean;
  isToday: boolean;
  disabled: boolean;
  onPick: (day: IsoDay) => void;
}

function DayCell({ day, selected, isToday, disabled, onPick }: DayCellProps) {
  const theme = useTheme();
  const dateNumber = Number(day.slice(8));
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${formatDay(day)}${isToday ? ', today' : ''}`}
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={() => onPick(day)}
      style={({ pressed }) => [
        styles.cell,
        {
          minHeight: theme.minTouchTarget,
          borderRadius: theme.radius.pill,
          backgroundColor: selected ? theme.colors.primary : 'transparent',
          borderWidth: isToday && !selected ? 1.5 : 0,
          borderColor: theme.colors.primary,
          opacity: pressed ? 0.6 : 1,
        },
      ]}
    >
      <AppText
        color={
          selected
            ? theme.colors.onPrimary
            : disabled
            ? theme.colors.textMuted
            : theme.colors.textPrimary
        }
        style={selected ? styles.bold : undefined}
      >
        {dateNumber}
      </AppText>
    </Pressable>
  );
}

function NavButton({
  icon,
  label,
  disabled = false,
  onPress,
}: {
  icon: FeatherIconName;
  label: string;
  disabled?: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.nav,
        {
          minWidth: theme.minTouchTarget,
          minHeight: theme.minTouchTarget,
          opacity: disabled ? 0.3 : pressed ? 0.6 : 1,
        },
      ]}
    >
      <AppIcon name={icon} color={theme.colors.textPrimary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  label: { fontWeight: '700' },
  field: { flexDirection: 'row', alignItems: 'center', borderWidth: 1 },
  flex: { flex: 1 },
  backdrop: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  card: { width: '92%', maxWidth: 420 },
  monthRow: { flexDirection: 'row', alignItems: 'center' },
  monthTitle: { flex: 1, textAlign: 'center' },
  week: { flexDirection: 'row' },
  weekday: { flex: 1, textAlign: 'center' },
  cell: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  bold: { fontWeight: '700' },
  changePill: { borderWidth: 1 },
  nav: { alignItems: 'center', justifyContent: 'center' },
  footer: { flexDirection: 'row', justifyContent: 'flex-end' },
});
