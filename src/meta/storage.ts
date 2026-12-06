/**
 * Key/value persistence. Uses window.localStorage when it exists and accepts writes; otherwise (node, private mode,
 * storage disabled) an in-memory map, so meta works headless. Resolved lazily on first use, never at module load.
 */
export interface KeyValueStore {
  get(key: string): string | null;
  set(key: string, value: string): void;
  remove(key: string): void;
}

export function createMemoryStore(): KeyValueStore {
  const map = new Map<string, string>();
  return {
    get: (key) => map.get(key) ?? null,
    set: (key, value) => void map.set(key, value),
    remove: (key) => void map.delete(key),
  };
}

function tryLocalStorage(): KeyValueStore | null {
  try {
    // go through window so node (which warns on bare localStorage access) takes the memory path quietly
    const ls = (globalThis as { window?: { localStorage?: Storage } }).window?.localStorage;
    if (!ls || typeof ls.getItem !== 'function') return null;
    const probe = '__dungeonrush_probe__';
    ls.setItem(probe, '1');
    ls.removeItem(probe);
    return {
      get: (key) => ls.getItem(key),
      set: (key, value) => ls.setItem(key, value),
      remove: (key) => ls.removeItem(key),
    };
  } catch {
    return null;
  }
}

let store: KeyValueStore | null = null;

export function getStore(): KeyValueStore {
  if (!store) store = tryLocalStorage() ?? createMemoryStore();
  return store;
}

/** swap the backing store (tests, or a host that persists elsewhere) */
export function setStore(next: KeyValueStore): void {
  store = next;
}
