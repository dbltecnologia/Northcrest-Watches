"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { Menu, X, ArrowRight, ShieldCheck } from "lucide-react";
import { LanguagePicker } from "./language-picker";
import { useMessages } from "@/i18n/provider";

export function MobileMenu() {
  const t = useMessages();
  const [open, setOpen] = useState(false);
  const MOBILE_LINKS = [
    { href: "/#spotlight", ...t.chrome.mobile.dossier },
    { href: "/#collection", ...t.chrome.mobile.collection },
    { href: "/#process", ...t.chrome.mobile.process },
    { href: "/contact", ...t.chrome.mobile.concierge },
  ];

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const drawer =
    open && typeof document !== "undefined"
      ? createPortal(
          <div
            id="mobile-boutique-drawer"
            role="dialog"
            aria-modal="true"
            aria-label={t.chrome.mobile.dialogLabel}
            className="fixed inset-0 z-[100] flex h-[100dvh] w-full flex-col bg-[#070e11] lg:hidden"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <span className="font-serif text-base font-medium tracking-[0.18em] text-ivory">
                NORTHCREST <span className="text-gold">WATCHES</span>
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t.chrome.mobile.close}
                className="inline-flex h-10 w-10 items-center justify-center border border-white/20 text-ivory transition-colors hover:border-gold hover:text-gold"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <nav aria-label={t.chrome.mobile.navLabel} className="flex-1 overflow-y-auto px-5 py-8">
              <div className="mb-8">
                <LanguagePicker fullWidth />
              </div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gold">
                {t.chrome.mobile.eyebrow}
              </p>
              <ul className="mt-5 divide-y divide-white/10 border-y border-white/10">
                {MOBILE_LINKS.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="group flex items-center justify-between gap-4 py-5 transition-colors hover:text-gold"
                    >
                      <div>
                        <span className="block font-serif text-2xl font-normal text-ivory transition-colors group-hover:text-gold">
                          {item.label}
                        </span>
                        <span className="mt-1 block text-xs text-ivory-soft/80">{item.sub}</span>
                      </div>
                      <ArrowRight
                        className="h-4 w-4 shrink-0 text-gold/70 transition-transform group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="border-t border-white/10 bg-obsidian px-5 py-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
              <div className="flex items-center gap-2.5 text-xs text-ivory-soft">
                <ShieldCheck className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                <span>
                  {t.chrome.assurance.fullSets} · {t.chrome.assurance.insuredDelivery} · Northcrest Trading LLC
                </span>
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t.chrome.mobile.open}
        aria-expanded={open}
        aria-controls="mobile-boutique-drawer"
        className="inline-flex h-10 w-10 items-center justify-center border border-white/15 text-ivory transition-colors hover:border-gold hover:text-gold lg:hidden"
      >
        <Menu className="h-4 w-4" aria-hidden="true" />
      </button>
      {drawer}
    </>
  );
}
