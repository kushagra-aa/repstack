module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      ["babel-preset-expo", { jsxImportSource: "nativewind" }],
      "nativewind/babel",
    ],
    plugins: [
      [
        "babel-plugin-module-resolver",
        {
          root: ["./src"],
          alias: {
            "@credmicro/db": "../packages/db/src",
            "@credmicro/types": "../packages/types/src",
            "@credmicro/server": "../packages/server/src",
            "@credmicro/lib": "../packages/lib/src",
          },
        },
      ],
    ],
  };
};
