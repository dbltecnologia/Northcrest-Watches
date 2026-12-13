import { NextRequest, NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { getAdminSession } from "@/lib/auth";

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};
const MAX_BYTES = 8 * 1024 * 1024; // 8 MB

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No image file provided." }, { status: 400 });
    }

    const ext = ALLOWED_TYPES[file.type];
    if (!ext) {
      return NextResponse.json(
        { error: "Only JPG, PNG, and WebP images are supported." },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Image must be 8 MB or smaller." },
        { status: 400 }
      );
    }

    // Stored on the persistent data volume (or NORTHCREST_DATA_DIR in serverless/tests);
    // served by /api/uploads/[filename] (files added to public/ at runtime are not served by standalone).
    const dataDir = process.env.NORTHCREST_DATA_DIR || path.join(process.cwd(), "data");
    const uploadDir = path.join(dataDir, "uploads");
    await fs.mkdir(uploadDir, { recursive: true });

    const filename = `watch-${Date.now()}-${crypto.randomBytes(4).toString("hex")}.${ext}`;
    const bytes = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(path.join(uploadDir, filename), bytes);

    return NextResponse.json({ ok: true, url: `/api/uploads/${filename}` }, { status: 201 });
  } catch (err) {
    console.error("[upload] failed to save image:", err);
    return NextResponse.json({ error: "Failed to upload image." }, { status: 500 });
  }
}
