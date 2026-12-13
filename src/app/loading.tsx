import { BrandMark } from "@/components/site-header";

export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Loading Northcrest Watches"
      className="flex min-h-screen flex-col items-center justify-center bg-obsidian px-6 text-center"
    >
      <div className="flex flex-col items-center gap-4">
        <BrandMark className="h-8 w-8 animate-pulse" />
        <p className="font-serif text-lg tracking-[0.24em] text-ivory">
          NORTHCREST <span className="text-gold">WATCHES</span>
        </p>
        <div className="boutique-hairline h-px w-28" aria-hidden="true" />
      </div>
    </div>
  );
}
