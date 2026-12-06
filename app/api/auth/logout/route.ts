import { NextResponse } from "next/server";
import { sameOrigin } from "../../../server";
import { sessionCookieOptions } from "../../../studio-session";

export async function POST(req: Request) {
  if (!sameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set({ ...sessionCookieOptions(req, 0), value: "" });
  return res;
}
