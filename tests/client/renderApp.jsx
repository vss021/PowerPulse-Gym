import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { vi } from 'vitest';
import { AppProviders } from '../../src/AppProviders';
import { routes } from '../../src/router';
import { createQueryClient } from '../../src/services/queryClient';

export const exercise = (id, extra = {}) => ({
  id: String(id).padStart(4, '0'),
  name: `exercise ${id}`,
  bodyPart: 'chest',
  target: 'pectorals',
  equipment: 'barbell',
  secondaryMuscles: ['triceps'],
  instructions: ['Lift.', 'Lower.'],
  description: '',
  difficulty: 'beginner',
  category: 'strength',
  ...extra,
});
export const list = (items, extra = {}) => ({ data: { items, page: 1, hasNext: false, ...extra } });
export const failure = (status, code, message) => Response.json({ error: { code, message } }, { status });

/** Renders the real routes. `respond(url)` plays the API: return a body or a Response. */
export function renderApp(path, respond) {
  const fetch = vi.fn(async (input) => {
    const result = await respond(new URL(input, 'http://localhost'));
    return result instanceof Response ? result : Response.json(result);
  });
  vi.stubGlobal('fetch', fetch);
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  const view = render(
    <AppProviders queryClient={createQueryClient({ retry: false })}><RouterProvider router={router} /></AppProviders>,
  );
  return { ...view, router, fetch, user: userEvent.setup(), requests: () => fetch.mock.calls.map(([url]) => url) };
}
