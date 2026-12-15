import next from "@next/eslint-plugin-next";
import { defineConfig, globalIgnores } from "eslint/config";
import tseslint from "typescript-eslint";

export default defineConfig([
  globalIgnores([
    "**/.next/**",
    "**/dist/**",
    "**/next-env.d.ts",
    "**/.aws-sam/**",
    ".github/modernize/**",
  ]),
  {
    files: ["apps/frontend/src/**/*.{ts,tsx}"],
    extends: [next.configs["core-web-vitals"]],
    settings: { next: { rootDir: "apps/frontend/" } },
  },
  {
    files: ["apps/*/{src,test}/**/*.{ts,tsx,mts}", "packages/*/src/**/*.ts"],
    extends: [tseslint.configs.recommended],
  },
]);
