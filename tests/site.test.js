import { describe, expect, inject, test } from "vitest";

const baseUrl = inject("baseUrl");

describe("GET /", () => {
  test("responde 200 e mostra que o TabNews está sendo reconstruído", async () => {
    const resposta = await fetch(`${baseUrl}/`);
    expect(resposta.status).toBe(200);

    const html = await resposta.text();
    expect(html).toContain("reconstruindo o TabNews");
  });
});

describe("GET em endereço que não existe", () => {
  test("responde 404", async () => {
    const resposta = await fetch(`${baseUrl}/pagina-que-nao-existe`);
    expect(resposta.status).toBe(404);
  });
});
