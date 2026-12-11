import database from "../../../../infra/database.js";

// O status precisa refletir o banco no momento da requisição, nunca um
// valor gerado no build.
export const dynamic = "force-dynamic";

export async function GET() {
  const updatedAt = new Date().toISOString();

  const versionResult = await database.query("SHOW server_version;");
  // "19.0 (Debian 19.0-2.pgdg13+1)" vira "19.0".
  // QUEBRA PROPOSITAL para testar o CI: troca o 19 do banco por 18.
  const version = versionResult.rows[0].server_version
    .split(" ")[0]
    .replace(/^19/, "18");

  const maxConnectionsResult = await database.query("SHOW max_connections;");
  const maxConnections = Number(maxConnectionsResult.rows[0].max_connections);

  // O nome do banco vai como parâmetro, nunca concatenado no SQL.
  const openedConnectionsResult = await database.query({
    text: "SELECT count(*)::int AS opened_connections FROM pg_stat_activity WHERE datname = $1;",
    values: [process.env.POSTGRES_DB],
  });
  const openedConnections = openedConnectionsResult.rows[0].opened_connections;

  return Response.json({
    updated_at: updatedAt,
    dependencies: {
      database: {
        version,
        max_connections: maxConnections,
        opened_connections: openedConnections,
      },
    },
  });
}
