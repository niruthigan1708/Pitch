import React, { useRef, useState } from 'react';
import { StyleSheet, View, type TextInput } from 'react-native';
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

export function LoginScreen({ navigation, route }: Props) {
  const theme = useTheme();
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
    <FormScreen>
      <View style={[styles.header, { gap: theme.spacing.sm }]}>
        <AppIcon
          name="target"
          size={theme.iconSize.xl}
          color={theme.colors.primary}
        />
        <AppText variant="display" color={theme.colors.primary}>
          PITCH
        </AppText>
        <AppText color={theme.colors.textSecondary} style={styles.center}>
          Sign in to discover cricket players, teams and grounds.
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
      <AppText
        variant="caption"
        color={theme.colors.textMuted}
        style={styles.center}
      >
        Demo account: emilys / emilyspass
      </AppText>
      <View style={styles.footer}>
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
  center: { textAlign: 'center' },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
});
