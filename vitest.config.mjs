import { defineConfig } from "vitest/config";

// O `next start` roda em modo produção e não lê o .env.development. Carregar
// aqui coloca as credenciais do banco local no process.env, que é herdado
// pelo servidor do globalSetup e pelos testes que consultam o banco.
process.loadEnvFile(".env.development");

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
