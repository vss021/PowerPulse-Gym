/**
 * In-memory LRU cache with a TTL per entry and a cap on total bytes.
 * A Map iterates in insertion order, so re-inserting on read keeps the least
 * recently used entry first.
 */
export function createCache({ maxBytes, now = Date.now }) {
  const entries = new Map();
  let bytes = 0;

  const remove = (key) => {
    const entry = entries.get(key);
    if (!entry) return;
    bytes -= entry.size;
    entries.delete(key);
  };

  return {
    get(key) {
      const entry = entries.get(key);
      if (!entry) return undefined;
      if (entry.expiresAt <= now()) {
        remove(key);
        return undefined;
      }
      entries.delete(key);
      entries.set(key, entry);
      return entry.value;
    },
    set(key, value, { size, ttlMs }) {
      remove(key);
      if (ttlMs <= 0 || size > maxBytes) return;
      entries.set(key, { value, size, expiresAt: now() + ttlMs });
      bytes += size;
      while (bytes > maxBytes) remove(entries.keys().next().value);
    },
    get bytes() {
      return bytes;
    },
  };
}
