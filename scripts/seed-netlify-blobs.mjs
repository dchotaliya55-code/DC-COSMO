import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { getStore } from "@netlify/blobs";

const defaultMediaDir = existsSync(path.resolve("../DC-COSMO-UPLOADED-MEDIA"))
  ? path.resolve("../DC-COSMO-UPLOADED-MEDIA")
  : path.resolve("public/seed-media");

const mediaDir = path.resolve(process.env.SEED_MEDIA_DIR || defaultMediaDir);
const siteID = process.env.NETLIFY_SITE_ID;
const token = process.env.NETLIFY_AUTH_TOKEN;

if (!siteID || !token) {
  console.error(
    "Set NETLIFY_SITE_ID and NETLIFY_AUTH_TOKEN before running seed-netlify-blobs.mjs.",
  );
  process.exit(1);
}

const manifestPath = path.join(mediaDir, "manifest.json");
if (!existsSync(manifestPath)) {
  console.error(`Missing manifest.json at ${manifestPath}`);
  process.exit(1);
}

const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
const objectsDir = existsSync(path.join(mediaDir, "objects"))
  ? path.join(mediaDir, "objects")
  : mediaDir;

const store = getStore({
  name: "dc-cosmo-media",
  siteID,
  token,
});

let uploaded = 0;
for (const item of manifest) {
  const bytes = readFileSync(path.join(objectsDir, item.key));
  await store.set(item.key, new Blob([bytes], { type: item.type }), {
    metadata: { contentType: item.type },
  });
  uploaded++;
  if (uploaded % 25 === 0 || uploaded === manifest.length) {
    console.log(`Uploaded ${uploaded}/${manifest.length} media objects...`);
  }
}

console.log(`Done. Uploaded ${uploaded} objects to Netlify Blobs store "dc-cosmo-media".`);
