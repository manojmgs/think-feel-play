import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";

export default tseslint.config(
  { ignores: ["dist", "coverage", "playwright-report", "test-results"] },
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
      // Phase 6: Complexity gates (PRODUCTION_ROADMAP.md Task 4.1)
      "complexity": ["error", 10],
      "max-depth": ["warn", 4],
      "max-lines-per-function": ["warn", { max: 60, skipBlankLines: true, skipComments: true }],
      // Phase 6: Enforce DI — no direct localStorage outside adapters
      "no-restricted-globals": ["warn", {
        "name": "localStorage",
        "message": "Use IStoragePort via DI instead of direct localStorage access. See REFACTORING_PLAN_V2.md Phase 3."
      }],
    },
  },
  {
    files: ["vite.config.ts", "vitest.config.ts", "vitest.setup.ts"],
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
  },
  // Legacy auth entrypoints remain isolated until the full modal split lands.
  {
    files: ["src/components/auth/AuthModal.tsx", "src/pages/AuthCallbackPage.tsx"],
    rules: {
      "complexity": "off",
      "max-lines-per-function": "off",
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
      // Adapters ARE the boundary — they may use localStorage directly
      "no-restricted-globals": "off",
    },
  },
  // Adapters in _platform/infra/ may also use localStorage
  {
    files: ["src/**/game/_platform/infra/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-globals": "off",
    },
  },
);
