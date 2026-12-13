import { NextRequest, NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";

const UPLOAD_DIR = path.join(
  process.env.NORTHCREST_DATA_DIR || path.join(process.cwd(), "data"),
  "uploads"
);
const SAFE_NAME = /^watch-[a-z0-9-]+\.(jpg|png|webp)$/;
const CONTENT_TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ filename: string }> }
) {
  const { filename: raw } = await context.params;
  const filename = path.basename(raw);
  const match = SAFE_NAME.exec(filename);
  if (filename !== raw || !match) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  try {
    const bytes = await fs.readFile(path.join(UPLOAD_DIR, filename));
    return new NextResponse(bytes, {
      status: 200,
      headers: {
        "Content-Type": CONTENT_TYPES[match[1]],
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }
}
