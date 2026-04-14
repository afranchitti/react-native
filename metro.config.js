const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const config = getDefaultConfig(__dirname);

// @opentelemetry/api is a server-side tracing dependency pulled in by
// better-auth's instrumentation module. It is not needed on the client
// and has no React Native implementation, so we stub it out for native
// and web bundles.
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === "@opentelemetry/api") {
    return {
      filePath: require.resolve("./stubs/opentelemetry-api.js"),
      type: "sourceFile",
    };
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = withNativeWind(config, { input: "./global.css" });
