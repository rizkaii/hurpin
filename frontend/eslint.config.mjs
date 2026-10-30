import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
  {
    // eslint-config-next 16 ships the experimental React Compiler lint rules
    // at "error" severity. They flag patterns that are intentional in this
    // app and not actual bugs:
    //   - set-state-in-effect: hydration guards (e.g. setReady(true)) and
    //     reading localStorage-backed progress inside an effect, which is the
    //     correct place to touch browser-only APIs in a client component.
    //   - purity / immutability: decorative randomness (Math.random() for
    //     bubble/letter positioning) computed during render in the mini-games.
    // We keep them as warnings so they stay visible without blocking CI.
    // Revisit when adopting the React Compiler, which handles these natively.
    rules: {
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/purity": "warn",
      "react-hooks/immutability": "warn",
      "@typescript-eslint/no-unused-vars": [
        "warn",
        {
          "argsIgnorePattern": "^_",
          "varsIgnorePattern": "^_",
          "caughtErrorsIgnorePattern": "^_"
        }
      ],
      "react/no-unescaped-entities": "warn",
    },
  },
]);

export default eslintConfig;
