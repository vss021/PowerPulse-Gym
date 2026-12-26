import { ApiError } from './errors.js';

const MAX_BODY_BYTES = 15 * 1024 * 1024;

/** Counts billable requests per UTC day, so a traffic spike cannot run up a bill. */
export function createDailyBudget({ limit, now = Date.now }) {
  let day = '';
  let used = 0;
  return {
    spend() {
      const today = new Date(now()).toISOString().slice(0, 10);
      if (today !== day) {
        day = today;
        used = 0;
      }
      if (limit > 0 && used >= limit) {
        throw new ApiError(503, 'QUOTA_EXCEEDED', 'Today’s request limit has been reached. Please try again tomorrow.');
      }
      used += 1;
    },
  };
}

function errorForStatus(response) {
  const { status } = response;
  if (status === 404) return new ApiError(404, 'NOT_FOUND', 'Nothing was found for that request.');
  if (status === 429) {
    const seconds = Number(response.headers.get('retry-after'));
    return new ApiError(503, 'QUOTA_EXCEEDED', 'The request limit of our data provider has been reached. Please try again later.', {
      retryAfter: Number.isInteger(seconds) && seconds > 0 ? seconds : undefined,
    });
  }
  if (status === 401 || status === 403) {
    return new ApiError(502, 'UPSTREAM_AUTH', 'This service is not set up correctly. Please contact the site owner.', {
      cause: `Provider answered ${status}: check the RapidAPI key and its subscriptions.`,
    });
  }
  return new ApiError(502, 'UPSTREAM_ERROR', 'Our data provider is having problems. Please try again.', {
    cause: `Provider answered ${status}`,
  });
}

async function readBody(response) {
  const chunks = [];
  let size = 0;
  for await (const chunk of response.body ?? []) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) throw new Error('Provider response is too large');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

/**
 * Client for one RapidAPI host. The key lives here and is only ever sent to
 * `host`. Identical requests in flight at the same time share one call.
 */
export function createUpstream({ host, apiKey, timeoutMs, ttlMs, cache, budget, fetch }) {
  const inFlight = new Map();

  async function request(url, parse) {
    budget.spend();
    let response;
    let body;
    try {
      response = await fetch(url, {
        headers: { 'X-RapidAPI-Host': host, 'X-RapidAPI-Key': apiKey },
        signal: AbortSignal.timeout(timeoutMs),
        // fetch would forward the key header to a redirect target.
        redirect: 'error',
      });
      if (response.ok) body = await readBody(response);
      else await response.body?.cancel();
    } catch (cause) {
      if (cause.name === 'TimeoutError') {
        throw new ApiError(504, 'UPSTREAM_TIMEOUT', 'Our data provider took too long to answer. Please try again.', { cause });
      }
      throw new ApiError(502, 'UPSTREAM_ERROR', 'Our data provider could not be reached. Please try again.', { cause });
    }
    if (!response.ok) throw errorForStatus(response);

    try {
      return { value: parse(body, response), size: body.length };
    } catch (cause) {
      throw new ApiError(502, 'UPSTREAM_ERROR', 'Our data provider sent an unexpected answer. Please try again.', { cause });
    }
  }

  async function get(path, params, parse) {
    const url = new URL(`https://${host}${path}`);
    Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, value));
    const key = url.href;

    const cached = cache.get(key);
    if (cached !== undefined) return cached;
    if (inFlight.has(key)) return inFlight.get(key);

    const pending = request(url, parse)
      .then(({ value, size }) => {
        cache.set(key, value, { size, ttlMs });
        return value;
      })
      .finally(() => inFlight.delete(key));
    inFlight.set(key, pending);
    return pending;
  }

  return {
    /** `parse` turns the raw JSON into the value to cache; throw to reject it. */
    getJson: (path, params, parse) => get(path, params, (body) => parse(JSON.parse(body.toString('utf8')))),
    getImage: (path, params) => get(path, params, (body, response) => {
      const type = response.headers.get('content-type')?.split(';')[0].trim() ?? '';
      if (!/^image\/(gif|png|jpeg|webp)$/.test(type)) throw new Error('Provider did not send an image');
      return { type, body };
    }),
  };
}
