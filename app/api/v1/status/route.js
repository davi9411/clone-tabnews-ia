import database from "../../../../infra/database.js";

// O status precisa refletir o banco no momento da requisição, nunca um
// valor gerado no build.
export const dynamic = "force-dynamic";

export async function GET() {
  const updatedAt = new Date().toISOString();

  try {
    const versionResult = await database.query("SHOW server_version;");
    // "19.0 (Debian 19.0-2.pgdg13+1)" vira "19.0".
    const version = versionResult.rows[0].server_version.split(" ")[0];

    const maxConnectionsResult = await database.query("SHOW max_connections;");
    const maxConnections = Number(maxConnectionsResult.rows[0].max_connections);

    // current_database() vale tanto para a DATABASE_URL quanto para as
    // credenciais separadas, sem depender de qual variável foi usada.
    const openedConnectionsResult = await database.query(
      "SELECT count(*)::int AS opened_connections FROM pg_stat_activity WHERE datname = current_database();",
    );
    const openedConnections =
      openedConnectionsResult.rows[0].opened_connections;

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
  } catch (erro) {
    // A mensagem do pg pode trazer host, porta ou usuário. O repositório e
    // os logs não podem expor isso, então só o código do erro é registrado
    // e a resposta é genérica.
    console.error("Falha ao consultar o banco no status:", erro?.code ?? "?");
    return Response.json(
      {
        updated_at: updatedAt,
        error: "Não foi possível consultar o banco de dados.",
      },
      { status: 503 },
    );
  }
}
