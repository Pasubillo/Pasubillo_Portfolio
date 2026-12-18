import { Pool } from "pg";

const globalForDb = globalThis as unknown as { portfolioPool?: Pool };

export function getPool() {
  if (!process.env.DATABASE_URL) return null;

  if (!globalForDb.portfolioPool) {
    globalForDb.portfolioPool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: process.env.NODE_ENV === "production" ? 10 : 3,
      idleTimeoutMillis: 30_000,
    });
  }

  return globalForDb.portfolioPool;
}

