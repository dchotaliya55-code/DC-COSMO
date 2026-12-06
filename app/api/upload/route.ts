import { writeMediaBlob } from "../../../db";
import { owner, sameOrigin } from "../../server";

export async function POST(req: Request) {
  if (!sameOrigin(req) || !(await owner())) {
    return Response.json({ error: "Not authorised" }, { status: 403 });
  }

  if (Number(req.headers.get("content-length")) > 6 * 1024 * 1024) {
    return Response.json({ error: "Maximum upload is 5 MB" }, { status: 400 });
  }

  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File) || file.size > 5 * 1024 * 1024 || file.size === 0) {
    return Response.json(
      { error: "Choose an image or PDF under 5 MB" },
      { status: 400 },
    );
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  let ext = "";
  if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) ext = "jpg";
  if (bytes[0] === 137 && bytes[1] === 80 && bytes[2] === 78 && bytes[3] === 71) {
    ext = "png";
  }
  if (
    String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
    String.fromCharCode(...bytes.slice(8, 12)) === "WEBP"
  ) {
    ext = "webp";
  }
  if (String.fromCharCode(...bytes.slice(0, 5)) === "%PDF-") ext = "pdf";

  if (form.get("purpose") === "banner" && !["jpg", "png"].includes(ext)) {
    return Response.json(
      { error: "Choose a JPEG or PNG image." },
      { status: 400 },
    );
  }
  if (!ext) {
    return Response.json(
      { error: "Upload a JPEG, PNG, WebP image or PDF document." },
      { status: 400 },
    );
  }

  const key = crypto.randomUUID() + "." + ext;
  const contentType =
    ext === "pdf"
      ? "application/pdf"
      : ext === "jpg"
        ? "image/jpeg"
        : `image/${ext}`;

  await writeMediaBlob(key, bytes, contentType);

  return Response.json({ url: `/api/media/${key}` });
}
