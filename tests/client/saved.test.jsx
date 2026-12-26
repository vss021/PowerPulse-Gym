import { act, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { favouritesStore } from '../../src/stores/favourites';
import { addToWorkout, workoutStore } from '../../src/stores/workout';
import { exercise, list, renderApp } from './renderApp';

const stored = (key) => JSON.parse(localStorage.getItem(`powerpulse:${key}`));

describe('favourites', () => {
  it('saves from a card, lists on its page and can be removed', async () => {
    const { user } = renderApp('/', () => list([exercise(1)]));
    await user.click(await screen.findByRole('button', { name: 'Favourite exercise 1' }));
    expect(stored('favourites')).toEqual([{ id: '0001', name: 'exercise 1', bodyPart: 'chest', target: 'pectorals' }]);

    await user.click(screen.getByRole('link', { name: 'Favourites' }));
    // The home page shows the same heart until the lazy page has loaded.
    await screen.findByRole('heading', { level: 1, name: 'Favourites' });
    const heart = await screen.findByRole('button', { name: 'Favourite exercise 1', pressed: true });
    await user.click(heart);
    expect(await screen.findByText('No favourites yet')).toBeInTheDocument();
    expect(stored('favourites')).toEqual([]);
  });

  it('ignores damaged storage', () => {
    localStorage.setItem('powerpulse:favourites', '{oops');
    favouritesStore.reload();
    expect(favouritesStore.get()).toEqual([]);
    localStorage.setItem('powerpulse:favourites', JSON.stringify([null, 5, { id: '../x', name: 'a' }, { id: '0002', name: 'row' }, { id: '0002', name: 'row' }]));
    favouritesStore.reload();
    expect(favouritesStore.get()).toEqual([{ id: '0002', name: 'row', bodyPart: '', target: '' }]);
  });

  it('follows changes made in another tab', async () => {
    renderApp('/favourites', () => list([]));
    await screen.findByText('No favourites yet');
    localStorage.setItem('powerpulse:favourites', JSON.stringify([{ id: '0003', name: 'plank' }]));
    act(() => window.dispatchEvent(new StorageEvent('storage', { key: 'powerpulse:favourites' })));
    expect(await screen.findByRole('link', { name: 'plank' })).toBeInTheDocument();
  });

  it('still works when storage is full', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('QuotaExceededError'); });
    addToWorkout(exercise(1));
    expect(workoutStore.get()).toHaveLength(1);
  });
});

describe('workout', () => {
  const openWithTwo = () => {
    addToWorkout(exercise(1));
    addToWorkout(exercise(2));
    return renderApp('/workout', () => list([]));
  };
  const names = () => within(screen.getByRole('list', { name: 'Workout exercises' }))
    .getAllByRole('link').map((link) => link.textContent);

  it('is filled from the exercise page', async () => {
    const { user } = renderApp('/exercise/0001', (url) => (
      url.pathname === '/api/exercises/0001' ? { data: exercise(1) } : list([])
    ));
    await user.click(await screen.findByRole('button', { name: 'Add to workout' }));
    await user.click(await screen.findByRole('link', { name: /In your workout/ }));
    expect(await screen.findByText('0 of 1 done')).toBeInTheDocument();
    expect(screen.getByRole('spinbutton', { name: 'Sets for exercise 1' })).toHaveValue(3);
  });

  it('saves valid sets and reps only', async () => {
    const { user } = openWithTwo();
    const reps = await screen.findByRole('spinbutton', { name: 'Reps for exercise 1' });
    await user.clear(reps);
    expect(reps).toBeInvalid();
    expect(stored('workout')[0].reps).toBe(10);
    await user.type(reps, '15');
    expect(stored('workout')[0].reps).toBe(15);
    await user.type(reps, '00');
    expect(reps).toBeInvalid();
    await user.tab();
    expect(reps).toHaveValue(150);
    expect(stored('workout')[0].reps).toBe(150);
  });

  it('reorders, ticks off, starts over, removes and clears', async () => {
    const { user } = openWithTwo();
    await user.click(await screen.findByRole('button', { name: 'Move exercise 2 up' }));
    expect(names()).toEqual(['exercise 2', 'exercise 1']);
    expect(screen.getByRole('button', { name: 'Move exercise 2 up' })).toBeDisabled();

    await user.click(screen.getByRole('checkbox', { name: 'exercise 1 done' }));
    await user.click(screen.getByRole('checkbox', { name: 'exercise 2 done' }));
    expect(screen.getByText(/All done/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Start over' }));
    expect(screen.getByText('0 of 2 done')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Remove exercise 2' }));
    expect(names()).toEqual(['exercise 1']);

    await user.click(screen.getByRole('button', { name: 'Clear workout' }));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Clear workout' }));
    expect(await screen.findByText('Your workout is empty')).toBeInTheDocument();
    expect(stored('workout')).toEqual([]);
  });
});
