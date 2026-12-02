// Measures how long each built command takes to load (module evaluation), with a stub Raycast API.
// Usage: npm run build && npm run measure:startup  (reads ~/.config/raycast/extensions/filekit or a path argument)
const fs = require("fs");
const os = require("os");
const path = require("path");
const Module = require("module");

const dir = process.argv[2] ?? path.join(os.homedir(), ".config/raycast/extensions/filekit");
const handler = {
  get: (t, k) => (k === "__esModule" ? false : k in t ? t[k] : new Proxy(function () {}, handler)),
  apply: () => undefined,
};
const stub = new Proxy({}, handler);
const load = Module._load;
Module._load = (request, ...rest) =>
  request === "@raycast/api" || request === "react" || request.startsWith("react/") ? stub : load(request, ...rest);

const rows = fs
  .readdirSync(dir)
  .filter((f) => f.endsWith(".js"))
  .map((f) => {
    const start = process.hrtime.bigint();
    try {
      require(path.join(dir, f));
      return [Number(process.hrtime.bigint() - start) / 1e6, f];
    } catch (error) {
      return [Number.NaN, `${f} (${String(error.message).slice(0, 60)})`];
    }
  })
  .sort((a, b) => b[0] - a[0]);
for (const [ms, f] of rows) console.log(`${ms.toFixed(1).padStart(7)} ms  ${f}`);
const worst = Math.max(...rows.map((r) => r[0]).filter(Number.isFinite));
console.log(`\nSlowest: ${worst.toFixed(1)} ms (target ≤ 500 ms)`);
process.exit(worst <= 500 ? 0 : 1);
