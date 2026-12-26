import '@testing-library/jest-dom/vitest';
import { cleanup, configure } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';
import { favouritesStore } from '../../src/stores/favourites';
import { workoutStore } from '../../src/stores/workout';

// The first visit to a lazy page also pays for compiling it.
configure({ asyncUtilTimeout: 8000 });

// jsdom has no layout or media queries.
Element.prototype.scrollIntoView = () => {};
window.scrollTo = () => {};
window.matchMedia = (query) => ({
  matches: false,
  media: query,
  addEventListener() {},
  removeEventListener() {},
  addListener() {},
  removeListener() {},
});

beforeEach(() => {
  localStorage.clear();
  favouritesStore.reload();
  workoutStore.reload();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
