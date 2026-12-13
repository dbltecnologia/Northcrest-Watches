"use client";

import { useCallback, useRef } from "react";

/**
 * Boutique card with a warm gold pointer-following spotlight layer.
 * Purely decorative: all underlying content remains fully legible and keyboard-accessible.
 */
export function SpotlightCard({
  children,
  className = "",
  as = "div",
}: {
  children: React.ReactNode;
  className?: string;
  as?: "div" | "article";
}) {
  const ref = useRef<HTMLDivElement>(null);

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLElement>) => {
    const el = ref.current;
    if (!el || e.pointerType === "touch") return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    el.style.setProperty("--mouse-x", `${x}px`);
    el.style.setProperty("--mouse-y", `${y}px`);
  }, []);

  const Tag = as;

  return (
    <Tag
      ref={ref as React.RefObject<HTMLDivElement>}
      onPointerMove={handlePointerMove}
      className={`spotlight-card overflow-hidden ${className}`}
    >
      <div aria-hidden="true" className="spotlight-layer" />
      <div className="relative z-10 flex h-full flex-col">{children}</div>
    </Tag>
  );
}
