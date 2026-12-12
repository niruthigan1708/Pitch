import React, { useRef, useState } from 'react';
import { StatusBar, StyleSheet, View, type TextInput } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAppDispatch } from '../../../app/hooks';
import {
  loginSchema,
  type LoginCredentials,
  type LoginFormValues,
} from '../../../domain/auth/authSchemas';
import type { AuthStackScreenProps } from '../../../navigation/types';
import { AppIcon } from '../../../shared/components/AppIcon';
import { AppText } from '../../../shared/components/AppText';
import { HeroHeader } from '../../../shared/components/HeroHeader';
import { PitchWordmark } from '../../../shared/components/PitchLogo';
import { FormScreen } from '../../../shared/components/FormScreen';
import { FormTextField } from '../../../shared/components/FormTextField';
import { Notice } from '../../../shared/components/Notice';
import { PrimaryButton } from '../../../shared/components/PrimaryButton';
import { TextButton } from '../../../shared/components/TextButton';
import { getErrorMessage } from '../../../shared/utils/apiError';
import { useTheme } from '../../../theme/ThemeProvider';
import { useLoginMutation } from '../api/authApi';
import { signIn } from '../authSlice';

type Props = AuthStackScreenProps<'Login'>;

const LOGO_SIZE = 64;

export function LoginScreen({ navigation, route }: Props) {
  const theme = useTheme();
  const isFocused = useIsFocused();
  const dispatch = useAppDispatch();
  const [login] = useLoginMutation();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const registeredUsername = route.params?.registeredUsername;
  const passwordRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues, unknown, LoginCredentials>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
  });

  const onSubmit = handleSubmit(async credentials => {
    setSubmitError(null);
    try {
      const session = await login(credentials).unwrap();
      await dispatch(signIn(session)).unwrap();
      // RootNavigator switches to the main tabs once auth status is signedIn.
    } catch (error) {
      setSubmitError(
        getErrorMessage(error, 'Could not sign in. Please try again.'),
      );
    }
  });

  return (
    <FormScreen
      header={
        <HeroHeader underStatusBar overlap={theme.spacing.xxl}>
          {isFocused ? <StatusBar barStyle="light-content" /> : null}
          <View
            style={[
              styles.header,
              { gap: theme.spacing.md, paddingTop: theme.spacing.lg },
            ]}
          >
            <PitchWordmark size={LOGO_SIZE} />
            <View
              style={[
                styles.taglinePill,
                {
                  backgroundColor: theme.colors.heroRaised,
                  borderRadius: theme.radius.pill,
                  paddingHorizontal: theme.spacing.md,
                  paddingVertical: theme.spacing.xs,
                },
              ]}
            >
              <AppText variant="caption" color={theme.colors.onHeroMuted}>
                IPL players, teams, grounds & your own XI
              </AppText>
            </View>
          </View>
        </HeroHeader>
      }
    >
      <View style={{ gap: theme.spacing.xxs }}>
        <AppText variant="overline" color={theme.colors.primary}>
          ACCOUNT ACCESS
        </AppText>
        <AppText variant="title" accessibilityRole="header">
          Welcome back
        </AppText>
        <AppText color={theme.colors.textSecondary}>
          Sign in to continue to your cricket companion.
        </AppText>
      </View>

      {registeredUsername ? (
        <Notice
          tone="success"
          message={`Account "${registeredUsername}" created. DummyJSON is a demo service and does not save new accounts, so sign in with a demo account (for example emilys / emilyspass).`}
        />
      ) : null}
      {submitError ? <Notice tone="error" message={submitError} /> : null}

      <Controller
        control={control}
        name="username"
        render={({ field: { onChange, onBlur, value } }) => (
          <FormTextField
            label="Username"
            placeholder="e.g. emilys"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="username"
            textContentType="username"
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={() => passwordRef.current?.focus()}
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.username?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="password"
        render={({ field: { onChange, onBlur, value } }) => (
          <FormTextField
            label="Password"
            placeholder="Your password"
            secure
            inputRef={passwordRef}
            autoCapitalize="none"
            autoComplete="password"
            textContentType="password"
            returnKeyType="go"
            onSubmitEditing={() => onSubmit()}
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.password?.message}
          />
        )}
      />

      <PrimaryButton
        label={isSubmitting ? 'Signing in…' : 'Sign in'}
        icon="log-in"
        loading={isSubmitting}
        onPress={onSubmit}
      />
      <View
        style={[
          styles.demoChip,
          {
            backgroundColor: theme.colors.surfaceMuted,
            borderColor: theme.colors.border,
            borderRadius: theme.radius.md,
            paddingHorizontal: theme.spacing.md,
            paddingVertical: theme.spacing.sm,
            gap: theme.spacing.sm,
          },
        ]}
      >
        <AppIcon name="key" size={14} color={theme.colors.textSecondary} />
        <AppText variant="caption" color={theme.colors.textSecondary}>
          Demo account: emilys / emilyspass
        </AppText>
      </View>
      <View
        style={[
          styles.footer,
          {
            borderTopColor: theme.colors.border,
            paddingTop: theme.spacing.md,
          },
        ]}
      >
        <AppText color={theme.colors.textSecondary}>New to PITCH?</AppText>
        <TextButton
          label="Create account"
          disabled={isSubmitting}
          onPress={() => navigation.navigate('Register')}
        />
      </View>
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: 'center' },
  taglinePill: {
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
  },
  demoChip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
