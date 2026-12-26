import { vi } from 'vitest';
import { createApp } from '../../server/app.js';
import { loadConfig } from '../../server/config.js';

export const KEY = 'test-key-not-real';

export const exercise = (id, extra = {}) => ({
  id: String(id).padStart(4, '0'),
  name: `exercise ${id}`,
  bodyPart: 'chest',
  target: 'pectorals',
  equipment: 'barbell',
  secondaryMuscles: ['triceps'],
  instructions: ['Lift.', 'Lower.'],
  ...extra,
});
export const exercises = (count) => Array.from({ length: count }, (_, index) => exercise(index + 1));

export const json = (body, init) => Response.json(body, init);

/** An app whose upstream is `respond(url, options)`: nothing leaves the process. */
export function setUp(respond, { env = {}, ...options } = {}) {
  const fetch = vi.fn(async (url, init) => respond(new URL(url), init));
  const logger = { error: vi.fn() };
  const app = createApp({
    config: loadConfig({ NODE_ENV: 'test', RAPIDAPI_KEY: KEY, ...env }), fetch, logger, ...options,
  });
  return { app, fetch, logger, urls: () => fetch.mock.calls.map(([url]) => new URL(url)) };
}
