import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { afterAll, describe, expect, it } from 'vitest';
import { loadConfig } from '../../server/config.js';
import { createCache } from '../../server/lib/cache.js';
import { createDailyBudget } from '../../server/lib/upstream.js';
import { exercise, json, KEY, setUp } from './helpers.js';

describe('provider failures', () => {
  it.each([
    [429, 503, 'QUOTA_EXCEEDED'],
    [401, 502, 'UPSTREAM_AUTH'],
    [403, 502, 'UPSTREAM_AUTH'],
    [500, 502, 'UPSTREAM_ERROR'],
    [422, 502, 'UPSTREAM_ERROR'],
  ])('maps %i to %i %s', async (upstream, status, code) => {
    const { app, logger } = setUp(() => json({ message: 'internal detail' }, { status: upstream, headers: { 'Retry-After': '30' } }));
    const res = await request(app).get('/api/exercises').expect(status);
    expect(res.body.error.code).toBe(code);
    expect(res.text).not.toContain('internal detail');
    expect(res.headers['retry-after']).toBe(upstream === 429 ? '30' : undefined);
    expect(JSON.stringify(logger.error.mock.calls)).not.toContain(KEY);
  });

  it('answers 504 when the provider is too slow', async () => {
    const { app } = setUp(
      (url, { signal }) => new Promise((_, reject) => {
        signal.addEventListener('abort', () => reject(signal.reason));
      }),
      { env: { UPSTREAM_TIMEOUT_MS: '500' } },
    );
    const res = await request(app).get('/api/exercises').expect(504);
    expect(res.body.error.code).toBe('UPSTREAM_TIMEOUT');
  });

  it.each([
    ['a network error', () => { throw new TypeError('fetch failed'); }],
    ['HTML', () => new Response('<html>')],
    ['an object instead of a list', () => json({ message: 'hi' })],
    ['a list of something else', () => json([{ a: 1 }])],
  ])('answers 502 on %s', async (_, respond) => {
    const res = await request(setUp(respond).app).get('/api/exercises').expect(502);
    expect(res.body.error.code).toBe('UPSTREAM_ERROR');
  });
});

