import { showHUD } from "@raycast/api";
import { runOnSelection } from "./lib/actions/command";
import { quickLook } from "./lib/macos/metadata";

export default function Command() {
  return runOnSelection(async (paths) => {
    quickLook(paths);
    await showHUD(paths.length === 1 ? "Quick Look" : `Quick Look: ${paths.length} items`);
  });
}
