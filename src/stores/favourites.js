import { createLocalStore, toSavedExercise } from './createLocalStore';

export const favouritesStore = createLocalStore('powerpulse:favourites', toSavedExercise);

export const useFavourites = favouritesStore.useItems;

export function toggleFavourite(exercise) {
  favouritesStore.update((items) => (
    items.some(({ id }) => id === exercise.id)
      ? items.filter(({ id }) => id !== exercise.id)
      : [toSavedExercise(exercise), ...items]
  ));
}
