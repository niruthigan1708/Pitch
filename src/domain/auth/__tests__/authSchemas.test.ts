import { loginSchema, registerSchema } from '../authSchemas';

function firstErrors(result: {
  success: boolean;
  error?: { issues: { path: PropertyKey[]; message: string }[] };
}) {
  const errors: Record<string, string> = {};
  for (const issue of result.error?.issues ?? []) {
    const key = String(issue.path[0]);
    errors[key] ??= issue.message;
  }
  return errors;
}

describe('loginSchema', () => {
  it('accepts valid credentials and trims the username', () => {
    const result = loginSchema.safeParse({
      username: '  emilys ',
      password: 'emilyspass',
    });
    expect(result.success).toBe(true);
    expect(result.data?.username).toBe('emilys');
  });

  it('reports "required" before length rules for empty fields', () => {
    const errors = firstErrors(
      loginSchema.safeParse({ username: '', password: '' }),
    );
    expect(errors).toEqual({
      username: 'Username is required',
      password: 'Password is required',
    });
  });

  it('rejects short passwords and usernames with spaces or symbols', () => {
    const errors = firstErrors(
      loginSchema.safeParse({ username: 'emily s!', password: '123' }),
    );
    expect(errors.username).toBe(
      'Use only letters, numbers, dots or underscores',
    );
    expect(errors.password).toBe('Password must be at least 6 characters');
  });
});

describe('registerSchema', () => {
  const valid = {
    firstName: 'Kumar',
    lastName: 'Sangakkara',
    username: 'kumar_s',
    email: 'kumar@example.com',
    password: 'Cricket123',
    confirmPassword: 'Cricket123',
  };

  it('accepts a complete, valid registration', () => {
    expect(registerSchema.safeParse(valid).success).toBe(true);
  });

  it('flags mismatched password confirmation on confirmPassword', () => {
    const errors = firstErrors(
      registerSchema.safeParse({ ...valid, confirmPassword: 'Cricket124' }),
    );
    expect(errors).toEqual({ confirmPassword: 'Passwords do not match' });
  });

  it('rejects an invalid email and a weak password', () => {
    const errors = firstErrors(
      registerSchema.safeParse({
        ...valid,
        email: 'not-an-email',
        password: 'onlyletters',
        confirmPassword: 'onlyletters',
      }),
    );
    expect(errors.email).toBe('Enter a valid email address');
    expect(errors.password).toBe('Password must include a number');
  });

  it('requires names and rejects digits in names', () => {
    const errors = firstErrors(
      registerSchema.safeParse({ ...valid, firstName: ' ', lastName: 'R2D2' }),
    );
    expect(errors.firstName).toBe('First name is required');
    expect(errors.lastName).toBe(
      'Last name can only contain letters, spaces, hyphens or apostrophes',
    );
  });
});
