import { defaultContent, normalizePortfolioContent, PortfolioContent } from "@/lib/content";
import { getPool } from "@/lib/db";

const CONTENT_ID = "main";

export async function readPortfolioContent(): Promise<PortfolioContent> {
  const pool = getPool();
  if (!pool) return defaultContent;

  const result = await pool.query<{ content: PortfolioContent }>(
    "SELECT content FROM portfolio_content WHERE id = $1",
    [CONTENT_ID],
  );

  if (result.rows[0]?.content) return normalizePortfolioContent(result.rows[0].content);

  await pool.query(
    `INSERT INTO portfolio_content (id, content)
     VALUES ($1, $2::jsonb)
     ON CONFLICT (id) DO NOTHING`,
    [CONTENT_ID, JSON.stringify(defaultContent)],
  );
  return defaultContent;
}

export async function writePortfolioContent(content: PortfolioContent) {
  const pool = getPool();
  if (!pool) throw new Error("DATABASE_URL is not configured");

  await pool.query(
    `INSERT INTO portfolio_content (id, content, updated_at)
     VALUES ($1, $2::jsonb, NOW())
     ON CONFLICT (id) DO UPDATE
     SET content = EXCLUDED.content, updated_at = NOW()`,
    [CONTENT_ID, JSON.stringify(content)],
  );
}

