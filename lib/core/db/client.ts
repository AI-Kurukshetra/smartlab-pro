import { Pool, QueryResultRow } from "pg";

type GlobalWithPg = typeof globalThis & {
  __smartlabPgPool?: Pool;
};

function getConnectionString(): string {
  const value = process.env.DATABASE_URL ?? process.env.SUPABASE_DB_URL;
  if (!value) {
    throw new Error("Missing DATABASE_URL (or SUPABASE_DB_URL) environment variable");
  }

  return value;
}

function createPool(): Pool {
  return new Pool({
    connectionString: getConnectionString(),
    ssl: { rejectUnauthorized: false },
    max: 10,
  });
}

function getPool(): Pool {
  const globalWithPg = globalThis as GlobalWithPg;

  if (!globalWithPg.__smartlabPgPool) {
    globalWithPg.__smartlabPgPool = createPool();
  }

  return globalWithPg.__smartlabPgPool;
}

export async function dbQuery<T extends QueryResultRow>(
  text: string,
  params: unknown[] = [],
): Promise<T[]> {
  const result = await getPool().query<T>(text, params);
  return result.rows;
}
