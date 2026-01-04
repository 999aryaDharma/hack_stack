module.exports = function (api) {
  api.cache(true);
  return {
    presets: ["babel-preset-expo"],
    plugins: [
      "react-native-reanimated/plugin", // Must be last
      [
        "module-resolver",
        {
          root: ["./src"],
          alias: {
            "@": "./src",
            "@/components": "./src/components",
            "@/features": "./src/features",
            "@/core": "./src/core",
            "@/types": "./src/types",
            "@/utils": "./src/utils",
            "@/store": "./src/store",
            "@/constants": "./src/constants",
          },
        },
      ],
    ],
  };
};
