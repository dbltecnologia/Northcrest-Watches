"use client";

import { useCallback, useRef } from "react";

/**
 * Subtle 3D horological tilt + sapphire crystal specular reflection for desktop hover.
 * Automatically inert on touch devices and under prefers-reduced-motion.
 */
export function TiltWatchCard({
  children,
  className = "",
  innerClassName = "",
}: {
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
}) {
  const ref = useRef<HTMLElement>(null);

  const onPointerMove = useCallback((e: React.PointerEvent<HTMLElement>) => {
    const el = ref.current;
    if (!el || e.pointerType === "touch") return;
    if (!window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotY = (px - 0.5) * 6; // subtle +/-3deg
    const rotX = (0.5 - py) * 5;
    el.style.transform = `perspective(1100px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateY(-4px)`;
    el.style.setProperty("--sheen-x", `${((px - 0.5) * 24).toFixed(1)}%`);
    el.style.setProperty("--sheen-y", `${((py - 0.5) * 24).toFixed(1)}%`);
    el.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
    el.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
  }, []);

  const onPointerLeave = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.transform = "";
  }, []);

  return (
    <article
      ref={ref}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className={`tilt-card spotlight-card relative overflow-hidden transition-[transform,border-color,box-shadow] duration-500 ease-out will-change-transform ${className}`}
    >
      <div aria-hidden="true" className="spotlight-layer" />
      <div aria-hidden="true" className="sapphire-sheen z-20" />
      <div className={`relative z-10 flex h-full flex-col ${innerClassName}`}>{children}</div>
    </article>
  );
}
