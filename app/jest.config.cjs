/** jest-expo compiles with the same Babel preset as the app, so tests see the code Metro ships. */
module.exports = {
  preset: "jest-expo",
  roots: ["<rootDir>/src"],
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
  },
};
