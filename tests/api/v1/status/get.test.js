import { describe, expect, inject, test } from "vitest";
import database from "../../../../infra/database.js";

const baseUrl = inject("baseUrl");

describe("GET /api/v1/status", () => {
  test("responde 200 com a data atual e os dados reais do banco", async () => {
    const antes = Date.now();
    const resposta = await fetch(`${baseUrl}/api/v1/status`);
    const depois = Date.now();
    expect(resposta.status).toBe(200);

    const corpo = await resposta.json();

    // A data precisa estar em ISO 8601 e ter sido gerada nesta requisição.
    expect(corpo.updated_at).toBe(new Date(corpo.updated_at).toISOString());
    const updatedAt = Date.parse(corpo.updated_at);
    expect(updatedAt).toBeGreaterThanOrEqual(antes - 1_000);
    expect(updatedAt).toBeLessThanOrEqual(depois + 1_000);

    // Compara com o que o próprio banco responde, sem valores fixos.
    const { version, max_connections, opened_connections } =
      corpo.dependencies.database;

    const versaoNoBanco = await database.query("SHOW server_version;");
    expect(version).toBe(versaoNoBanco.rows[0].server_version.split(" ")[0]);

    const maximoNoBanco = await database.query("SHOW max_connections;");
    expect(max_connections).toBe(Number(maximoNoBanco.rows[0].max_connections));

    // A conexão da própria rota está aberta quando ela conta, então há pelo
    // menos uma, e nunca mais que o máximo.
    expect(Number.isInteger(opened_connections)).toBe(true);
    expect(opened_connections).toBeGreaterThanOrEqual(1);
    expect(opened_connections).toBeLessThanOrEqual(max_connections);
  });
});

// QUEBRA PROPOSITAL para testar o CI: teste sem nenhum expect.
describe("GET /api/v1/status sem expect", () => {
  test("faz a requisição mas não confere nada", async () => {
    await fetch(`${baseUrl}/api/v1/status`);
  });
});
