import { upsertContentBatch } from "../../../../db";
import { orderedBanners } from "../../../banner-system";
import { entries, owner, sameOrigin } from "../../../server";

export async function POST(req: Request) {
  if (!sameOrigin(req) || !(await owner())) {
    return Response.json({ error: "Not authorised" }, { status: 403 });
  }

  let ids: unknown;
  try {
    ids = ((await req.json()) as { ids?: unknown }).ids;
  } catch {
    return Response.json({ error: "Invalid order" }, { status: 400 });
  }

  const current = orderedBanners(await entries(true));
  if (
    !Array.isArray(ids) ||
    ids.length !== current.length ||
    new Set(ids).size !== ids.length ||
    ids.some((id) => !current.some((e) => e.id === id))
  ) {
    return Response.json(
      { error: "The published list changed. Refresh and reorder again." },
      { status: 409 },
    );
  }

  const now = new Date().toISOString();
  await upsertContentBatch(
    ids.map((id, order) => {
      const entry = current.find((x) => x.id === id)!;
      return {
        id: entry.id,
        kind: entry.kind,
        data: JSON.stringify({ ...entry, order }),
        updatedAt: now,
      };
    }),
  );

  return Response.json({ ok: true });
}
