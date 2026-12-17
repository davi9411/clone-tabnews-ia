import vitest from "@vitest/eslint-plugin";
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import prettier from "eslint-config-prettier/flat";

export default defineConfig([
  ...nextVitals,
  // Regras do Vitest só nos arquivos de teste (o mesmo padrão do
  // vitest.config.mjs). Os testes importam describe/test/expect do
  // "vitest", então não precisam dos globals do plugin.
  {
    files: ["tests/**/*.test.js"],
    plugins: { vitest },
    rules: {
      ...vitest.configs.recommended.rules,
    },
  },
  // Desliga as regras de formatação do ESLint: quem formata é o Prettier.
  prettier,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    ".agents/**",
    ".claude/**",
  ]),
]);
