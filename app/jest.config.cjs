/** jest-expo compiles with the same Babel preset as the app, so tests see the code Metro ships. */
module.exports = {
  preset: "jest-expo",
  roots: ["<rootDir>/src"],
  setupFiles: ["<rootDir>/jest.setup.js"],
  // A file's first render also loads React Native and NativeWind, which can take over 5 s on a cold CI runner.
  testTimeout: 15000,
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
  },
};
