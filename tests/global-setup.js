import { spawn } from "node:child_process";
import { once } from "node:events";
import { createRequire } from "node:module";
import database from "../infra/database.js";

const require = createRequire(import.meta.url);
const NEXT_BIN = require.resolve("next/dist/bin/next");

// Porta própria para não brigar com um `npm run dev` aberto na 3000.
const PORT = process.env.TEST_PORT || "3100";
const BASE_URL = `http://localhost:${PORT}`;
const TIMEOUT_MS = 30_000;

async function esperarServidor(servidor) {
  const limite = Date.now() + TIMEOUT_MS;
  while (Date.now() < limite) {
    if (servidor.exitCode !== null) {
      throw new Error(`next start saiu com código ${servidor.exitCode}`);
    }
    try {
      await fetch(BASE_URL);
      return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
  }
  throw new Error(`servidor não respondeu em ${BASE_URL} em ${TIMEOUT_MS} ms`);
}

// O container pode estar de pé antes de o Postgres aceitar conexões, então
// tenta até uma consulta funcionar.
async function esperarBanco() {
  const limite = Date.now() + TIMEOUT_MS;
  let ultimoErro;
  while (Date.now() < limite) {
    try {
      await database.query("SELECT 1;");
      return;
    } catch (erro) {
      ultimoErro = erro;
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
  }
  throw new Error(
    // Só o código do erro: a mensagem do pg pode trazer host e usuário.
    `banco não respondeu em ${TIMEOUT_MS} ms (rodou "npm run services:up"?): ${ultimoErro?.code ?? "sem código"}`,
  );
}

async function desligar(servidor) {
  if (servidor.exitCode !== null || servidor.signalCode !== null) return;
  const saida = once(servidor, "exit");
  servidor.kill("SIGTERM");
  await saida;
}

// Chamado pelo Vitest uma vez antes de todos os testes. A função retornada
// é o teardown, executado no fim mesmo que algum teste falhe.
export default async function setup(project) {
  await esperarBanco();

  // Usa o node direto (sem npx) para que o processo morto seja o próprio
  // servidor, e não um wrapper que deixaria o Next órfão.
  const servidor = spawn(
    process.execPath,
    [NEXT_BIN, "start", "--port", PORT],
    {
      stdio: ["ignore", "ignore", "inherit"],
    },
  );

  try {
    await esperarServidor(servidor);
  } catch (erro) {
    await desligar(servidor);
    throw erro;
  }

  project.provide("baseUrl", BASE_URL);

  return () => desligar(servidor);
}
