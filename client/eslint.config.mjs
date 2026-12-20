import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // cn comes from @/shared/lib/utils, which knows the custom font sizes.
  // The shadcn CLI writes `from "cn"`: change it after each `shadcn add`.
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/shared/lib/utils.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [{ name: "cn", message: 'Import cn from "@/shared/lib/utils": it is configured with the custom font sizes.' }],
        },
      ],
    },
  },
  // Vendored animation components carry a blanket eslint-disable header (ADR-0029,
  // ADR-0030), even where nothing in them needs it, so don't report it as unused there.
  {
    files: ["src/shared/components/animations/**"],
    linterOptions: { reportUnusedDisableDirectives: "off" },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
