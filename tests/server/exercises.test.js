import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { exercise, exercises, json, KEY, setUp } from './helpers.js';

describe('GET /api/exercises', () => {
  it('asks for one page plus one row and reports whether there is more', async () => {
    const { app, fetch, urls } = setUp(() => json(exercises(10)));
    const res = await request(app).get('/api/exercises?page=3').expect(200);

    expect(res.body.data.items).toHaveLength(9);
    expect(res.body.data).toMatchObject({ page: 3, hasNext: true });
    expect(urls()[0].href).toBe('https://exercisedb.p.rapidapi.com/exercises?limit=10&offset=18');
    expect(fetch.mock.calls[0][1].headers['X-RapidAPI-Key']).toBe(KEY);
    expect(fetch.mock.calls[0][1].redirect).toBe('error');
  });

  it.each([
    ['q=Chest', '/exercises/bodyPart/chest'],
    ['q=biceps', '/exercises/target/biceps'],
    ['q=body%20weight', '/exercises/equipment/body%20weight'],
    ['q=3/4%20sit-up', '/exercises/name/3%2F4%20sit-up'],
    ['q=../../image%3Fx', '/exercises/name/..%2F..%2Fimage%3Fx'],
    ['bodyPart=upper%20arms', '/exercises/bodyPart/upper%20arms'],
    ['target=new%20muscle', '/exercises/target/new%20muscle'],
    ['equipment=cable', '/exercises/equipment/cable'],
  ])('sends %s to %s', async (query, path) => {
    const { app, urls } = setUp(() => json([]));
    const res = await request(app).get(`/api/exercises?${query}`).expect(200);
    expect(res.body.data).toEqual({ items: [], hasNext: false, page: 1 });
    expect(urls()[0].pathname).toBe(path);
  });

  it.each([
    'page=0', 'page=abc', 'page=501', 'q=', 'q=..', 'q=.', 'bodyPart=tail', `q=${'a'.repeat(61)}`,
    'q=a&q=b', 'q=a&bodyPart=chest', 'target=..',
  ])('rejects %s without calling the provider', async (query) => {
    const { app, fetch } = setUp(() => json([]));
    const res = await request(app).get(`/api/exercises?${query}`).expect(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(fetch).not.toHaveBeenCalled();
  });

  it('keeps only known fields, fills in missing ones and drops unusable rows', async () => {
    const { app } = setUp(() => json([
      { id: '0001', name: 'sit-up', gifUrl: 'http://evil.test/x.gif', secret: 1 },
      { id: 'nope', name: 'broken' },
    ]));
    const res = await request(app).get('/api/exercises').expect(200);
    expect(res.body.data.items).toEqual([{
      id: '0001', name: 'sit-up', bodyPart: '', target: '', equipment: '', secondaryMuscles: [], instructions: [], description: '', difficulty: '', category: '',
    }]);
  });

  it('treats a provider 404 on a filter as no results', async () => {
    const { app } = setUp(() => json({}, { status: 404 }));
    const res = await request(app).get('/api/exercises?q=zzz').expect(200);
    expect(res.body.data.items).toEqual([]);
  });
});

describe('GET /api/exercises/:id', () => {
  it('returns the exercise', async () => {
    const { app, urls } = setUp(() => json(exercise(7)));
    const res = await request(app).get('/api/exercises/0007').expect(200);
    expect(res.body.data).toMatchObject({ id: '0007', name: 'exercise 7' });
    expect(urls()[0].pathname).toBe('/exercises/exercise/0007');
  });

  it.each([['a 404', () => json({}, { status: 404 })], ['an empty object', () => json({})], ['an empty list', () => json([])]])(
    'answers 404 when the provider sends %s',
    async (_, respond) => {
      const res = await request(setUp(respond).app).get('/api/exercises/9999').expect(404);
      expect(res.body.error.code).toBe('NOT_FOUND');
    },
  );

  it('rejects ids that are not numbers', async () => {
    const { app, fetch } = setUp(() => json({}));
    await request(app).get('/api/exercises/..%2Fimage').expect(400);
    expect(fetch).not.toHaveBeenCalled();
  });
});

describe('GET /api/exercises/:id/image', () => {
  const gif = () => new Response(Buffer.from('GIF89a'), { headers: { 'Content-Type': 'image/gif' } });

  it('streams the GIF, embeddable from another origin', async () => {
    const { app, urls } = setUp(gif, { env: { IMAGE_RESOLUTION: '360' } });
    const res = await request(app).get('/api/exercises/0001/image').expect(200);
    expect(res.headers['content-type']).toBe('image/gif');
    expect(res.headers['cross-origin-resource-policy']).toBe('cross-origin');
    expect(res.headers['cache-control']).toBe('no-store');
    expect(res.body.toString()).toBe('GIF89a');
    expect(urls()[0].search).toBe('?exerciseId=0001&resolution=360');
  });

  it('lets browsers cache images only when caching is on', async () => {
    const { app } = setUp(gif, { env: { EXERCISE_CACHE_TTL_SECONDS: '60' } });
    const res = await request(app).get('/api/exercises/0001/image').expect(200);
    expect(res.headers['cache-control']).toBe('public, max-age=60');
  });

  it('refuses to pass on anything that is not an image', async () => {
    const { app } = setUp(() => new Response('<script>', { headers: { 'Content-Type': 'text/html' } }));
    const res = await request(app).get('/api/exercises/0001/image').expect(502);
    expect(res.body.error.code).toBe('UPSTREAM_ERROR');
  });
});

describe('GET /api/videos', () => {
  const video = (videoId, title = 'Title') => ({ video: { videoId, title, channelName: 'Channel', thumbnails: [] } });

  it('returns up to three videos and skips channels, playlists and bad ids', async () => {
    const { app, urls } = setUp(() => json({
      contents: [{ channel: {} }, null, video('bad"id'), video('aaaaaaaaaaa'), { playlist: {} }, video('bbbbbbbbbbb'), video('ccccccccccc'), video('ddddddddddd')],
    }));
    const res = await request(app).get('/api/videos?exercise=Push-up').expect(200);
    expect(res.body.data.items.map(({ id }) => id)).toEqual(['aaaaaaaaaaa', 'bbbbbbbbbbb', 'ccccccccccc']);
    expect(res.body.data.items[0]).toEqual({ id: 'aaaaaaaaaaa', title: 'Title', channel: 'Channel' });
    expect(urls()[0].hostname).toBe('youtube-search-and-download.p.rapidapi.com');
    expect(urls()[0].searchParams.get('query')).toBe('push-up exercise');
  });

  it('uses its own key when one is set', async () => {
    const { app, fetch } = setUp(() => json({ contents: [] }), { env: { YOUTUBE_RAPIDAPI_KEY: 'other' } });
    await request(app).get('/api/videos?exercise=squat').expect(200);
    expect(fetch.mock.calls[0][1].headers['X-RapidAPI-Key']).toBe('other');
  });

  it('requires an exercise', async () => {
    await request(setUp(() => json({})).app).get('/api/videos').expect(400);
  });
});
