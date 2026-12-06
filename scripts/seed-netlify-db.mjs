import { readFileSync } from "node:fs";
import path from "node:path";
import { getDatabase } from "@netlify/database";

const rowsPath = path.resolve(
  process.env.SEED_ROWS_PATH || "../DC-COSMO-DATABASE-EXPORT/content-rows.json",
);

const rows = JSON.parse(readFileSync(rowsPath, "utf8")) as Array<{
  id: string;
  kind: string;
  data: unknown;
  updated_at: string;
}>;

const db = getDatabase(
  process.env.NETLIFY_DB_URL
    ? { connectionString: process.env.NETLIFY_DB_URL }
    : undefined,
);

const client = await db.pool.connect();
try {
  await client.query("BEGIN");
  for (const row of rows) {
    await client.query(
      `INSERT INTO content (id, kind, data, updated_at)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (id) DO NOTHING`,
      [row.id, row.kind, JSON.stringify(row.data), row.updated_at],
    );
  }
  await client.query("COMMIT");
  const count = await client.query("SELECT COUNT(*)::int AS rows FROM content");
  console.log(`Seeded database. Total rows in content: ${count.rows[0]?.rows ?? 0}`);
} catch (err) {
  await client.query("ROLLBACK");
  throw err;
} finally {
  client.release();
  await db.pool.end();
}
