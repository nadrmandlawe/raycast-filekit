import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      "@raycast/api": here("./tests/mocks/raycast-api.ts"),
      // One React for the extension's code and react-dom (render tests): the workspace's copy.
      "react/jsx-runtime": here("./node_modules/react/jsx-runtime.js"),
      "react/jsx-dev-runtime": here("./node_modules/react/jsx-dev-runtime.js"),
      react: here("./node_modules/react/index.js"),
    },
  },
  test: {
    include: ["tests/**/*.test.ts"],
    // The 100,000-file test runs on its own: npm run stress.
    exclude: ["tests/stress/**", "**/node_modules/**"],
    environment: "node",
    // So @raycast/utils (usePromise) also gets the mocked @raycast/api in render tests.
    server: { deps: { inline: ["@raycast/utils"] } },
    coverage: {
      provider: "v8",
      // The filesystem and operation engines carry FileKit's safety guarantees; keep them well tested.
      include: [
        "extension/src/lib/{filesystem,operations,rename,archive,organize,scan,workflows,pdf,native,media,search,security,sync,intelligence}/**",
      ],
      reporter: ["text-summary"],
      thresholds: { lines: 95, functions: 89 },
    },
  },
});
