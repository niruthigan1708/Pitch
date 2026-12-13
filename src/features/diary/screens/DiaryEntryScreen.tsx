import React, { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import {
  DIARY_TEXT_MAX,
  diaryEntrySchema,
  type DiaryEntryValues,
} from '../../../domain/diary/diary';
import {
  cameraPermissionMessage,
  type CameraPermission,
  type PickOutcome,
} from '../../../domain/diary/photoPicking';
import {
  favouriteKey,
  findFavourite,
} from '../../../domain/favourites/favourites';
import type { DiaryEntryParams } from '../../../navigation/types';
import { AppIcon } from '../../../shared/components/AppIcon';
import { AppText } from '../../../shared/components/AppText';
import { FormScreen } from '../../../shared/components/FormScreen';
import { FormTextField } from '../../../shared/components/FormTextField';
import { LocalPhoto } from '../../../shared/components/LocalPhoto';
import { Notice } from '../../../shared/components/Notice';
import { PrimaryButton } from '../../../shared/components/PrimaryButton';
import { StatusView } from '../../../shared/components/StatusView';
import { cardSurface } from '../../../theme/surfaces';
import { useTheme } from '../../../theme/ThemeProvider';
import { selectDiaryEntry } from '../diarySlice';
import {
  deleteDiaryEntry,
  saveDiaryEntry,
  type PhotoChange,
} from '../diaryThunks';
import {
  chooseFromGallery,
  openAppSettings,
  takePhoto,
} from '../services/photoPicker';
import { photoUri } from '../services/photoStorage';
import {
  clampToToday,
  toIsoDay,
  type IsoDay,
} from '../../../domain/diary/diaryDate';
import { DatePickerField } from '../../../shared/components/DatePickerField';

/** Shared by the Home, Favourites and My XI stacks: only { id, kind, entryId?, draft? }. */
interface DiaryEntryScreenProps {
  route: { params: DiaryEntryParams };
  navigation: { goBack: () => void };
}

type CameraIssue = Exclude<CameraPermission, 'granted'>;

export function DiaryEntryScreen({ route, navigation }: DiaryEntryScreenProps) {
  const { id, kind, entryId, draft } = route.params;
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const favourite = useAppSelector(state =>
    findFavourite(state.favourites, kind, id),
  );
  const entry = useAppSelector(state => selectDiaryEntry(state, entryId));

  const [photoChange, setPhotoChange] = useState<PhotoChange>({ type: 'keep' });
  const [cameraIssue, setCameraIssue] = useState<CameraIssue | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // Today is fixed when the screen opens; entries cannot be dated later.
  const [today] = useState(() => toIsoDay(Date.now()));
  // A new entry can start from a draft (e.g. a match), never dated later than today.
  const [date, setDate] = useState<IsoDay>(
    () => entry?.date ?? (draft ? clampToToday(draft.date, Date.now()) : today),
  );

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<DiaryEntryValues>({
    resolver: zodResolver(diaryEntrySchema),
    defaultValues: { text: entry?.text ?? draft?.text ?? '' },
  });

  if (!favourite) {
    return (
      <StatusView
        icon="heart"
        title="Not a favourite any more"
        message="Diary entries belong to favourites. Add this item to your favourites again to write about it."
        actionLabel="Go back"
        actionIcon="arrow-left"
        onAction={navigation.goBack}
      />
    );
  }
  if (entryId && !entry) {
    return (
      <StatusView
        icon="file-text"
        title="Entry not found"
        message="This diary entry has been deleted."
        actionLabel="Go back"
        actionIcon="arrow-left"
        onAction={navigation.goBack}
      />
    );
  }

  const previewUri =
    photoChange.type === 'replace'
      ? photoChange.sourceUri
      : photoChange.type === 'keep' && entry?.photo
      ? photoUri(entry.photo)
      : undefined;

  const handleOutcome = (outcome: PickOutcome) => {
    switch (outcome.type) {
      case 'picked':
        setPhotoChange({ type: 'replace', sourceUri: outcome.uri });
        setCameraIssue(null);
        setPhotoError(null);
        break;
      case 'cancelled':
        break; // closing the picker is not an error
      case 'permission':
        setCameraIssue(outcome.permission);
        break;
      case 'error':
        setPhotoError(outcome.message);
        break;
    }
  };

  const onTakePhoto = async () => {
    setPhotoError(null);
    handleOutcome(await takePhoto());
  };
  // The gallery needs no camera permission, so it always stays available.
  const onChooseFromGallery = async () => {
    setPhotoError(null);
    handleOutcome(await chooseFromGallery());
  };

  const onSave = handleSubmit(async values => {
    setBusy(true);
    setSaveError(null);
    try {
      await dispatch(
        saveDiaryEntry({
          itemKey: favouriteKey(kind, id),
          entryId,
          text: values.text,
          date,
          photoChange,
        }),
      ).unwrap();
      navigation.goBack();
    } catch {
      setSaveError("Couldn't save this entry. Please try again.");
      setBusy(false);
    }
  });

  const onDelete = () => {
    if (!entryId) {
      return;
    }
    Alert.alert(
      'Delete this entry?',
      'The entry and its photo will be deleted. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setBusy(true);
            await dispatch(deleteDiaryEntry(entryId));
            navigation.goBack();
          },
        },
      ],
    );
  };

  const issue = cameraIssue ? cameraPermissionMessage(cameraIssue) : null;
  const issueAction = issue
    ? {
        retry: { label: 'Try again', onPress: onTakePhoto },
        settings: { label: 'Open settings', onPress: () => openAppSettings() },
        gallery: { label: 'Gallery', onPress: onChooseFromGallery },
      }[issue.action]
    : null;

  return (
    <FormScreen edges={['left', 'right', 'bottom']} align="top">
      <View
        style={[
          cardSurface(theme),
          styles.subjectCard,
          { padding: theme.spacing.md, gap: theme.spacing.md },
        ]}
      >
        <View
          style={[
            styles.subjectBadge,
            {
              backgroundColor: theme.colors.primarySoft,
              borderRadius: theme.radius.sm,
            },
          ]}
        >
          <AppIcon
            name="book-open"
            size={theme.iconSize.sm}
            color={theme.colors.primary}
          />
        </View>
        <View style={styles.flex}>
          <AppText variant="overline" color={theme.colors.textMuted}>
            DIARY ENTRY FOR
          </AppText>
          <AppText variant="subtitle" numberOfLines={1}>
            {favourite.title}
          </AppText>
        </View>
      </View>

      {saveError ? <Notice tone="error" message={saveError} /> : null}

      <View
        style={[
          cardSurface(theme),
          { padding: theme.spacing.lg, gap: theme.spacing.lg },
        ]}
      >
        <DatePickerField
          label="Date"
          value={date}
          onChange={setDate}
          maxDay={today}
          disabled={busy}
        />

        <Controller
          control={control}
          name="text"
          render={({ field: { onChange, onBlur, value } }) => (
            <FormTextField
              label="Entry"
              placeholder="What happened? What did you think?"
              multiline
              textAlignVertical="top"
              maxLength={DIARY_TEXT_MAX}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.text?.message}
            />
          )}
        />
      </View>

      <View
        style={[
          cardSurface(theme),
          { padding: theme.spacing.lg, gap: theme.spacing.md },
        ]}
      >
        <AppText
          variant="overline"
          color={theme.colors.textMuted}
          accessibilityRole="header"
        >
          PHOTO (OPTIONAL)
        </AppText>
        {previewUri ? (
          <LocalPhoto uri={previewUri} accessibilityLabel="Selected photo" />
        ) : (
          <View
            style={[
              styles.photoEmpty,
              {
                backgroundColor: theme.colors.surfaceMuted,
                borderColor: theme.colors.border,
                borderRadius: theme.radius.md,
                paddingVertical: theme.spacing.lg,
                gap: theme.spacing.xs,
              },
            ]}
          >
            <AppIcon
              name="image"
              size={theme.iconSize.md}
              color={theme.colors.textMuted}
            />
            <AppText variant="caption" color={theme.colors.textSecondary}>
              Attach a photo from your camera or gallery
            </AppText>
          </View>
        )}
        {issue && issueAction ? (
          <Notice
            tone="warning"
            icon={cameraIssue === 'unavailable' ? 'camera-off' : 'lock'}
            message={`${issue.title}. ${issue.message}`}
            actionLabel={issueAction.label}
            onAction={issueAction.onPress}
          />
        ) : null}
        {photoError ? <Notice tone="error" message={photoError} /> : null}
        <View style={[styles.row, { gap: theme.spacing.sm }]}>
          <View style={styles.flex}>
            <PrimaryButton
              label="Camera"
              icon="camera"
              variant="outline"
              disabled={busy}
              onPress={onTakePhoto}
            />
          </View>
          <View style={styles.flex}>
            <PrimaryButton
              label="Gallery"
              icon="image"
              variant="outline"
              disabled={busy}
              onPress={onChooseFromGallery}
            />
          </View>
        </View>
        {previewUri ? (
          <PrimaryButton
            label="Remove photo"
            icon="x"
            variant="outline"
            disabled={busy}
            onPress={() => setPhotoChange({ type: 'remove' })}
          />
        ) : null}
      </View>

      <PrimaryButton
        label={busy ? 'Saving…' : entryId ? 'Save changes' : 'Save entry'}
        icon="check"
        loading={busy}
        onPress={onSave}
      />
      {entryId ? (
        <PrimaryButton
          label="Delete entry"
          icon="trash-2"
          variant="danger"
          disabled={busy}
          onPress={onDelete}
        />
      ) : null}
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  subjectCard: { flexDirection: 'row', alignItems: 'center' },
  subjectBadge: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoEmpty: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  row: { flexDirection: 'row' },
  flex: { flex: 1 },
});
