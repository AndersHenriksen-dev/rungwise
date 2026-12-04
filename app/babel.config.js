/**
 * Expo's preset with NativeWind's JSX transform, so `className` works on every React Native component. Drizzle's
 * generated migrations import .sql files; inline-import turns each into a string at build time.
 */
module.exports = (api) => {
  api.cache(true);
  return {
    presets: [["babel-preset-expo", { jsxImportSource: "nativewind" }], "nativewind/babel"],
    plugins: [["inline-import", { extensions: [".sql"] }]],
  };
};
