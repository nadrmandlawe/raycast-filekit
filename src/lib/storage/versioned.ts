export type KeyValueStore = {
  getItem: (key: string) => Promise<unknown>;
  setItem: (key: string, value: string) => Promise<void>;
  removeItem: (key: string) => Promise<void>;
};

export interface VersionedSpec<T> {
  key: string;
  version: number;
  fallback: () => T;
  /** Returns a clean value, or undefined when `data` is not a valid document of the current version. */
  validate: (data: unknown) => T | undefined;
  /** Upgrades data saved by an older version. Returns undefined when it can't. */
  migrate?: (fromVersion: number, data: unknown) => unknown;
}

export interface VersionedStore<T> {
  read: () => Promise<T>;
  write: (value: T) => Promise<void>;
  update: (change: (current: T) => T) => Promise<T>;
  clear: () => Promise<void>;
}

const DANGEROUS_KEYS = new Set(["__proto__", "constructor", "prototype"]);

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function hasDangerousKey(value: unknown, depth = 0): boolean {
  if (depth > 12 || value === null || typeof value !== "object") {
    return false;
  }
  if (Array.isArray(value)) {
    return value.some((entry) => hasDangerousKey(entry, depth + 1));
  }
  return Object.keys(value).some(
    (key) => DANGEROUS_KEYS.has(key) || hasDangerousKey((value as Record<string, unknown>)[key], depth + 1),
  );
}

export function decodeDocument<T>(raw: unknown, spec: VersionedSpec<T>): T {
  if (typeof raw !== "string") {
    return spec.fallback();
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return spec.fallback();
  }
  if (!isRecord(parsed) || hasDangerousKey(parsed) || typeof parsed.version !== "number") {
    return spec.fallback();
  }
  let data: unknown = parsed.data;
  if (parsed.version > spec.version) {
    return spec.fallback();
  }
  if (parsed.version < spec.version) {
    data = spec.migrate?.(parsed.version, data);
    if (data === undefined) {
      return spec.fallback();
    }
  }
  return spec.validate(data) ?? spec.fallback();
}

export function encodeDocument<T>(value: T, spec: VersionedSpec<T>): string {
  return JSON.stringify({ version: spec.version, data: value });
}

export function createVersionedStore<T>(storage: KeyValueStore, spec: VersionedSpec<T>): VersionedStore<T> {
  let tail: Promise<unknown> = Promise.resolve();
  const serial = <R>(work: () => Promise<R>): Promise<R> => {
    const run = tail.then(work, work);
    tail = run.catch(() => undefined);
    return run;
  };

  const readNow = async () => decodeDocument(await storage.getItem(spec.key), spec);

  return {
    read: () => serial(readNow),
    write: (value) => serial(() => storage.setItem(spec.key, encodeDocument(value, spec))),
    update: (change) =>
      serial(async () => {
        const next = change(await readNow());
        await storage.setItem(spec.key, encodeDocument(next, spec));
        return next;
      }),
    clear: () => serial(() => storage.removeItem(spec.key)),
  };
}

export function createMemoryStore(
  initial: Record<string, string> = {},
): KeyValueStore & { dump: () => Record<string, string> } {
  const data = new Map(Object.entries(initial));
  return {
    getItem: async (key) => data.get(key),
    setItem: async (key, value) => {
      data.set(key, value);
    },
    removeItem: async (key) => {
      data.delete(key);
    },
    dump: () => Object.fromEntries(data),
  };
}
