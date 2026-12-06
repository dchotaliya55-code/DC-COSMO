import { cookies } from "next/headers";
import { listContentRows } from "../db";
import { bannerConfig, prepareBanner } from "./banner-system";
import { seed, type Entry } from "./content";
import { mergeContent } from "./content-merge";
import {
  correctPreparedBanner,
  presentationDefaults,
  upgradeBanner,
} from "./presentation-defaults";
import { STUDIO_COOKIE_NAME, verifySessionToken } from "./studio-session";

export async function owner() {
  try {
    const jar = await cookies();
    const token = jar.get(STUDIO_COOKIE_NAME)?.value;
    return verifySessionToken(token);
  } catch {
    return false;
  }
}

export async function entries(admin = false): Promise<Entry[]> {
  const rows = await listContentRows();
  const merged = mergeContent(
    [...seed, ...presentationDefaults, bannerConfig],
    rows,
    true,
  );
  let n = 0;
  const upgraded = merged.map((x) =>
    x.kind === "settings"
      ? prepareBanner(correctPreparedBanner(upgradeBanner(x, n++)))
      : x,
  );
  return admin
    ? upgraded
    : mergeContent(
        [],
        upgraded.map((x) => ({ id: x.id, data: JSON.stringify(x) })),
      );
}

export function sameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  let originUrl: URL;
  try {
    originUrl = new URL(origin);
  } catch {
    return false;
  }
  const reqUrl = new URL(req.url);
  if (originUrl.origin === reqUrl.origin) return true;

  const forwardedHost = req.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const host = forwardedHost || req.headers.get("host")?.trim();
  if (!host) return false;

  const forwardedProto = req.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const proto = forwardedProto ? `${forwardedProto}:` : reqUrl.protocol;
  return originUrl.host === host && originUrl.protocol === proto;
}
