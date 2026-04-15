import "@testing-library/react-native/matchers";

// Silence React Native prop warnings and act() logs that clutter test output
const originalError = console.error.bind(console);
beforeAll(() => {
  console.error = (...args: unknown[]) => {
    const msg = String(args[0]);
    if (
      msg.includes("Warning:") ||
      msg.includes("act(") ||
      msg.includes("Each child in a list")
    )
      return;
    originalError(...args);
  };
});
afterAll(() => {
  console.error = originalError;
});
