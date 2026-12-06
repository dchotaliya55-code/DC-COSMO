import { readMediaBlob } from "../../../../db";
import { SEED_MEDIA_KEYS } from "../../../seed-media-keys";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ key: string }> },
) {
  const { key } = await params;
  if (!/^[a-zA-Z0-9._-]+$/.test(key)) {
    return new Response("Not found", { status: 404 });
  }

  const media = await readMediaBlob(key);
  if (!media) {
    if (SEED_MEDIA_KEYS.has(key)) {
      return new Response(null, {
        status: 302,
        headers: {
          Location: `/seed-media/${key}`,
          "Cache-Control": "public, max-age=3600",
        },
      });
    }
    return new Response("Not found", { status: 404 });
  }

  return new Response(media.body, {
    headers: {
      ...(key.endsWith(".pdf")
        ? {
            "Content-Disposition": `attachment; filename="${key}"`,
            "Content-Security-Policy": "sandbox; default-src 'none'",
          }
        : {}),
      "Content-Type": media.contentType,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
