import { createLocalStore, toSavedExercise } from './createLocalStore';

export const LIMITS = { sets: { min: 1, max: 20 }, reps: { min: 1, max: 200 } };
const DEFAULTS = { sets: 3, reps: 10 };

export const isWithinLimits = (field, value) => (
  Number.isInteger(value) && value >= LIMITS[field].min && value <= LIMITS[field].max
);

function cleanEntry(value) {
  const exercise = toSavedExercise(value);
  if (!exercise) return null;
  const number = (field) => (isWithinLimits(field, value[field]) ? value[field] : DEFAULTS[field]);
  return { ...exercise, sets: number('sets'), reps: number('reps'), done: value.done === true };
}

export const workoutStore = createLocalStore('powerpulse:workout', cleanEntry);

export const useWorkout = workoutStore.useItems;

export function addToWorkout(exercise) {
  workoutStore.update((items) => (
    items.some(({ id }) => id === exercise.id) ? items : [...items, cleanEntry({ ...DEFAULTS, ...exercise })]
  ));
}

export function updateWorkoutEntry(id, changes) {
  workoutStore.update((items) => items.map((item) => (
    item.id === id ? cleanEntry({ ...item, ...changes }) : item
  )));
}

export function removeFromWorkout(id) {
  workoutStore.update((items) => items.filter((item) => item.id !== id));
}

/** Moves an entry one place up (-1) or down (+1). */
export function moveWorkoutEntry(id, step) {
  workoutStore.update((items) => {
    const from = items.findIndex((item) => item.id === id);
    const to = from + step;
    if (from < 0 || to < 0 || to >= items.length) return items;
    const next = [...items];
    [next[from], next[to]] = [next[to], next[from]];
    return next;
  });
}

export function startWorkoutOver() {
  workoutStore.update((items) => items.map((item) => ({ ...item, done: false })));
}

export function clearWorkout() {
  workoutStore.update(() => []);
}
