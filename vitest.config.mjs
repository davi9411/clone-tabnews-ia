import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // A home é um Server Component async, que o Vitest não renderiza (ver
    // node_modules/next/dist/docs/01-app/02-guides/testing/vitest.md). Por
    // isso os testes falam HTTP com o servidor de produção de verdade, que
    // o globalSetup liga antes da suíte e desliga no fim.
    environment: "node",
    include: ["tests/**/*.test.js"],
    globalSetup: ["tests/global-setup.js"],
  },
});
