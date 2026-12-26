import { z } from 'zod';

const blankToUndefined = (value) => (value === '' ? undefined : value);
const int = (fallback, min, max) => z.preprocess(
  blankToUndefined,
  z.coerce.number().int().min(min).max(max).default(fallback),
);

const envSchema = z.object({
  NODE_ENV: z.preprocess(blankToUndefined, z.enum(['development', 'production', 'test']).default('development')),
  PORT: int(5000, 0, 65535),
  RAPIDAPI_KEY: z.string().trim().min(1, 'is required'),
  YOUTUBE_RAPIDAPI_KEY: z.preprocess(blankToUndefined, z.string().trim().optional()),
  CORS_ORIGINS: z.string().default('').transform((value) => value
    .split(',')
    .map((origin) => origin.trim().replace(/\/$/, ''))
    .filter(Boolean)),
  TRUST_PROXY: int(0, 0, 10),
  EXERCISE_CACHE_TTL_SECONDS: int(0, 0, 30 * 86400),
  VIDEO_CACHE_TTL_SECONDS: int(21600, 0, 30 * 86400),
  CACHE_MAX_MB: int(50, 1, 1024),
  UPSTREAM_DAILY_LIMIT: int(1000, 0, 10_000_000),
  UPSTREAM_TIMEOUT_MS: int(8000, 500, 60_000),
  IMAGE_RESOLUTION: z.preprocess(blankToUndefined, z.enum(['180', '360', '720', '1080']).default('180')),
});

/** Validates the environment. Error messages name variables, never values. */
export function loadConfig(env = process.env) {
  const result = envSchema.safeParse(env);
  if (!result.success) {
    const problems = result.error.issues.map(({ path, code, message }) => (
      `  ${path.join('.')}: ${env[path[0]] === undefined ? 'is required' : message || code}`
    ));
    throw new Error(`Invalid environment:\n${problems.join('\n')}`);
  }
  return result.data;
}
