"use client";

import { useEffect, useState } from "react";

/**
 * Slides the mobile purchase bar in only once the page's primary actions have scrolled
 * out of view, so the same "Buy Now" is never shown twice on screen.
 */
export function StickyPurchaseBar({
  watchTargetId,
  children,
}: {
  watchTargetId: string;
  children: React.ReactNode;
}) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const target = document.getElementById(watchTargetId);
    if (!target) {
      setShow(true);
      return;
    }
    // The root is stretched far below the viewport, so the only state change is the
    // target crossing the top edge — a fast fling can never skip past it.
    const observer = new IntersectionObserver(
      ([entry]) => setShow(!entry.isIntersecting),
      { rootMargin: "0px 0px 100000px 0px" }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [watchTargetId]);

  return (
    <div
      inert={!show}
      className={`fixed inset-x-0 bottom-0 z-30 border-t border-gold/30 bg-obsidian/95 shadow-[0_-12px_32px_rgba(0,0,0,0.75)] backdrop-blur-md transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none lg:hidden ${
        show ? "translate-y-0" : "translate-y-full"
      }`}
    >
      {children}
    </div>
  );
}
