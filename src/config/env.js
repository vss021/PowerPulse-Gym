/** Empty means same origin: the API server, or Vite's dev proxy, answers /api. */
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '');
