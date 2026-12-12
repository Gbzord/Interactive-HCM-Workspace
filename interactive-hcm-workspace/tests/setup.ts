import "@testing-library/jest-dom/vitest";

let nextTestId = 0;
Object.defineProperty(globalThis.crypto, "randomUUID", {
  configurable: true,
  value: () => `test-${++nextTestId}`,
});
