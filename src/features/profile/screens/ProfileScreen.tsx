import React, { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { displayName } from '../../../domain/auth/user';
import { AppIcon } from '../../../shared/components/AppIcon';
import { AppText } from '../../../shared/components/AppText';
import { PrimaryButton } from '../../../shared/components/PrimaryButton';
import { Screen } from '../../../shared/components/Screen';
import { useTheme } from '../../../theme/ThemeProvider';
import { selectCurrentUser, signOut } from '../../auth/authSlice';
import { ThemeToggle } from '../../preferences/components/ThemeToggle';

const AVATAR_SIZE = 96;

export function ProfileScreen() {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  const [signingOut, setSigningOut] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  const onLogout = async () => {
    setSigningOut(true);
    // signOut always ends the local session, even if the Keychain call fails.
    await dispatch(signOut());
  };

  if (!user) {
    return null;
  }

  return (
    <Screen edges={['left', 'right']}>
      <View
        style={[
          styles.container,
          { gap: theme.spacing.lg, paddingTop: theme.spacing.lg },
        ]}
      >
        <View
          style={[
            styles.avatar,
            {
              backgroundColor: theme.colors.surfaceMuted,
              borderColor: theme.colors.border,
            },
          ]}
        >
          {user.image && !imageFailed ? (
            <Image
              source={{ uri: user.image }}
              style={styles.avatarImage}
              accessibilityIgnoresInvertColors
              onError={() => setImageFailed(true)}
            />
          ) : (
            <AppIcon
              name="user"
              size={theme.iconSize.xl}
              color={theme.colors.textSecondary}
            />
          )}
        </View>
        <View style={[styles.center, { gap: theme.spacing.xs }]}>
          <AppText variant="title" style={styles.textCenter}>
            {displayName(user)}
          </AppText>
          <AppText color={theme.colors.textSecondary}>@{user.username}</AppText>
        </View>

        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              borderRadius: theme.radius.lg,
              padding: theme.spacing.lg,
              gap: theme.spacing.md,
            },
          ]}
        >
          <View style={[styles.row, { gap: theme.spacing.md }]}>
            <AppIcon name="mail" color={theme.colors.textSecondary} />
            <AppText style={styles.flex}>{user.email}</AppText>
          </View>
          <View style={[styles.row, { gap: theme.spacing.md }]}>
            <AppIcon name="shield" color={theme.colors.textSecondary} />
            <AppText style={styles.flex} color={theme.colors.textSecondary}>
              Signed in securely. Your session is stored in the device keychain.
            </AppText>
          </View>
        </View>

        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              borderRadius: theme.radius.lg,
              paddingHorizontal: theme.spacing.lg,
              paddingVertical: theme.spacing.xs,
            },
          ]}
        >
          <ThemeToggle />
        </View>

        <PrimaryButton
          label={signingOut ? 'Logging out…' : 'Log out'}
          icon="log-out"
          variant="danger"
          loading={signingOut}
          onPress={onLogout}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
  },
  avatar: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    overflow: 'hidden',
  },
  avatarImage: { width: AVATAR_SIZE, height: AVATAR_SIZE },
  center: { alignItems: 'center' },
  textCenter: { textAlign: 'center' },
  card: { borderWidth: 1 },
  row: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
});
