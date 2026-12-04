import { z } from 'zod';

/** The signed-in user as the app sees it (independent of DummyJSON's shape). */
export interface AuthUser {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image?: string;
}

export interface AuthSession {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
}

/** Raw DummyJSON POST /auth/login response (only the fields we use). */
export interface DummyJsonLoginResponse {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image?: string;
  accessToken: string;
  refreshToken: string;
}

export function mapLoginResponse(
  response: DummyJsonLoginResponse,
): AuthSession {
  return {
    accessToken: response.accessToken,
    refreshToken: response.refreshToken,
    user: {
      id: response.id,
      username: response.username,
      email: response.email,
      firstName: response.firstName,
      lastName: response.lastName,
      image: response.image || undefined,
    },
  };
}

/** "First Last", falling back to the username when names are blank. */
export function displayName(
  user: Pick<AuthUser, 'firstName' | 'lastName' | 'username'>,
): string {
  const full = `${user.firstName} ${user.lastName}`.trim();
  return full.length > 0 ? full : user.username;
}

const storedSessionSchema = z.object({
  accessToken: z.string().min(1),
  refreshToken: z.string(),
  user: z.object({
    id: z.number(),
    username: z.string(),
    email: z.string(),
    firstName: z.string(),
    lastName: z.string(),
    image: z.string().optional(),
  }),
});

/** Parses a session read from secure storage; returns null if it is corrupt. */
export function parseStoredSession(raw: string): AuthSession | null {
  try {
    const result = storedSessionSchema.safeParse(JSON.parse(raw));
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}
