import { SPORTSDB_API_KEY } from '@env';

/**
 * Typed access to build-time configuration from .env.
 * If the key is missing, API calls fail and the app falls back to
 * cached or bundled seed data instead of crashing.
 */
const sportsDbApiKey = SPORTSDB_API_KEY?.trim() ?? '';

if (__DEV__ && sportsDbApiKey.length === 0) {
  console.warn(
    'SPORTSDB_API_KEY is missing. Copy .env.example to .env, then restart Metro with --reset-cache.',
  );
}

export const env = {
  sportsDbApiKey,
} as const;
