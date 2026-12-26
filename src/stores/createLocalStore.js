import { useSyncExternalStore } from 'react';

/**
 * A list kept in localStorage, shared by every component and browser tab.
 * `clean` receives one stored value and returns a valid item, or null to drop
 * it: storage can hold anything an older version, or the user, left there.
 */
export function createLocalStore(key, clean) {
  const listeners = new Set();
  let items = read();

  function read() {
    try {
      const stored = JSON.parse(localStorage.getItem(key));
      if (!Array.isArray(stored)) return [];
      const byId = new Map(stored.map(clean).filter(Boolean).map((item) => [item.id, item]));
      return [...byId.values()];
    } catch {
      return [];
    }
  }

  const emit = () => listeners.forEach((listener) => listener());

  function reload() {
    items = read();
    emit();
  }

  const onStorage = (event) => {
    // A null key means the whole storage was cleared.
    if (event.key === key || event.key === null) reload();
  };

  function subscribe(listener) {
    if (listeners.size === 0) window.addEventListener('storage', onStorage);
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
      if (listeners.size === 0) window.removeEventListener('storage', onStorage);
    };
  }

  return {
    get: () => items,
    reload,
    update(change) {
      items = change(items);
      try {
        localStorage.setItem(key, JSON.stringify(items));
      } catch {
        // Storage is full or blocked: the list still works until the tab closes.
      }
      emit();
    },
    useItems: () => useSyncExternalStore(subscribe, () => items),
  };
}

/** The little we keep about an exercise: enough to list and link it. */
export function toSavedExercise(value) {
  if (!value || typeof value !== 'object') return null;
  const { id, name, bodyPart, target } = value;
  if (!/^\d{1,6}$/.test(id) || typeof name !== 'string' || !name) return null;
  const text = (field) => (typeof field === 'string' ? field : '');
  return { id: String(id), name, bodyPart: text(bodyPart), target: text(target) };
}
