import { describe, expect, it } from "vitest";
import pkg from "../../extension/package.json";

// https://developers.raycast.com/basics/prepare-an-extension-for-store
describe("Store listing", () => {
  it("has a description of 50 to 155 characters", () => {
    expect(pkg.description.length).toBeGreaterThanOrEqual(50);
    expect(pkg.description.length).toBeLessThanOrEqual(155);
  });
});
