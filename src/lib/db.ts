import "server-only";
import { Pool } from "pg";

/**
 * This dashboard's own tiny database — ONLY admin accounts for this
 * dashboard. Completely separate from KAAMORA's production database;
 * nothing here is shared with or reachable from the KAAMORA codebase.
 */

let pool: Pool | null = null;

function getPool() {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) throw new Error("DATABASE_URL is not configured");
    pool = new Pool({ connectionString, ssl: { rejectUnauthorized: false } });
  }
  return pool;
}

let schemaReady: Promise<void> | null = null;

export function ensureSchema() {
  if (!schemaReady) {
    schemaReady = getPool()
      .query(
        `CREATE TABLE IF NOT EXISTS admin_users (
           id SERIAL PRIMARY KEY,
           email TEXT UNIQUE NOT NULL,
           password_hash TEXT NOT NULL,
           created_at TIMESTAMPTZ NOT NULL DEFAULT now()
         )`
      )
      .then(() => undefined);
  }
  return schemaReady;
}

export async function countAdminUsers(): Promise<number> {
  await ensureSchema();
  const res = await getPool().query("SELECT COUNT(*)::int AS count FROM admin_users");
  return res.rows[0].count;
}

export async function findAdminByEmail(email: string): Promise<{ id: number; email: string; passwordHash: string } | null> {
  await ensureSchema();
  const res = await getPool().query(
    "SELECT id, email, password_hash FROM admin_users WHERE email = $1",
    [email.trim().toLowerCase()]
  );
  if (res.rows.length === 0) return null;
  const row = res.rows[0];
  return { id: row.id, email: row.email, passwordHash: row.password_hash };
}

export async function createAdminUser(email: string, passwordHash: string) {
  await ensureSchema();
  await getPool().query(
    "INSERT INTO admin_users (email, password_hash) VALUES ($1, $2)",
    [email.trim().toLowerCase(), passwordHash]
  );
}
