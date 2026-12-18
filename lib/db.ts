import "server-only";
import { Pool } from "pg";

// Global PostgreSQL connection pool
const globalForDb = globalThis as unknown as {
  portfolioPool?: Pool;
};

// Retrieve or initialize the database connection pool
export function getPool(): Pool | null {
  const connectionString = process.env.DATABASE_URL;

  // Check database configuration
  if (!connectionString) {
    return null;
  }

  // Reuse the existing connection pool
  if (!globalForDb.portfolioPool) {
    const pool = new Pool({
      connectionString,

      // Maximum connections per application instance
      max: process.env.NODE_ENV === "production" ? 10 : 3,

      // Close idle connections after 30 seconds
      idleTimeoutMillis: 30_000,

      // Connection timeout after 10 seconds
      connectionTimeoutMillis: 10_000,

      // PostgreSQL statement timeout after 15 seconds
      statement_timeout: 15_000,

      // Identify the application in PostgreSQL
      application_name: "portfolio-backend",
    });

    // Handle unexpected idle connection errors
    pool.on("error", (error) => {
      console.error(
        "[PostgreSQL] Unexpected connection pool error:",
        error.message
      );
    });

    globalForDb.portfolioPool = pool;
  }

  return globalForDb.portfolioPool;
}