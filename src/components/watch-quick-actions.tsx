"use client";

import { useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";
import { fmt } from "@/i18n/config";
import { useMessages } from "@/i18n/provider";

export function WatchQuickActions({
  reference,
  title,
}: {
  reference: string;
  title: string;
}) {
  const t = useMessages().watch;
  const [copiedRef, setCopiedRef] = useState(false);
  const [sharedLink, setSharedLink] = useState(false);

  async function handleCopyRef() {
    try {
      await navigator.clipboard.writeText(reference);
      setCopiedRef(true);
      window.setTimeout(() => setCopiedRef(false), 2000);
    } catch {
      // Clipboard may be restricted in non-HTTPS contexts
    }
  }

  async function handleShare() {
    const url = window.location.href;
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: `${title} — Northcrest Watches`,
          text: `${title} (${fmt(t.ref, { reference })})`,
          url,
        });
        return;
      } catch {
        // User cancelled native share sheet; fall through only if share wasn't aborted
        return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setSharedLink(true);
      window.setTimeout(() => setSharedLink(false), 2200);
    } catch {
      // Ignore if clipboard unavailable
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={handleCopyRef}
        className="inline-flex min-h-[34px] items-center gap-1.5 border border-white/15 bg-obsidian-light/70 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-ivory-soft transition-colors hover:border-gold/60 hover:text-gold"
      >
        {copiedRef ? (
          <>
            <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
            {t.quick.refCopied}
          </>
        ) : (
          <>
            <Copy className="h-3 w-3" aria-hidden="true" />
            {t.quick.copyRef}
          </>
        )}
      </button>

      <button
        type="button"
        onClick={handleShare}
        className="inline-flex min-h-[34px] items-center gap-1.5 border border-white/15 bg-obsidian-light/70 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-ivory-soft transition-colors hover:border-gold/60 hover:text-gold"
      >
        {sharedLink ? (
          <>
            <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
            {t.quick.linkCopied}
          </>
        ) : (
          <>
            <Share2 className="h-3 w-3" aria-hidden="true" />
            {t.quick.share}
          </>
        )}
      </button>
    </div>
  );
}
