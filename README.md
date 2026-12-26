# PowerPulse Gym

![PowerPulse Gym](https://i.ibb.co/Yt9spGc/image.png)

Browse exercises by body part, muscle or equipment, watch how they are done, keep favourites and build a workout with sets and reps.

Live demo: https://powerpulse01.netlify.app/

React 19, MUI 7, TanStack Query and Vite in the browser. A small Express server holds the RapidAPI key and talks to [ExerciseDB](https://rapidapi.com/justin-WFnsXH_t6/api/exercisedb) and YouTube Search and Download, so the key never reaches the browser.

## Setup

Needs Node 22.12 or newer, and a RapidAPI key subscribed to both APIs. Without the YouTube one, everything but the videos works.

```bash
npm install
cp .env.example .env   # then set RAPIDAPI_KEY
npm run dev            # client on :3000, API on :5000
```

| Script | Does |
|---|---|
| `npm run dev` | API and client with reload |
| `npm run build` | Builds the client into `build/` |
| `npm start` | Runs the API, and serves `build/` when it exists |
| `npm test` / `npm run lint` | Tests (all providers are faked) / ESLint |

## Environment

| Variable | Default | Purpose |
|---|---|---|
| `RAPIDAPI_KEY` | required | RapidAPI key. Server only |
| `YOUTUBE_RAPIDAPI_KEY` | `RAPIDAPI_KEY` | Separate key for the YouTube API |
| `PORT` | `5000` | API port |
| `NODE_ENV` | `development` | Set `production` when deployed |
| `CORS_ORIGINS` | none | Comma-separated origins of a client hosted elsewhere |
| `TRUST_PROXY` | `0` | Number of reverse proxies in front. Wrong values break per-visitor limits |
| `EXERCISE_CACHE_TTL_SECONDS` | `0` (off) | Keep ExerciseDB answers in memory. See Caching |
| `VIDEO_CACHE_TTL_SECONDS` | `21600` | Same for video searches |
| `CACHE_MAX_MB` | `50` | Cache size cap; least recently used goes first |
| `UPSTREAM_DAILY_LIMIT` | `1000` | Most billable requests per UTC day and server process. `0` removes the cap |
| `UPSTREAM_TIMEOUT_MS` | `8000` | Provider timeout |
| `IMAGE_RESOLUTION` | `180` | GIF size: 180 (free), 360 (PRO), 720 or 1080 (ULTRA/MEGA) |
| `VITE_API_BASE_URL` | same origin | API address, compiled into the client. Public |

## Caching

ExerciseDB's [terms of use](https://edb-docs.up.railway.app/docs/api-terms-of-use) (section 4) prohibit caching its data, so its cache is off by default. Turning it on (for example `86400`) saves most of the quota, but get the provider's permission first. With it off, a page of results costs up to 10 requests: one for the list and one per image.

## Deploying

- **One server:** `npm ci && npm run build && npm start`. Nothing else to configure but the key.
- **Client on Netlify or similar:** host the server somewhere that runs Node, build the client with `VITE_API_BASE_URL=https://your-api`, and list the client's origin in `CORS_ORIGINS`. `public/_redirects` makes deep links work on Netlify.

## API

Success is `{ "data": ... }`, failure is `{ "error": { "code", "message", "details" } }`.

| Endpoint | Returns |
|---|---|
| `GET /api/exercises?page=1` | `{ items, page, hasNext }`, 9 per page. Add at most one of `q`, `bodyPart`, `target`, `equipment` |
| `GET /api/exercises/:id` | One exercise |
| `GET /api/exercises/:id/image` | Its GIF |
| `GET /api/videos?exercise=name` | Up to 3 YouTube videos |
| `GET /health` | Liveness, without calling a provider |

A `q` that is exactly a body part, muscle or piece of equipment lists those exercises; anything else searches names. Limits per visitor and minute: 90 data requests, 240 images.

| Code | Status | Meaning |
|---|---|---|
| `VALIDATION_ERROR` | 400 | Bad parameter |
| `NOT_FOUND` | 404 | Unknown exercise or endpoint |
| `RATE_LIMITED` | 429 | Too many requests from this visitor |
| `QUOTA_EXCEEDED` | 503 | Provider quota or `UPSTREAM_DAILY_LIMIT` used up |
| `UPSTREAM_AUTH` | 502 | Provider rejected the key, or it is not subscribed |
| `UPSTREAM_ERROR` / `UPSTREAM_TIMEOUT` | 502 / 504 | Provider failed or was too slow |

## Structure

```
server/            app.js (routes, no listen), server.js (listen, shutdown), config.js
  exercises/ videos/   routes, schemas, service
  lib/                 provider client, cache, daily budget, errors
shared/catalog.js  body parts, muscles and equipment, used by both sides
src/
  features/        exercises (api, hooks, components, pages), favourites, workout
  components/      layout, ui, exercise (card, image, favourite button)
  stores/          favourites and workout, kept in localStorage
  services/ theme/ config/ lib/
tests/             server and client
```

Favourites and the workout live in the visitor's browser: exercise id, name and tags, plus sets and reps.
