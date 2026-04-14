/** @type {import('jest').Config} */
module.exports = {
  preset: "jest-expo",
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/$1",
    // Stub expo's winter (WinterCG) runtime — it installs lazy getters that
    // require native-only modules and are incompatible with Jest 30's stricter
    // module-scope checks. The globals it polyfills (URLSearchParams,
    // structuredClone, etc.) are already available natively in Node 18+.
    "^expo/src/winter$": "<rootDir>/__mocks__/empty.js",
    "^expo/src/winter/(.*)$": "<rootDir>/__mocks__/empty.js",
  },
  testMatch: ["**/__tests__/**/*.[jt]s?(x)"],
  collectCoverageFrom: [
    "lib/**/*.{ts,tsx}",
    "components/**/*.{ts,tsx}",
    "!lib/auth.ts",
    "!lib/auth.native.ts",
    "!lib/db.ts",
  ],
  // Transform everything except packages that are CommonJS-safe
  transformIgnorePatterns: [
    "node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@unimodules/.*|unimodules|sentry-expo|native-base|react-native-svg|nativewind)",
  ],
};
