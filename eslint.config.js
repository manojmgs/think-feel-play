import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";

export default tseslint.config(
  { ignores: ["dist"] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      "react-refresh/only-export-components": ["warn", { allowConstantExport: true }],
      "@typescript-eslint/no-unused-vars": ["warn", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
    },
  },
  // Domain boundary: domain code must be pure and not import UI/framework/infrastructure directly.
  {
    files: ["src/**/domain/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                // UI + app framework
                "react",
                "react-dom",
                "**/components/**",
                "**/contexts/**",
                "**/hooks/**",
                // Infrastructure + effects
                "**/services/**",
              ],
              message:
                "Domain modules must stay pure: don't import UI/framework/services/contexts/hooks. Use ports/adapters and pass dependencies in.",
            },
            {
              group: ["**/infra/**"],
              message:
                "Domain modules must not import infra. Define a port in domain and implement it in infra.",
            },
          ],
        },
      ],
    },
  },
  // Infra boundary: infra can depend on domain + services, but must not pull UI components.
  {
    files: ["src/**/infra/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["**/components/**"],
              message:
                "Infra modules should not import UI components. Return plain data/types and let UI render.",
            },
          ],
        },
      ],
    },
  },
);
