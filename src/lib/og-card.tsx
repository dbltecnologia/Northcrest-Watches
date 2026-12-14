import fs from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import type { Watch } from "@/lib/types";
import { formatUsd } from "@/lib/format";

/** Link-preview card (WhatsApp, iMessage, social) drawn with the site's fonts and colours. */
export const OG_SIZE = { width: 1200, height: 630 };

const FONT_DIR = path.join(process.cwd(), "src/app/fonts/og");
const DATA_DIR = process.env.NORTHCREST_DATA_DIR || path.join(process.cwd(), "data");

async function font(file: string) {
  return fs.readFile(path.join(FONT_DIR, file));
}

/** Reads a watch photo (bundled in /public or uploaded via the admin) as a PNG data URI. */
async function photoDataUri(url: string | undefined): Promise<string | null> {
  if (!url) return null;
  try {
    let bytes: Buffer;
    if (url.startsWith("/api/uploads/")) {
      const name = path.basename(url);
      if (!/^watch-[a-z0-9-]+\.(jpg|png|webp)$/.test(name)) return null;
      bytes = await fs.readFile(path.join(DATA_DIR, "uploads", name));
    } else if (url.startsWith("/") && !url.includes("..")) {
      bytes = await fs.readFile(path.join(process.cwd(), "public", url));
    } else {
      return null;
    }
    // The renderer does not decode WebP: convert to a 600x630 JPEG crop.
    const sharp = (await import("sharp")).default;
    const jpeg = await sharp(bytes).resize(600, 630, { fit: "cover" }).jpeg({ quality: 82 }).toBuffer();
    return `data:image/jpeg;base64,${jpeg.toString("base64")}`;
  } catch {
    return null;
  }
}

export async function renderWatchCard(watch: Watch | null, eyebrow: string) {
  const [serif, serifItalic, sans, sansBold, photo] = await Promise.all([
    font("cormorant-garamond-latin-500-normal.woff"),
    font("cormorant-garamond-latin-500-italic.woff"),
    font("plus-jakarta-sans-latin-500-normal.woff"),
    font("plus-jakarta-sans-latin-700-normal.woff"),
    photoDataUri(watch?.images[0]?.url),
  ]);

  const gold = "#dfba83";
  const status =
    watch?.status === "AVAILABLE" ? "Available" : watch?.status === "RESERVED" ? "Reserved" : watch ? "Sold" : "";

  const png = new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#0b1418", color: "#f4f0e8" }}>
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo} width={600} height={630} style={{ objectFit: "cover" }} alt="" />
        ) : null}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            flex: 1,
            padding: "56px 60px",
            borderLeft: photo ? `1px solid rgba(223,186,131,0.35)` : "none",
            background: "linear-gradient(160deg, #142630 0%, #0b1418 70%)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ width: 34, height: 1, background: gold }} />
            <div style={{ fontFamily: "Jakarta", fontWeight: 700, fontSize: 17, letterSpacing: 6, color: gold }}>
              NORTHCREST WATCHES
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontFamily: "Jakarta", fontWeight: 700, fontSize: 18, letterSpacing: 5, color: gold }}>
              {(watch?.brand ?? eyebrow).toUpperCase()}
            </div>
            <div style={{ fontFamily: "Cormorant", fontSize: 64, lineHeight: 1.04, marginTop: 14 }}>
              {watch?.model ?? "Curated luxury timepieces"}
            </div>
            {watch?.nickname ? (
              <div style={{ fontFamily: "Cormorant", fontStyle: "italic", fontSize: 58, color: gold, lineHeight: 1.1 }}>
                {`“${watch.nickname}”`}
              </div>
            ) : null}
            {watch ? (
              <div style={{ fontFamily: "Jakarta", fontSize: 18, letterSpacing: 2, color: "#b8c3c1", marginTop: 18 }}>
                {`REF. ${watch.reference.toUpperCase()} · ${watch.condition.toUpperCase()}`}
              </div>
            ) : null}
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-between",
              borderTop: "1px solid rgba(244,240,232,0.15)",
              paddingTop: 26,
            }}
          >
            {watch ? (
              <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
                <div style={{ fontFamily: "Jakarta", fontWeight: 500, fontSize: 44 }}>{watch.priceUsd > 0 ? formatUsd(watch.priceUsd) : "Price on request"}</div>
                <div style={{ fontFamily: "Jakarta", fontWeight: 700, fontSize: 16, letterSpacing: 3, color: gold }}>
                  USD
                </div>
              </div>
            ) : (
              <div style={{ fontFamily: "Jakarta", fontSize: 20, color: "#b8c3c1" }}>{eyebrow}</div>
            )}
            {status ? (
              <div
                style={{
                  fontFamily: "Jakarta",
                  fontWeight: 700,
                  fontSize: 15,
                  letterSpacing: 3,
                  color: watch?.status === "AVAILABLE" ? "#6ee7b7" : "#fcd34d",
                  border: `1px solid ${watch?.status === "AVAILABLE" ? "rgba(110,231,183,0.4)" : "rgba(252,211,77,0.4)"}`,
                  padding: "8px 14px",
                }}
              >
                {status.toUpperCase()}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "Cormorant", data: serif, style: "normal", weight: 500 },
        { name: "Cormorant", data: serifItalic, style: "italic", weight: 500 },
        { name: "Jakarta", data: sans, style: "normal", weight: 500 },
        { name: "Jakarta", data: sansBold, style: "normal", weight: 700 },
      ],
    }
  );

  // WhatsApp skips preview images that are too heavy: ship a ~100 KB JPEG instead of a ~800 KB PNG.
  try {
    const sharp = (await import("sharp")).default;
    const jpeg = await sharp(Buffer.from(await png.arrayBuffer())).jpeg({ quality: 84, mozjpeg: true }).toBuffer();
    return new Response(new Uint8Array(jpeg), {
      headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=3600" },
    });
  } catch {
    return png;
  }
}
