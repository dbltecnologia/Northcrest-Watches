"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import { useMessages } from "@/i18n/provider";

export function BackToTop({ offsetBottom = "bottom-6" }: { offsetBottom?: string }) {
  const t = useMessages();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    function onScroll() {
      setVisible(window.scrollY > 640);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label={t.chrome.backToTop}
      className={`fixed right-5 z-30 inline-flex h-11 w-11 items-center justify-center border border-gold/40 bg-obsidian/90 text-gold shadow-boutique backdrop-blur-md transition-all hover:border-gold hover:bg-obsidian-light active:scale-95 ${offsetBottom}`}
    >
      <ArrowUp className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}
