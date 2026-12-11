import { Client } from "pg";

// Abre uma conexão por consulta e sempre a fecha no fim, mesmo com erro,
// para não deixar conexões penduradas no banco.
async function query(consulta) {
  const client = new Client({
    host: process.env.POSTGRES_HOST,
    port: Number(process.env.POSTGRES_PORT),
    user: process.env.POSTGRES_USER,
    database: process.env.POSTGRES_DB,
    password: process.env.POSTGRES_PASSWORD,
    connectionTimeoutMillis: 5_000,
  });

  try {
    await client.connect();
    return await client.query(consulta);
  } finally {
    await client.end();
  }
}

const database = { query };

export default database;
