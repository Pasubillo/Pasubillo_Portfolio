import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import process from "node:process";
import pg from "pg";

if (!process.env.DATABASE_URL && existsSync(".env.local")) {
  process.loadEnvFile(".env.local");
}

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is required. Set it before running npm run db:migrate.");
  process.exit(1);
}

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

try {
  const databaseDirectory = new URL("../database/", import.meta.url);
  const migrations = (await readdir(databaseDirectory)).filter((file) => file.endsWith(".sql")).sort();
  for (const migration of migrations) {
    const sql = await readFile(new URL(migration, databaseDirectory), "utf8");
    await pool.query(sql);
    console.log(`Applied ${migration}`);
  }
  if (process.env.ADMIN_EMAIL) {
    const result = await pool.query(
      `INSERT INTO public.portfolio_admins (user_id)
       SELECT id FROM auth.users WHERE lower(email) = lower($1)
       ON CONFLICT (user_id) DO NOTHING
       RETURNING user_id`,
      [process.env.ADMIN_EMAIL.trim()],
    );
    if (result.rowCount) console.log("Registered ADMIN_EMAIL in portfolio_admins.");
    else console.log("ADMIN_EMAIL is already registered, or its Supabase Auth user does not exist yet.");
  }
  console.log("Portfolio database migrations completed.");
} finally {
  await pool.end();
}

