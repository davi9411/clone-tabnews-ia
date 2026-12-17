import { describe, expect, test } from "vitest";
import { getConnectionConfig } from "../../infra/database.js";

// Valores fictícios: o repositório é público e nunca recebe uma URL real.
const SEPARADAS = {
  POSTGRES_HOST: "localhost",
  POSTGRES_PORT: "5432",
  POSTGRES_USER: "usuario_ficticio",
  POSTGRES_DB: "banco_ficticio",
  POSTGRES_PASSWORD: "senha_ficticia",
};

describe("getConnectionConfig", () => {
  test("sem DATABASE_URL usa as credenciais separadas, sem SSL no local", () => {
    const config = getConnectionConfig(SEPARADAS);
    expect(config.connectionString).toBeUndefined();
    expect(config.host).toBe("localhost");
    expect(config.port).toBe(5432);
    expect(config.database).toBe("banco_ficticio");
    expect(config.ssl).toBe(false);
  });

  test("DATABASE_URL tem preferência sobre as credenciais separadas", () => {
    const config = getConnectionConfig({
      ...SEPARADAS,
      DATABASE_URL: "postgresql://u:p@banco.exemplo.invalid/db",
    });
    expect(config.connectionString).toBe(
      "postgresql://u:p@banco.exemplo.invalid/db",
    );
    expect(config.host).toBeUndefined();
  });

  test("conexão remota usa SSL verificando o certificado, mesmo com sslmode na URL", () => {
    const config = getConnectionConfig({
      DATABASE_URL:
        "postgresql://u:p@banco.exemplo.invalid/db?sslmode=require&channel_binding=require",
    });
    expect(config.ssl).toEqual({ rejectUnauthorized: true });
    const url = new URL(config.connectionString);
    expect(url.searchParams.has("sslmode")).toBe(false);
    expect(url.searchParams.get("channel_binding")).toBe("require");
  });

  test("DATABASE_URL apontando para o banco local fica sem SSL", () => {
    const config = getConnectionConfig({
      DATABASE_URL: "postgresql://u:p@localhost:5432/db",
    });
    expect(config.ssl).toBe(false);
  });
});
