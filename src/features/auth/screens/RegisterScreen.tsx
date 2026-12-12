import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  registerSchema,
  type RegisterDetails,
  type RegisterFormValues,
} from '../../../domain/auth/authSchemas';
import type { AuthStackScreenProps } from '../../../navigation/types';
import { AppText } from '../../../shared/components/AppText';
import { FormScreen } from '../../../shared/components/FormScreen';
import { FormTextField } from '../../../shared/components/FormTextField';
import { Notice } from '../../../shared/components/Notice';
import { PrimaryButton } from '../../../shared/components/PrimaryButton';
import { TextButton } from '../../../shared/components/TextButton';
import { getErrorMessage } from '../../../shared/utils/apiError';
import { cardSurface } from '../../../theme/surfaces';
import { useTheme } from '../../../theme/ThemeProvider';
import { useRegisterMutation } from '../api/authApi';

type Props = AuthStackScreenProps<'Register'>;

type FieldName = keyof RegisterFormValues;

interface FieldConfig {
  name: FieldName;
  label: string;
  placeholder: string;
  secure?: boolean;
  autoCapitalize?: 'none' | 'words';
  keyboardType?: 'default' | 'email-address';
  autoComplete?:
    | 'given-name'
    | 'family-name'
    | 'username-new'
    | 'email'
    | 'new-password';
}

const FIELDS: readonly FieldConfig[] = [
  {
    name: 'firstName',
    label: 'First name',
    placeholder: 'e.g. Kumar',
    autoCapitalize: 'words',
    autoComplete: 'given-name',
  },
  {
    name: 'lastName',
    label: 'Last name',
    placeholder: 'e.g. Sangakkara',
    autoCapitalize: 'words',
    autoComplete: 'family-name',
  },
  {
    name: 'username',
    label: 'Username',
    placeholder: 'Letters, numbers, . or _',
    autoCapitalize: 'none',
    autoComplete: 'username-new',
  },
  {
    name: 'email',
    label: 'Email',
    placeholder: 'you@example.com',
    autoCapitalize: 'none',
    keyboardType: 'email-address',
    autoComplete: 'email',
  },
  {
    name: 'password',
    label: 'Password',
    placeholder: 'At least 8 characters, a letter and a number',
    secure: true,
    autoCapitalize: 'none',
    autoComplete: 'new-password',
  },
  {
    name: 'confirmPassword',
    label: 'Confirm password',
    placeholder: 'Type your password again',
    secure: true,
    autoCapitalize: 'none',
    autoComplete: 'new-password',
  },
];

export function RegisterScreen({ navigation }: Props) {
  const theme = useTheme();
  const [register] = useRegisterMutation();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues, unknown, RegisterDetails>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = handleSubmit(async details => {
    setSubmitError(null);
    try {
      const created = await register(details).unwrap();
      navigation.popTo('Login', { registeredUsername: created.username });
    } catch (error) {
      setSubmitError(
        getErrorMessage(
          error,
          'Could not create your account. Please try again.',
        ),
      );
    }
  });

  return (
    <FormScreen edges={['bottom', 'left', 'right']} align="top">
      <View
        style={[
          cardSurface(theme, true),
          { padding: theme.spacing.xl, gap: theme.spacing.lg },
        ]}
      >
        <View style={{ gap: theme.spacing.xxs }}>
          <AppText variant="overline" color={theme.colors.primary}>
            NEW ACCOUNT
          </AppText>
          <AppText variant="title" accessibilityRole="header">
            Join PITCH
          </AppText>
          <AppText color={theme.colors.textSecondary}>
            Create an account to save favourites and keep a cricket diary.
          </AppText>
        </View>
        {submitError ? <Notice tone="error" message={submitError} /> : null}

        <View style={{ gap: theme.spacing.md }}>
          {FIELDS.map(field => (
            <Controller
              key={field.name}
              control={control}
              name={field.name}
              render={({ field: { onChange, onBlur, value } }) => (
                <FormTextField
                  label={field.label}
                  placeholder={field.placeholder}
                  secure={field.secure}
                  autoCapitalize={field.autoCapitalize}
                  autoCorrect={false}
                  keyboardType={field.keyboardType}
                  autoComplete={field.autoComplete}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors[field.name]?.message}
                />
              )}
            />
          ))}
        </View>

        <PrimaryButton
          label={isSubmitting ? 'Creating account…' : 'Create account'}
          icon="user-plus"
          loading={isSubmitting}
          onPress={onSubmit}
        />
        <View
          style={[
            styles.footer,
            {
              borderTopColor: theme.colors.border,
              paddingTop: theme.spacing.md,
            },
          ]}
        >
          <AppText color={theme.colors.textSecondary}>
            Already have an account?
          </AppText>
          <TextButton
            label="Sign in"
            disabled={isSubmitting}
            onPress={() => navigation.popTo('Login')}
          />
        </View>
      </View>
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