describe('protecting the quota', () => {
  it('shares one provider call between identical requests in flight', async () => {
    let release;
    const gate = new Promise((resolve) => { release = resolve; });
    const { app, fetch } = setUp(async () => {
      await gate;
      return json([exercise(1)]);
    });
    const both = Promise.all([1, 2].map(() => request(app).get('/api/exercises').expect(200)));
    setTimeout(release, 150);
    await both;
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('caches exercises only when a TTL is set, and never caches failures', async () => {
    const off = setUp(() => json([exercise(1)]));
    await request(off.app).get('/api/exercises');
    await request(off.app).get('/api/exercises');
    expect(off.fetch).toHaveBeenCalledTimes(2);

    let calls = 0;
    const on = setUp(() => {
      calls += 1;
      return calls === 1 ? json({}, { status: 500 }) : json([exercise(1)]);
    }, { env: { EXERCISE_CACHE_TTL_SECONDS: '60' } });
    await request(on.app).get('/api/exercises').expect(502);
    await request(on.app).get('/api/exercises').expect(200);
    await request(on.app).get('/api/exercises').expect(200);
    expect(on.fetch).toHaveBeenCalledTimes(2);
  });

  it('stops at the daily limit', async () => {
    const { app, fetch } = setUp(() => json([exercise(1)]), { env: { UPSTREAM_DAILY_LIMIT: '1' } });
    await request(app).get('/api/exercises').expect(200);
    const res = await request(app).get('/api/exercises?page=2').expect(503);
    expect(res.body.error.code).toBe('QUOTA_EXCEEDED');
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('starts a new budget each UTC day', () => {
    let time = Date.UTC(2026, 0, 1, 23, 59);
    const budget = createDailyBudget({ limit: 1, now: () => time });
    budget.spend();
    expect(() => budget.spend()).toThrow(/limit/);
    time += 120_000;
    expect(() => budget.spend()).not.toThrow();
  });

  it('limits requests per visitor, counting images separately', async () => {
    const { app } = setUp(() => json([exercise(1)]), { dataLimit: 1, imageLimit: 1 });
    await request(app).get('/api/exercises').expect(200);
    const res = await request(app).get('/api/exercises').expect(429);
    expect(res.body.error.code).toBe('RATE_LIMITED');
    await request(app).get('/api/exercises/0001/image').expect(502);
    await request(app).get('/api/exercises/0001/image').expect(429);
  });
});

describe('cache', () => {
  it('expires entries, evicts the least recently used and respects the size cap', () => {
    let time = 0;
    const cache = createCache({ maxBytes: 100, now: () => time });
    const put = (key, size) => cache.set(key, key, { size, ttlMs: 1000 });
    put('a', 40);
    put('b', 40);
    cache.get('a');
    put('c', 40);
    expect([cache.get('a'), cache.get('b'), cache.get('c')]).toEqual(['a', undefined, 'c']);
    put('huge', 101);
    expect(cache.get('huge')).toBeUndefined();
    expect(cache.bytes).toBe(80);
    time = 1000;
    expect(cache.get('a')).toBeUndefined();
    expect(cache.bytes).toBe(40);
  });
});

describe('config', () => {
  it('names a bad variable without printing its value', () => {
    expect(() => loadConfig({})).toThrow(/RAPIDAPI_KEY/);
    expect(() => loadConfig({ RAPIDAPI_KEY: 'k', PORT: 'sesame' })).toThrow(/PORT/);
    expect(() => loadConfig({ RAPIDAPI_KEY: 'k', PORT: 'sesame' })).not.toThrow(/sesame/);
  });

  it('treats blank values as unset', () => {
    expect(loadConfig({ RAPIDAPI_KEY: 'k', PORT: '', IMAGE_RESOLUTION: '' })).toMatchObject({ PORT: 5000, IMAGE_RESOLUTION: '180' });
  });
});

describe('app', () => {
  const clientDir = mkdtempSync(path.join(tmpdir(), 'powerpulse-'));
  mkdirSync(path.join(clientDir, 'assets'));
  writeFileSync(path.join(clientDir, 'index.html'), '<title>PowerPulse</title>');
  writeFileSync(path.join(clientDir, 'assets', 'app.js'), '1');
  afterAll(() => rmSync(clientDir, { recursive: true }));

  it('reports health without calling the provider', async () => {
    const { app, fetch } = setUp(() => json({}));
    await request(app).get('/health').expect(200, { data: { status: 'ok' } });
    expect(fetch).not.toHaveBeenCalled();
  });

  it('allows only listed origins', async () => {
    const { app } = setUp(() => json([]), { env: { CORS_ORIGINS: 'https://app.test/, https://two.test' } });
    const from = (origin) => request(app).get('/api/exercises').set('Origin', origin);
    expect((await from('https://app.test')).headers['access-control-allow-origin']).toBe('https://app.test');
    expect((await from('https://evil.test')).headers['access-control-allow-origin']).toBeUndefined();
  });

  it('sends no CORS header when no origin is listed', async () => {
    const res = await request(setUp(() => json([])).app).get('/api/exercises').set('Origin', 'https://evil.test');
    expect(res.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('serves the client for page routes but keeps JSON errors under /api', async () => {
    const { app } = setUp(() => json({}), { clientDir });
    const page = await request(app).get('/exercise/0001').expect(200);
    expect(page.text).toContain('PowerPulse');
    expect(page.headers['cache-control']).toBe('no-cache');
    expect((await request(app).get('/assets/app.js').expect(200)).headers['cache-control']).toContain('immutable');
    const asset = await request(app).get('/assets/old.js').expect(404);
    expect(asset.body.error.code).toBe('NOT_FOUND');
    expect(asset.headers['cache-control']).toBeUndefined();
    const api = await request(app).get('/api/nope').expect(404);
    expect(api.body.error.code).toBe('NOT_FOUND');
  });

  it('answers a malformed URL with 400', async () => {
    const res = await request(setUp(() => json({})).app).get('/api/exercises/%E0%A4%A').expect(400);
    expect(res.body.error.code).toBe('BAD_REQUEST');
  });
});
