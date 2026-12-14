"use client";

import { useMessages } from "@/i18n/provider";

export default function Loading() {
  const t = useMessages();
  return (
    <div
      role="status"
      aria-label={t.chrome.loading}
      className="flex min-h-screen flex-col items-center justify-center bg-obsidian px-6 text-center"
    >
      <div className="flex flex-col items-center gap-4">
        {/* Minimal dial with a sweeping gold seconds hand (static under reduced motion) */}
        <svg viewBox="0 0 48 48" className="h-12 w-12 text-gold" aria-hidden="true">
          <circle cx="24" cy="24" r="21" fill="none" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1" />
          {Array.from({ length: 12 }, (_, i) => (
            <line
              key={i}
              x1="24"
              y1="5"
              x2="24"
              y2={i % 3 === 0 ? 9 : 7}
              stroke="currentColor"
              strokeOpacity={i % 3 === 0 ? 0.9 : 0.45}
              strokeWidth="1"
              transform={`rotate(${i * 30} 24 24)`}
            />
          ))}
          <line x1="24" y1="27" x2="24" y2="8" stroke="currentColor" strokeWidth="1" className="loading-seconds-hand" />
          <circle cx="24" cy="24" r="1.4" fill="currentColor" />
        </svg>
        <p className="font-serif text-lg tracking-[0.24em] text-ivory">
          NORTHCREST <span className="text-gold">WATCHES</span>
        </p>
        <div className="boutique-hairline h-px w-28" aria-hidden="true" />
      </div>
    </div>
  );
}
