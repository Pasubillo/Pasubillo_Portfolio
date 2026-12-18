import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import process from "node:process";
import pg from "pg";

if (!process.env.DATABASE_URL && existsSync(".env.local")) {
  process.loadEnvFile(".env.local");
}

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is required. Set it before running npm run db:migrate.");
  process.exit(1);
}

const sql = await readFile(new URL("../database/001_portfolio_content.sql", import.meta.url), "utf8");
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

try {
  await pool.query(sql);
  console.log("Portfolio database migration completed.");
} finally {
  await pool.end();
}

