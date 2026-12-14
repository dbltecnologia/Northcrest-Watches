const MANIFESTO =
  "Some objects keep time. A few keep memories. We source the latter — one authenticated reference at a time, inspected in hand and placed with collectors who understand the difference.";

const FIGURES = [
  { value: "1 of 1", label: "Single-piece lock", body: "A reference is never allocated twice." },
  { value: "48 h", label: "Allocation hold", body: "Your piece is reserved while the wire settles." },
  { value: "50 + DC", label: "Insured delivery", body: "Signature-release shipping across the U.S." },
  { value: "100%", label: "In-hand inspection", body: "Photographed and verified before listing." },
];

/**
 * Editorial manifesto with a scroll-driven word-by-word reveal (CSS animation-timeline: view()).
 * Without support, or under reduced motion, the text renders fully visible.
 */
export function MaisonManifesto() {
  const words = MANIFESTO.split(" ");

  return (
    <section
      aria-labelledby="manifesto-heading"
      className="relative overflow-clip bg-[#efe9de] text-obsidian"
    >
      {/* Light "printed catalogue" page breaking the dark run of the site */}
      <div aria-hidden="true" className="film-grain pointer-events-none absolute inset-0 opacity-[0.05]" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-white/60 blur-3xl"
      />

      <div className="relative mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:px-12 lg:py-32">
        <div className="flex items-center justify-center gap-3">
          <span className="h-px w-8 bg-[#8a6a3c]/70" aria-hidden="true" />
          <p
            id="manifesto-heading"
            className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#7a5c30]"
          >
            The Northcrest Maison
          </p>
          <span className="h-px w-8 bg-[#8a6a3c]/70" aria-hidden="true" />
        </div>

        <p className="manifesto-text mx-auto mt-8 max-w-5xl text-center font-serif text-[1.9rem] font-normal leading-[1.18] tracking-[-0.01em] text-obsidian sm:text-5xl lg:text-[3.6rem]">
          <span className="sr-only">{MANIFESTO}</span>
          <span aria-hidden="true">
            {words.map((word, i) => (
              <span
                key={i}
                className="manifesto-word"
                style={{ "--i": i, "--step": `${30 / words.length}%` } as React.CSSProperties}
              >
                {word}{" "}
              </span>
            ))}
          </span>
        </p>

        <ul className="mt-16 grid grid-cols-2 gap-px border border-obsidian/15 bg-obsidian/15 lg:mt-24 lg:grid-cols-4">
          {FIGURES.map((f) => (
            <li key={f.label} className="figure-rise bg-[#efe9de] px-4 py-7 text-center sm:px-6 sm:py-9">
              <p className="font-serif text-4xl font-normal leading-none text-[#7a5c30] sm:text-5xl">
                {f.value}
              </p>
              <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-obsidian sm:text-[11px]">
                {f.label}
              </p>
              <p className="mx-auto mt-2 max-w-[22ch] text-xs leading-relaxed text-obsidian/70">
                {f.body}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
