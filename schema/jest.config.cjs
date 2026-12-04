/** Jest compiles TypeScript with SWC here: no type checking at test time, `tsc --noEmit` covers that. */
module.exports = {
  testEnvironment: "node",
  roots: ["<rootDir>/src"],
  transform: {
    "^.+\\.ts$": ["@swc/jest"],
  },
};
