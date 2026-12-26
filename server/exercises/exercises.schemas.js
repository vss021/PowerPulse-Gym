import { z } from 'zod';
import { BODY_PARTS, SEARCH_MAX_LENGTH } from '../../shared/catalog.js';

// These end up as one encoded path segment. Requiring a letter or digit rules
// out "." and "..", which URL parsing would otherwise resolve away.
const term = z.string().trim().toLowerCase().min(1).max(SEARCH_MAX_LENGTH)
  .regex(/[\p{L}\p{N}]/u, 'must contain a letter or a number');

const FILTERS = ['q', 'bodyPart', 'target', 'equipment'];

export const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(500).default(1),
  q: term.optional(),
  bodyPart: z.enum(BODY_PARTS).optional(),
  target: term.optional(),
  equipment: term.optional(),
}).refine((query) => FILTERS.filter((name) => query[name]).length <= 1, {
  message: `Use only one of ${FILTERS.join(', ')}`,
});

export const idParamsSchema = z.object({ id: z.string().regex(/^\d{1,6}$/, 'must be a number') });

const text = z.string().catch('');
const textList = z.array(z.string()).catch([]);

/** What we rely on from ExerciseDB. Unknown keys (and the retired gifUrl) are dropped. */
export const exerciseSchema = z.object({
  id: z.coerce.string().regex(/^\d{1,6}$/),
  name: z.string().min(1),
  bodyPart: text,
  target: text,
  equipment: text,
  secondaryMuscles: textList,
  instructions: textList,
  description: text,
  difficulty: text,
  category: text,
});
