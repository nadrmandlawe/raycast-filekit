import { LocalStorage } from "@raycast/api";
import type { KeyValueStore } from "./versioned";

export const raycastStorage: KeyValueStore = {
  getItem: (key) => LocalStorage.getItem(key),
  setItem: (key, value) => LocalStorage.setItem(key, value),
  removeItem: (key) => LocalStorage.removeItem(key),
};
