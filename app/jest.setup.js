// expo-sqlite's localStorage needs the native module, which Jest does not have. Tests get an in-memory one instead.
jest.mock("expo-sqlite/localStorage/install", () => ({}));
const store = new Map();
Object.defineProperty(globalThis, "localStorage", {
  configurable: true,
  value: {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => store.set(key, String(value)),
    removeItem: (key) => store.delete(key),
    clear: () => store.clear(),
  },
});
