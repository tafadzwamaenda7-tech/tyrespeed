import { Pool, type PoolClient } from "pg";
import { supabaseDbUrl } from "@/lib/supabase/config";

const globalForPg = globalThis as unknown as {
  tyrespeedPgPool?: Pool;
};

/** Lazily create one pool per server process. Connection failures are not cached. */
export function getPool(): Pool | null {
  const connectionString = supabaseDbUrl();
  if (!connectionString) return null;

  if (!globalForPg.tyrespeedPgPool) {
    globalForPg.tyrespeedPgPool = new Pool({
      connectionString,
      max: 5,
      connectionTimeoutMillis: 5_000,
      ssl: { rejectUnauthorized: false },
    });
  }

  return globalForPg.tyrespeedPgPool;
}

export async function withPgClient<T>(
  work: (client: PoolClient) => Promise<T>,
): Promise<T | null> {
  const pool = getPool();
  if (!pool) return null;

  const client = await pool.connect();
  try {
    return await work(client);
  } finally {
    client.release();
  }
}
