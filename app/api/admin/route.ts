import { upsertContentRow } from "../../../db";
import { entrySchema as schema } from "../../admin-schema";
import { entries, owner, sameOrigin } from "../../server";

export async function GET() {
  if (!(await owner())) {
    return Response.json({ error: "Owner sign-in required" }, { status: 403 });
  }
  return Response.json(await entries(true), {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(req: Request) {
  if (!sameOrigin(req) || !(await owner())) {
    return Response.json({ error: "Not authorised" }, { status: 403 });
  }

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return Response.json({ error: "Invalid content" }, { status: 400 });
  }

  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message || "Please check the required fields." },
      { status: 400 },
    );
  }

  const data = parsed.data;
  if (data.kind === "settings") {
    const list = await entries(true);
    const old = list.find((x) => x.id === data.id);
    data.enabled = true;
    data.autoRotate = true;
    data.bannerPresentationVersion = 3;
    data.bannerVersion = 2;
    data.order =
      data.published && !old?.published
        ? Math.max(
            -1,
            ...list
              .filter((x) => x.kind === "settings" && x.published)
              .map((x) => x.order || 0),
          ) + 1
        : old?.order ?? 0;
  }

  await upsertContentRow({
    id: data.id,
    kind: data.kind,
    data: JSON.stringify(data),
    updatedAt: new Date().toISOString(),
  });

  return Response.json({ ok: true });
}
