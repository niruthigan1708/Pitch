import React, { useState } from 'react';
import { Image, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { displayName } from '../../../domain/auth/user';
import { AppIcon } from '../../../shared/components/AppIcon';
import { AppText } from '../../../shared/components/AppText';
import { PrimaryButton } from '../../../shared/components/PrimaryButton';
import { cardSurface } from '../../../theme/surfaces';
import { useTheme } from '../../../theme/ThemeProvider';
import { selectCurrentUser, signOut } from '../../auth/authSlice';
import { ThemeToggle } from '../../preferences/components/ThemeToggle';

const AVATAR_SIZE = 88;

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
    <SafeAreaView
      edges={['left', 'right']}
      style={[styles.root, { backgroundColor: theme.colors.background }]}
    >
      <ScrollView
        contentContainerStyle={[
          styles.container,
          { padding: theme.spacing.lg, gap: theme.spacing.lg },
        ]}
      >
        <View
          style={[
            cardSurface(theme),
            styles.profileCard,
            { padding: theme.spacing.xl, gap: theme.spacing.md },
          ]}
        >
          <View
            style={[
              styles.avatar,
              {
                backgroundColor: theme.colors.surfaceMuted,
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
                size={theme.iconSize.lg}
                color={theme.colors.textSecondary}
              />
            )}
          </View>
          <View style={[styles.center, { gap: theme.spacing.xs }]}>
            <AppText variant="title" style={styles.textCenter}>
              {displayName(user)}
            </AppText>
            <View
              style={{
                backgroundColor: theme.colors.surfaceMuted,
                borderRadius: theme.radius.pill,
                paddingHorizontal: theme.spacing.md,
                paddingVertical: theme.spacing.xs,
              }}
            >
              <AppText variant="caption" color={theme.colors.textSecondary}>
                @{user.username}
              </AppText>
            </View>
          </View>
        </View>

        <View style={{ gap: theme.spacing.sm }}>
          <AppText
            variant="overline"
            color={theme.colors.textMuted}
            style={{ paddingHorizontal: theme.spacing.xs }}
          >
            ACCOUNT
          </AppText>
          <View style={cardSurface(theme)}>
            <View
              style={[
                styles.row,
                {
                  padding: theme.spacing.lg,
                  gap: theme.spacing.md,
                },
              ]}
            >
              <View
                style={[
                  styles.iconBadge,
                  {
                    backgroundColor: theme.colors.primarySoft,
                    borderRadius: theme.radius.sm,
                  },
                ]}
              >
                <AppIcon
                  name="mail"
                  size={theme.iconSize.sm}
                  color={theme.colors.primary}
                />
              </View>
              <View style={styles.flex}>
                <AppText variant="caption" color={theme.colors.textMuted}>
                  Email
                </AppText>
                <AppText style={styles.valueText}>{user.email}</AppText>
              </View>
            </View>
            <View
              style={[
                styles.row,
                styles.rowDivider,
                {
                  borderTopColor: theme.colors.border,
                  padding: theme.spacing.lg,
                  gap: theme.spacing.md,
                },
              ]}
            >
              <View
                style={[
                  styles.iconBadge,
                  {
                    backgroundColor: theme.colors.surfaceMuted,
                    borderRadius: theme.radius.sm,
                  },
                ]}
              >
                <AppIcon
                  name="shield"
                  size={theme.iconSize.sm}
                  color={theme.colors.textSecondary}
                />
              </View>
              <View style={styles.flex}>
                <AppText variant="caption" color={theme.colors.textMuted}>
                  Security
                </AppText>
                <AppText color={theme.colors.textSecondary}>
                  Signed in securely. Your session is stored in the device
                  keychain.
                </AppText>
              </View>
            </View>
          </View>
        </View>

        <View style={{ gap: theme.spacing.sm }}>
          <AppText
            variant="overline"
            color={theme.colors.textMuted}
            style={{ paddingHorizontal: theme.spacing.xs }}
          >
            PREFERENCES
          </AppText>
          <View
            style={[
              cardSurface(theme),
              {
                paddingHorizontal: theme.spacing.lg,
                paddingVertical: theme.spacing.sm,
              },
            ]}
          >
            <ThemeToggle />
          </View>
        </View>

        <View style={{ paddingTop: theme.spacing.xs, gap: theme.spacing.md }}>
          <PrimaryButton
            label={signingOut ? 'Logging out…' : 'Log out'}
            icon="log-out"
            variant="danger"
            loading={signingOut}
            onPress={onLogout}
          />
          <AppText
            variant="caption"
            color={theme.colors.textMuted}
            style={styles.textCenter}
          >
            PITCH · IPL Companion
          </AppText>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  container: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 540,
    alignSelf: 'center',
  },
  profileCard: { alignItems: 'center' },
  avatar: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImage: { width: AVATAR_SIZE, height: AVATAR_SIZE },
  center: { alignItems: 'center' },
  textCenter: { textAlign: 'center' },
  row: { flexDirection: 'row', alignItems: 'center' },
  rowDivider: { borderTopWidth: StyleSheet.hairlineWidth },
  iconBadge: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  valueText: { fontWeight: '600' },
  flex: { flex: 1 },
});
