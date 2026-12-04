/** Expo's preset with NativeWind's JSX transform, so `className` works on every React Native component. */
module.exports = (api) => {
  api.cache(true);
  return {
    presets: [["babel-preset-expo", { jsxImportSource: "nativewind" }], "nativewind/babel"],
  };
};
