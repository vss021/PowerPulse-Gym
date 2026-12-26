import { Router } from 'express';
import { z } from 'zod';
import { parseInput } from '../lib/errors.js';

const MAX_VIDEOS = 3;

const querySchema = z.object({
  exercise: z.string().trim().toLowerCase().min(1).max(120),
});

const videoSchema = z.object({
  videoId: z.string().regex(/^[\w-]{11}$/),
  title: z.string().min(1),
  channelName: z.string().catch(''),
});

/** Search results mix videos with channels, playlists and ads: keep the videos. */
function parseVideos(json) {
  if (!Array.isArray(json?.contents)) throw new Error('Expected a contents list');
  return json.contents
    .map((item) => videoSchema.safeParse(item?.video))
    .filter((result) => result.success)
    .slice(0, MAX_VIDEOS)
    .map(({ data }) => ({ id: data.videoId, title: data.title, channel: data.channelName }));
}

export function createVideoRouter({ upstream, limits }) {
  const router = Router();

  router.get('/', limits.data, async (req, res) => {
    const { exercise } = parseInput(querySchema, req.query);
    const items = await upstream.getJson('/search', { query: `${exercise} exercise` }, parseVideos);
    res.json({ data: { items } });
  });

  return router;
}
