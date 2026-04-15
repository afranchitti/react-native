module.exports = function (api) {
  // api.env() cannot be called after api.cache(true); use process.env instead
  const isTest = process.env.NODE_ENV === "test";
  api.cache(true);
  return {
    presets: [
      [
        "babel-preset-expo",
        { jsxImportSource: isTest ? "react" : "nativewind" },
      ],
      ...(isTest ? [] : ["nativewind/babel"]),
    ],
  };
};
