import { Router } from 'express';
import { parseInput } from '../lib/errors.js';
import { idParamsSchema, listQuerySchema } from './exercises.schemas.js';

export function createExerciseRouter({ service, limits, imageCacheControl }) {
  const router = Router();

  router.get('/', limits.data, async (req, res) => {
    res.json({ data: await service.list(parseInput(listQuerySchema, req.query)) });
  });

  router.get('/:id', limits.data, async (req, res) => {
    const { id } = parseInput(idParamsSchema, req.params);
    res.json({ data: await service.get(id) });
  });

  router.get('/:id/image', limits.images, async (req, res) => {
    const { id } = parseInput(idParamsSchema, req.params);
    const image = await service.getImage(id);
    res.set({
      'Content-Type': image.type,
      'Cache-Control': imageCacheControl,
      // Lets a client hosted on another domain show it in an <img>.
      'Cross-Origin-Resource-Policy': 'cross-origin',
    });
    res.send(image.body);
  });

  return router;
}
