import type { Watch } from "./types";

export function formatUsd(amount: number, showCents = false): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: showCents ? 2 : 0,
    maximumFractionDigits: showCents ? 2 : 0,
  }).format(amount);
}

/** A watch with priceUsd 0 is "price on request": no figure is shown and it cannot be checked out. */
export function priceText(priceUsd: number, onRequest: string): string {
  return priceUsd > 0 ? `${formatUsd(priceUsd)} USD` : onRequest;
}

export function watchDisplayName(watch: Pick<Watch, "brand" | "model" | "nickname">): string {
  return watch.nickname
    ? `${watch.brand} ${watch.model} “${watch.nickname}”`
    : `${watch.brand} ${watch.model}`;
}

export function buildWhatsappUrl(
  rawPhone: string,
  watch?: Pick<Watch, "brand" | "model" | "nickname" | "reference" | "priceUsd">
): string | null {
  const digits = rawPhone.replace(/\D/g, "");
  if (!digits) return null;
  const text = watch
    ? `Hello Northcrest Watches, I am interested in the ${watchDisplayName(watch)} (Ref. ${watch.reference}) listed at ${formatUsd(watch.priceUsd)} USD.`
    : "Hello Northcrest Watches, I would like to inquire about your luxury watch collection.";
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function buildInstagramUrl(handle: string): string | null {
  const clean = handle.trim().replace(/^@/, "").replace(/^https?:\/\/(www\.)?instagram\.com\//i, "").replace(/\/+$/, "");
  if (!clean) return null;
  return `https://instagram.com/${clean}`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
