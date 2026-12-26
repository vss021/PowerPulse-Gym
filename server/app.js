import { existsSync } from 'node:fs';
import path from 'node:path';
import compression from 'compression';
import cors from 'cors';
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
import { createCache } from './lib/cache.js';
import { ApiError, createErrorHandler, notFound } from './lib/errors.js';
import { createDailyBudget, createUpstream } from './lib/upstream.js';
import { createExerciseRouter } from './exercises/exercises.routes.js';
import { createExerciseService } from './exercises/exercises.service.js';
import { createVideoRouter } from './videos/videos.routes.js';

const EXERCISE_HOST = 'exercisedb.p.rapidapi.com';
const YOUTUBE_HOST = 'youtube-search-and-download.p.rapidapi.com';

const perMinute = (limit) => rateLimit({
  windowMs: 60_000,
  limit,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: (req, res, next) => next(
    new ApiError(429, 'RATE_LIMITED', 'You are going a bit fast. Please wait a minute and try again.'),
  ),
});

/**
 * Builds the app without listening. `fetch` and `logger` are injectable so
 * tests never reach the real, billable API.
 */
export function createApp({
  config,
  fetch = globalThis.fetch,
  logger = console,
  clientDir,
  dataLimit = 90,
  imageLimit = 240,
}) {
  const cache = createCache({ maxBytes: config.CACHE_MAX_MB * 1024 * 1024 });
  const budget = createDailyBudget({ limit: config.UPSTREAM_DAILY_LIMIT });
  const upstreamFor = (host, apiKey, ttlSeconds) => createUpstream({
    host, apiKey, cache, budget, fetch, ttlMs: ttlSeconds * 1000, timeoutMs: config.UPSTREAM_TIMEOUT_MS,
  });
  const exerciseTtl = config.EXERCISE_CACHE_TTL_SECONDS;
  const limits = { data: perMinute(dataLimit), images: perMinute(imageLimit) };

  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', config.TRUST_PROXY);

  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        'img-src': ["'self'", 'data:', 'https://i.ytimg.com'],
        // Emotion (MUI) injects <style> tags at runtime.
        'style-src': ["'self'", "'unsafe-inline'"],
        'font-src': ["'self'", 'data:'],
        'upgrade-insecure-requests': null,
      },
    },
    // YouTube links should still see which site they were opened from.
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  }));
  app.use(compression());

  app.get('/health', (req, res) => {
    res.set('Cache-Control', 'no-store').json({ data: { status: 'ok' } });
  });

  const api = express.Router();
  api.use(cors({ origin: config.CORS_ORIGINS, methods: ['GET'], maxAge: 600 }));
  api.use('/exercises', createExerciseRouter({
    service: createExerciseService({
      upstream: upstreamFor(EXERCISE_HOST, config.RAPIDAPI_KEY, exerciseTtl),
      imageResolution: config.IMAGE_RESOLUTION,
    }),
    limits,
    imageCacheControl: exerciseTtl > 0 ? `public, max-age=${exerciseTtl}` : 'no-store',
  }));
  api.use('/videos', createVideoRouter({
    upstream: upstreamFor(
      YOUTUBE_HOST,
      config.YOUTUBE_RAPIDAPI_KEY ?? config.RAPIDAPI_KEY,
      config.VIDEO_CACHE_TTL_SECONDS,
    ),
    limits,
  }));
  api.use((req, res, next) => next(notFound('There is no such endpoint.')));
  app.use('/api', api);

  if (clientDir && existsSync(path.join(clientDir, 'index.html'))) {
    app.use('/assets', express.static(path.join(clientDir, 'assets'), {
      immutable: true, maxAge: '1y', fallthrough: false,
    }));
    app.use(express.static(clientDir, { index: false }));
    // Client-side routes all start from index.html.
    app.get('/{*path}', (req, res) => {
      res.set('Cache-Control', 'no-cache').sendFile(path.join(clientDir, 'index.html'));
    });
  }

  app.use((req, res, next) => next(notFound('Page not found.')));
  app.use(createErrorHandler(logger));
  return app;
}
