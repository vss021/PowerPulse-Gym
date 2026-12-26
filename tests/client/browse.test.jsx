import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { exercise, failure, list, renderApp } from './renderApp';

describe('browsing exercises', () => {
  it('requests only the page it shows and pages through the URL', async () => {
    const { user, router, requests } = renderApp('/', (url) => (
      url.searchParams.get('page') === '2' ? list([exercise(10)], { page: 2 }) : list([exercise(1)], { hasNext: true })
    ));
    expect(await screen.findByRole('link', { name: 'exercise 1' })).toHaveAttribute('href', '/exercise/0001');
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();
    expect(requests()).toEqual(['/api/exercises?page=1']);

    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(await screen.findByRole('link', { name: 'exercise 10' })).toBeInTheDocument();
    expect(router.state.location.search).toBe('?page=2');
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
    expect(screen.getByRole('heading', { name: 'All exercises' })).toHaveFocus();

    // Going back is answered from memory.
    await user.click(screen.getByRole('button', { name: 'Previous' }));
    expect(await screen.findByRole('link', { name: 'exercise 1' })).toBeInTheDocument();
    expect(requests()).toHaveLength(2);
  });

  it('reads filters from the URL', async () => {
    const { requests } = renderApp('/?bodyPart=back&page=3', () => list([exercise(1)], { page: 3 }));
    expect(await screen.findByRole('heading', { name: 'Back exercises' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'back' })).toHaveAttribute('aria-pressed', 'true');
    await waitFor(() => expect(requests()).toEqual(['/api/exercises?bodyPart=back&page=3']));
  });

  it('ignores nonsense in the URL', async () => {
    const { requests } = renderApp('/?bodyPart=tail&page=-4', () => list([exercise(1)]));
    await screen.findByRole('link', { name: 'exercise 1' });
    expect(requests()).toEqual(['/api/exercises?page=1']);
  });

  it('searches, and a body part replaces the search', async () => {
    const { user, router } = renderApp('/?page=4', () => list([exercise(1)]));
    await user.type(await screen.findByRole('searchbox', { name: 'Search exercises' }), ' Squat {Enter}');
    expect(await screen.findByRole('heading', { name: 'Results for “Squat”' })).toBeInTheDocument();
    expect(router.state.location.search).toBe('?q=Squat');

    await user.click(screen.getByRole('button', { name: 'chest' }));
    expect(router.state.location.search).toBe('?bodyPart=chest');
    expect(screen.getByRole('searchbox')).toHaveValue('');
  });

  it('asks for a search term, and an emptied search shows everything', async () => {
    const { user, router } = renderApp('/', () => list([exercise(1)]));
    await user.click(await screen.findByRole('button', { name: 'Search' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Type a name');
    expect(screen.getByRole('searchbox')).toBeInvalid();

    await user.type(screen.getByRole('searchbox'), 'row{Enter}');
    await user.clear(await screen.findByDisplayValue('row'));
    await user.click(screen.getByRole('button', { name: 'Search' }));
    expect(router.state.location.search).toBe('');
  });

  it('offers a way out of an empty result', async () => {
    const { user } = renderApp('/?q=zzz', (url) => list(url.searchParams.has('q') ? [] : [exercise(1)]));
    await user.click(await screen.findByRole('button', { name: 'Show all exercises' }));
    expect(await screen.findByRole('link', { name: 'exercise 1' })).toBeInTheDocument();
  });

  it('shows the server message when a request fails, and recovers', async () => {
    let calls = 0;
    const { user } = renderApp('/', () => {
      calls += 1;
      return calls === 1 ? failure(503, 'QUOTA_EXCEEDED', 'The request limit has been reached.') : list([exercise(1)]);
    });
    expect(await screen.findByRole('alert')).toHaveTextContent('The request limit has been reached.');
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('link', { name: 'exercise 1' })).toBeInTheDocument();
  });

  it('survives an HTML answer from a misconfigured host', async () => {
    renderApp('/', () => new Response('<html>'));
    expect(await screen.findByRole('alert')).toHaveTextContent('unexpected answer');
  });
});

describe('exercise page', () => {
  const api = (overrides = {}) => (url) => {
    if (url.pathname === '/api/videos') {
      return overrides.videos ?? { data: { items: [{ id: 'aaaaaaaaaaa', title: 'How to', channel: 'Coach' }] } };
    }
    if (url.pathname === '/api/exercises/0001') return overrides.detail ?? { data: exercise(1, { name: 'bench press' }) };
    if (url.searchParams.has('target')) return overrides.target ?? list([exercise(1, { name: 'bench press' }), exercise(2)]);
    return overrides.equipment ?? list([exercise(1, { name: 'bench press' })]);
  };

  it('shows the exercise, its videos and similar ones without itself', async () => {
    renderApp('/exercise/0001', api());
    expect(await screen.findByRole('heading', { level: 1, name: 'bench press' })).toBeInTheDocument();
    expect(document.title).toBe('Bench press | PowerPulse Gym');
    expect(screen.getByRole('img', { name: 'Demonstration of bench press' })).toHaveAttribute('src', '/api/exercises/0001/image');
    expect(screen.getByText('Lower.')).toBeInTheDocument();
    expect(await screen.findByRole('link', { name: /How to/ })).toHaveAttribute('href', 'https://www.youtube.com/watch?v=aaaaaaaaaaa');

    const similar = await screen.findByRole('list', { name: 'similar target muscle exercises' });
    expect(within(similar).getAllByRole('listitem')).toHaveLength(1);
    expect(await screen.findByText('This is the only exercise of its kind.')).toBeInTheDocument();
  });

  it('keeps working when videos fail', async () => {
    renderApp('/exercise/0001', api({ videos: failure(502, 'UPSTREAM_AUTH', 'Not set up.') }));
    expect(await screen.findByText('Videos could not be loaded')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'bench press' })).toBeInTheDocument();
    expect(await screen.findByRole('link', { name: 'exercise 2' })).toBeInTheDocument();
  });

  it('replaces a missing image with a placeholder', async () => {
    renderApp('/exercise/0001', api());
    const image = await screen.findByRole('img', { name: 'Demonstration of bench press' });
    image.dispatchEvent(new Event('error'));
    expect(await screen.findByText('No preview available')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Pause animation' })).not.toBeInTheDocument();
  });

  it('says when an exercise does not exist', async () => {
    renderApp('/exercise/0001', api({ detail: failure(404, 'NOT_FOUND', 'No.') }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Exercise not found' })).toBeInTheDocument();
  });

  it('opens from a list without fetching the exercise again', async () => {
    const { user, requests } = renderApp('/', api({ equipment: list([exercise(1, { name: 'bench press' })]) }));
    await user.click(await screen.findByRole('link', { name: 'bench press' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'bench press' })).toBeInTheDocument();
    expect(requests()).not.toContain('/api/exercises/0001');
  });
});

it('shows a not-found page for unknown addresses', async () => {
  renderApp('/nowhere', () => list([]));
  expect(await screen.findByRole('heading', { level: 1, name: 'Page not found' })).toBeInTheDocument();
});

it('switches between light and dark', async () => {
  const { user } = renderApp('/nowhere', () => list([]));
  await user.click(await screen.findByRole('button', { name: 'Switch to dark theme' }));
  expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
  await user.click(screen.getByRole('button', { name: 'Switch to light theme' }));
  expect(document.documentElement).toHaveAttribute('data-theme', 'light');
});
