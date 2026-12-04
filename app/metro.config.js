// Expo's Metro config wrapped by NativeWind, which compiles global.css into React Native styles. Metro also bundles
// the .sql migration files, and on web serves expo-sqlite's WebAssembly build with the two headers SharedArrayBuffer
// needs. The same headers are set for Expo Hosting in app.json.
const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const config = getDefaultConfig(__dirname);
config.resolver.sourceExts.push("sql");
config.resolver.assetExts.push("wasm");
config.server.enhanceMiddleware = (middleware) => (req, res, next) => {
  res.setHeader("Cross-Origin-Embedder-Policy", "credentialless");
  res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
  middleware(req, res, next);
};

module.exports = withNativeWind(config, { input: "./src/global.css" });
