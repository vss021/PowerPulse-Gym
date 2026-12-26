import { EQUIPMENT, BODY_PARTS, TARGETS } from '../../shared/catalog.js';
import { ApiError, notFound } from '../lib/errors.js';
import { exerciseSchema } from './exercises.schemas.js';

// One more than a page is requested to learn whether a next page exists, and
// the free ExerciseDB plan allows at most 10 results per request.
export const PAGE_SIZE = 9;

const segment = encodeURIComponent;

/** ExerciseDB has no combined search, so pick the endpoint that fits the term. */
function pathForSearch(q) {
  if (BODY_PARTS.includes(q)) return `/exercises/bodyPart/${segment(q)}`;
  if (TARGETS.includes(q)) return `/exercises/target/${segment(q)}`;
  if (EQUIPMENT.includes(q)) return `/exercises/equipment/${segment(q)}`;
  return `/exercises/name/${segment(q)}`;
}

function pathForList({ q, bodyPart, target, equipment }) {
  if (q) return pathForSearch(q);
  if (bodyPart) return `/exercises/bodyPart/${segment(bodyPart)}`;
  if (target) return `/exercises/target/${segment(target)}`;
  if (equipment) return `/exercises/equipment/${segment(equipment)}`;
  return '/exercises';
}

function parseList(json) {
  if (!Array.isArray(json)) throw new Error('Expected a list of exercises');
  const items = json.map((item) => exerciseSchema.safeParse(item)).filter((r) => r.success).map((r) => r.data);
  if (json.length > 0 && items.length === 0) throw new Error('No exercise matched the expected shape');
  // Paging depends on how many rows the provider sent, not how many were usable.
  return { items: items.slice(0, PAGE_SIZE), hasNext: json.length > PAGE_SIZE };
}

function parseOne(json) {
  const value = Array.isArray(json) ? json[0] : json;
  // Unknown ids may come back as an empty body rather than a 404.
  if (!value || typeof value !== 'object' || Object.keys(value).length === 0) return null;
  return exerciseSchema.parse(value);
}

export function createExerciseService({ upstream, imageResolution }) {
  return {
    async list(query) {
      const params = { limit: PAGE_SIZE + 1, offset: (query.page - 1) * PAGE_SIZE };
      try {
        const { items, hasNext } = await upstream.getJson(pathForList(query), params, parseList);
        return { items, hasNext, page: query.page };
      } catch (error) {
        // A filter that matches nothing is an empty list, not an error.
        if (error instanceof ApiError && error.status === 404) return { items: [], hasNext: false, page: query.page };
        throw error;
      }
    },
    async get(id) {
      const exercise = await upstream.getJson(`/exercises/exercise/${id}`, {}, parseOne);
      if (!exercise) throw notFound('That exercise does not exist.');
      return exercise;
    },
    getImage: (id) => upstream.getImage('/image', { exerciseId: id, resolution: imageResolution }),
  };
}
