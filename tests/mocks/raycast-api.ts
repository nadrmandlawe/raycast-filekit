// Minimal stand-in so modules that import @raycast/api can load under Vitest.
const store = new Map<string, string>();

export const LocalStorage = {
  getItem: async (key: string) => store.get(key),
  setItem: async (key: string, value: string) => {
    store.set(key, value);
  },
  removeItem: async (key: string) => {
    store.delete(key);
  },
};

export const Clipboard = { read: async () => ({ text: "" }), copy: async () => undefined };
export const Icon = new Proxy({}, { get: (_, key) => String(key) });
export const Alert = { ActionStyle: { Destructive: "destructive", Default: "default", Cancel: "cancel" } };
export const Toast = { Style: { Failure: "failure", Success: "success", Animated: "animated" } };
export const confirmAlert = async () => true;
export const showHUD = async () => undefined;
export const showToast = async () => undefined;
export const showInFinder = async () => undefined;
export const open = async () => undefined;
export const trash = async () => undefined;
export const getPreferenceValues = () => ({});

export const environment = {
  supportPath: `${process.env.TMPDIR ?? "/tmp"}/filekit-test-support`,
  launchType: "userInitiated",
  canAccess: () => false,
};
export const LaunchType = { UserInitiated: "userInitiated", Background: "background" };
export const AI = { ask: async () => "" };
