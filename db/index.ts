import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { getStore } from "@netlify/blobs";
import { getDatabase } from "@netlify/database";

export const MEDIA_STORE_NAME = "dc-cosmo-media";

export type ContentRow = { id: string; data: string };
export type ContentRecordInput = {
  id: string;
  kind: string;
  data: string;
  updatedAt: string;
};

type LocalStoredRow = {
  id: string;
  kind: string;
  data: unknown;
  updated_at: string;
};

function isLocalFallbackEnabled(): boolean {
  return !process.env.NETLIFY_DB_URL && !process.env.NETLIFY && !process.env.CONTEXT;
}

function localDataDir() {
  return path.join(process.cwd(), ".local-data");
}

function localDbPath() {
  return path.join(localDataDir(), "content.json");
}

function ensureLocalRows(): LocalStoredRow[] {
  const file = localDbPath();
  if (existsSync(file)) {
    return JSON.parse(readFileSync(file, "utf8")) as LocalStoredRow[];
  }
  mkdirSync(localDataDir(), { recursive: true });
  const seedFile = path.resolve(process.cwd(), "../DC-COSMO-DATABASE-EXPORT/content-rows.json");
  const initial = existsSync(seedFile)
    ? (JSON.parse(readFileSync(seedFile, "utf8")) as LocalStoredRow[])
    : [];
  writeFileSync(file, JSON.stringify(initial, null, 2), "utf8");
  return initial;
}

function saveLocalRows(rows: LocalStoredRow[]) {
  mkdirSync(localDataDir(), { recursive: true });
  writeFileSync(localDbPath(), JSON.stringify(rows, null, 2), "utf8");
}

function mimeTypeForKey(key: string): string {
  const lower = key.toLowerCase();
  if (lower.endsWith(".webp")) return "image/webp";
  if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".pdf")) return "application/pdf";
  return "application/octet-stream";
}

export async function listContentRows(): Promise<ContentRow[]> {
  if (isLocalFallbackEnabled()) {
    return ensureLocalRows().map((r) => ({
      id: r.id,
      data: typeof r.data === "string" ? r.data : JSON.stringify(r.data),
    }));
  }
  const db = getDatabase();
  return await db.sql<{ id: string; data: string }>`SELECT id, data FROM content`;
}

export async function upsertContentRow(item: ContentRecordInput): Promise<void> {
  if (isLocalFallbackEnabled()) {
    const rows = ensureLocalRows();
    const parsedData = JSON.parse(item.data) as unknown;
    const idx = rows.findIndex((r) => r.id === item.id);
    const next: LocalStoredRow = {
      id: item.id,
      kind: item.kind,
      data: parsedData,
      updated_at: item.updatedAt,
    };
    if (idx >= 0) rows[idx] = next;
    else rows.push(next);
    saveLocalRows(rows);
    return;
  }

  const db = getDatabase();
  await db.sql`
    INSERT INTO content (id, kind, data, updated_at)
    VALUES (${item.id}, ${item.kind}, ${item.data}, ${item.updatedAt})
    ON CONFLICT (id) DO UPDATE SET
      data = EXCLUDED.data,
      kind = EXCLUDED.kind,
      updated_at = EXCLUDED.updated_at
  `;
}

export async function upsertContentBatch(items: ContentRecordInput[]): Promise<void> {
  if (isLocalFallbackEnabled()) {
    const rows = ensureLocalRows();
    for (const item of items) {
      const parsedData = JSON.parse(item.data) as unknown;
      const idx = rows.findIndex((r) => r.id === item.id);
      const next: LocalStoredRow = {
        id: item.id,
        kind: item.kind,
        data: parsedData,
        updated_at: item.updatedAt,
      };
      if (idx >= 0) rows[idx] = next;
      else rows.push(next);
    }
    saveLocalRows(rows);
    return;
  }

  const db = getDatabase();
  const client = await db.pool.connect();
  try {
    await client.query("BEGIN");
    for (const item of items) {
      await client.query(
        `INSERT INTO content (id, kind, data, updated_at)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (id) DO UPDATE SET
           data = EXCLUDED.data,
           updated_at = EXCLUDED.updated_at`,
        [item.id, item.kind, item.data, item.updatedAt],
      );
    }
    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

export async function readMediaBlob(
  key: string,
): Promise<{ body: BodyInit; contentType: string } | null> {
  if (isLocalFallbackEnabled()) {
    const candidates = [
      path.join(localDataDir(), "media", key),
      path.join(process.cwd(), "public", "seed-media", key),
      path.resolve(process.cwd(), "../DC-COSMO-UPLOADED-MEDIA/objects", key),
    ];
    for (const filePath of candidates) {
      if (existsSync(filePath)) {
        return {
          body: readFileSync(filePath),
          contentType: mimeTypeForKey(key),
        };
      }
    }
    return null;
  }

  const store = getStore(MEDIA_STORE_NAME);
  const entry = await store.getWithMetadata(key, { type: "arrayBuffer" });
  if (!entry) return null;
  const contentType =
    typeof entry.metadata?.contentType === "string"
      ? entry.metadata.contentType
      : mimeTypeForKey(key);
  return { body: entry.data, contentType };
}

export async function writeMediaBlob(
  key: string,
  bytes: Uint8Array,
  contentType: string,
): Promise<void> {
  if (isLocalFallbackEnabled()) {
    const mediaDir = path.join(localDataDir(), "media");
    mkdirSync(mediaDir, { recursive: true });
    writeFileSync(path.join(mediaDir, key), bytes);
    return;
  }

  const store = getStore(MEDIA_STORE_NAME);
  await store.set(key, new Blob([new Uint8Array(bytes)], { type: contentType }), {
    metadata: { contentType },
  });
}
