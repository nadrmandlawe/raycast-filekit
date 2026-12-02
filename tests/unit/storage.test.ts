import { describe, expect, it } from "vitest";
import {
  createMemoryStore,
  createVersionedStore,
  decodeDocument,
  type VersionedSpec,
} from "../../src/lib/storage/versioned";

interface Doc {
  count: number;
}

const spec: VersionedSpec<Doc> = {
  key: "doc",
  version: 2,
  fallback: () => ({ count: 0 }),
  validate: (data) =>
    typeof data === "object" && data !== null && typeof (data as Doc).count === "number"
      ? { count: (data as Doc).count }
      : undefined,
  migrate: (from, data) => (from === 1 && typeof data === "number" ? { count: data } : undefined),
};

describe("versioned storage", () => {
  it("falls back on missing, corrupt, future or dangerous data", () => {
    expect(decodeDocument(undefined, spec)).toEqual({ count: 0 });
    expect(decodeDocument("{oops", spec)).toEqual({ count: 0 });
    expect(decodeDocument(JSON.stringify({ version: 3, data: { count: 9 } }), spec)).toEqual({ count: 0 });
    expect(decodeDocument('{"version":2,"data":{"count":1,"__proto__":{"x":1}}}', spec)).toEqual({ count: 0 });
    expect(decodeDocument(JSON.stringify({ version: 2, data: { count: "1" } }), spec)).toEqual({ count: 0 });
  });

  it("migrates older versions", () => {
    expect(decodeDocument(JSON.stringify({ version: 1, data: 5 }), spec)).toEqual({ count: 5 });
    expect(decodeDocument(JSON.stringify({ version: 1, data: "x" }), spec)).toEqual({ count: 0 });
  });

  it("serialises concurrent updates", async () => {
    const store = createVersionedStore(createMemoryStore(), spec);
    await Promise.all(Array.from({ length: 25 }, () => store.update((d) => ({ count: d.count + 1 }))));
    expect(await store.read()).toEqual({ count: 25 });
  });
});
