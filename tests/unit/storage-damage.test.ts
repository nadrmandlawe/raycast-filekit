import { beforeEach, describe, expect, it, vi } from "vitest";

const api = vi.hoisted(() => ({
  toasts: [] as { title: string; message?: string }[],
  launchType: "userInitiated",
}));
vi.mock("@raycast/api", async (original) => {
  const real = await original<Record<string, unknown>>();
  return {
    ...real,
    environment: {
      ...(real.environment as object),
      get launchType() {
        return api.launchType;
      },
    },
    showToast: async (t: { title: string; message?: string }) => {
      if (api.launchType === "background") throw new Error("Toasts aren't available in the background");
      api.toasts.push(t);
    },
  };
});

/** Starts a command the way Raycast does: modules load again, and only LocalStorage carries over. */
async function launch(launchType: "userInitiated" | "background") {
  vi.resetModules();
  api.launchType = launchType;
  const { raycastStorage } = await import("../../extension/src/lib/storage/kv");
  return raycastStorage;
}
async function openHome() {
  const { createHomeStore } = await import("../../extension/src/lib/home/state");
  await createHomeStore(await launch("userInitiated")).read();
  await new Promise((r) => setTimeout(r, 5));
}

describe("damaged data", () => {
  const KEYS = ["automations", "workflows"];
  beforeEach(async () => {
    const storage = await launch("userInitiated");
    for (const k of KEYS) {
      await storage.removeItem(k);
      await storage.removeItem(`${k}.damaged`);
    }
    await storage.removeItem("damage-notices");
    api.toasts.length = 0;
  });

  it("found by a background run is reported once, the next time someone opens FileKit", async () => {
    const storage = await launch("background");
    for (const k of KEYS) await storage.setItem(k, "{ not json");
    const { default: runAutomations } = await import("../../extension/src/run-automations");
    await runAutomations();
    expect(api.toasts).toEqual([]);
    expect(await storage.getItem("automations.damaged")).toBe("{ not json");

    await openHome();
    expect(api.toasts).toHaveLength(1);
    for (const k of KEYS) expect(api.toasts[0].message).toContain(`${k}.damaged`);

    await openHome();
    expect(api.toasts).toHaveLength(1);
  });

  it("found by a command someone opened is reported right away", async () => {
    const storage = await launch("userInitiated");
    await storage.setItem("workflows", "{ not json");
    const { createWorkflowStore } = await import("../../extension/src/lib/workflows/engine");
    expect(await createWorkflowStore(storage).read()).toEqual([]);
    expect(api.toasts).toHaveLength(1);
    expect(await storage.getItem("damage-notices")).toBeUndefined();
  });
});
