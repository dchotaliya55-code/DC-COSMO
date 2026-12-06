import { readFileSync } from "node:fs";
import path from "node:path";
import { getStore } from "@netlify/blobs";

const mediaDir = path.resolve(
  process.env.SEED_MEDIA_DIR || "../DC-COSMO-UPLOADED-MEDIA",
);
const siteID = process.env.NETLIFY_SITE_ID;
const token = process.env.NETLIFY_AUTH_TOKEN;

if (!siteID || !token) {
  console.error(
    "Set NETLIFY_SITE_ID and NETLIFY_AUTH_TOKEN before running seed-netlify-blobs.mjs.",
  );
  process.exit(1);
}

const manifest = JSON.parse(
  readFileSync(path.join(mediaDir, "manifest.json"), "utf8"),
) as Array<{ key: string; type: string }>;

const store = getStore({
  name: "dc-cosmo-media",
  siteID,
  token,
});

let uploaded = 0;
for (const item of manifest) {
  const bytes = readFileSync(path.join(mediaDir, "objects", item.key));
  await store.set(item.key, new Blob([bytes], { type: item.type }), {
    metadata: { contentType: item.type },
  });
  uploaded++;
  if (uploaded % 25 === 0 || uploaded === manifest.length) {
    console.log(`Uploaded ${uploaded}/${manifest.length} media objects...`);
  }
}

console.log(`Done. Uploaded ${uploaded} objects to Netlify Blobs store "dc-cosmo-media".`);
