declare module "@react-native/eslint-plugin" {
  import { ESLint, Linter } from "eslint";

  const plugin: ESLint.Plugin & {
    configs?: {
      recommended?: Linter.Config;
      all?: Linter.Config;
    };
  };

  export default plugin;
}
