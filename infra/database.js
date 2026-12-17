import { Client } from "pg";

const HOSTS_LOCAIS = new Set(["localhost", "127.0.0.1", "::1", "[::1]"]);

// Parâmetros de SSL que podem vir na URL (o Neon manda `sslmode=require`).
// Eles saem da URL porque o `pg` deixa a URL sobrescrever a opção `ssl`, e
// quem decide o SSL é a função abaixo, sempre com verificação do certificado.
const PARAMETROS_SSL = [
  "ssl",
  "sslmode",
  "sslcert",
  "sslkey",
  "sslrootcert",
  "uselibpqcompat",
];

// Conexão remota usa SSL verificando a cadeia e o nome do host no
// certificado. O Postgres local do Docker não tem SSL.
function configurarSsl(host) {
  return HOSTS_LOCAIS.has(host) ? false : { rejectUnauthorized: true };
}

// Na Vercel existe DATABASE_URL (Neon) e ela tem preferência. Sem ela, usa
// as credenciais separadas do .env.development.
export function getConnectionConfig(env = process.env) {
  if (env.DATABASE_URL) {
    const url = new URL(env.DATABASE_URL);
    for (const parametro of PARAMETROS_SSL) url.searchParams.delete(parametro);
    return {
      connectionString: url.toString(),
      ssl: configurarSsl(url.hostname),
      connectionTimeoutMillis: 5_000,
    };
  }

  return {
    host: env.POSTGRES_HOST,
    port: Number(env.POSTGRES_PORT),
    user: env.POSTGRES_USER,
    database: env.POSTGRES_DB,
    password: env.POSTGRES_PASSWORD,
    ssl: configurarSsl(env.POSTGRES_HOST),
    connectionTimeoutMillis: 5_000,
  };
}

// Abre uma conexão por consulta e sempre a fecha no fim, mesmo com erro,
// para não deixar conexões penduradas no banco.
async function query(consulta) {
  const client = new Client(getConnectionConfig());

  try {
    await client.connect();
    return await client.query(consulta);
  } finally {
    await client.end();
  }
}

const database = { query };

export default database;
