import pg from "pg";

const { Pool, Client } = pg;

let poolInstance = null;

function isLocalDatabaseUrl(connectionString) {
  try {
    const parsed = new URL(connectionString);
    const host = parsed.hostname.toLowerCase();
    const sslMode = parsed.searchParams.get("sslmode");
    if (sslMode === "require" || sslMode === "verify-full" || sslMode === "verify-ca") {
      return false;
    }
    return host === "localhost" || host === "127.0.0.1";
  } catch {
    return false;
  }
}

function buildSslConfig(connectionString) {
  return isLocalDatabaseUrl(connectionString) ? false : { rejectUnauthorized: false };
}

export function getPool() {
  if (poolInstance) {
    return poolInstance;
  }

  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString) {
    throw new Error(
      "DATABASE_URL is not set. Run `neon deploy` in the project root or configure backend/.env"
    );
  }

  poolInstance = new Pool({
    connectionString,
    ssl: buildSslConfig(connectionString),
  });

  poolInstance.on("error", (err) => {
    console.error("Unexpected PostgreSQL pool error:", err);
  });

  return poolInstance;
}

export function createDirectClient() {
  const connectionString = (
    process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL
  )?.trim();

  if (!connectionString) {
    throw new Error(
      "DATABASE_URL_UNPOOLED / DATABASE_URL is not set. Run `neon deploy` in the project root or configure backend/.env"
    );
  }

  return new Client({
    connectionString,
    ssl: buildSslConfig(connectionString),
  });
}

export async function query(text, params) {
  return getPool().query(text, params);
}
