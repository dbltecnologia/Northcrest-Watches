"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { HoneypotField, resetTurnstile, TurnstileWidget } from "./form-guards";
import { fmt } from "@/i18n/config";
import { useMessages } from "@/i18n/provider";
import { INQUIRY_TYPES, type InquiryType } from "@/lib/types";

export function ContactForm({
  defaultWatchTitle,
  defaultWatchReference,
  defaultType,
  turnstileSiteKey,
}: {
  defaultType?: InquiryType;
  defaultWatchTitle?: string;
  defaultWatchReference?: string;
  turnstileSiteKey?: string;
}) {
  const t = useMessages().contact.form;
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [type, setType] = useState<InquiryType>(defaultType ?? (defaultWatchTitle ? "BUY" : "GENERAL"));
  const typeLabel: Record<InquiryType, string> = {
    GENERAL: t.types.general,
    BUY: t.types.buy,
    SELL: t.types.sell,
    CONSIGNMENT: t.types.consignment,
    SOURCE: t.types.source,
  };
  const [message, setMessage] = useState(
    defaultWatchTitle
      ? defaultWatchReference
        ? fmt(t.defaultMessageWithRef, {
            watch: defaultWatchTitle,
            reference: defaultWatchReference,
          })
        : fmt(t.defaultMessage, { watch: defaultWatchTitle })
      : ""
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    setSubmitting(true);
    const formData = new FormData(e.currentTarget);

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          type,
          watchTitle: defaultWatchTitle,
          watchReference: defaultWatchReference,
          message,
          website: formData.get("website") || "",
          turnstileToken: formData.get("cf-turnstile-response") || "",
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || t.errorSend);
        resetTurnstile();
        return;
      }
      setSent(true);
    } catch {
      setError(t.errorConnection);
      resetTurnstile();
    } finally {
      setSubmitting(false);
    }
  }

  if (sent) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="border border-gold/40 bg-obsidian-light p-6"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
          <div>
            <h3 className="font-serif text-xl text-ivory">{t.sentTitle}</h3>
            <p className="mt-2 text-sm text-ivory-soft">
              {fmt(t.sentBody, { name })}
            </p>
            <button
              type="button"
              onClick={() => {
                setSent(false);
                setName("");
                setEmail("");
                setPhone("");
                setMessage("");
              }}
              className="mt-4 border border-black/20 px-4 py-2 text-xs uppercase tracking-widest text-ivory hover:border-gold hover:text-gold"
            >
              {t.sendAnother}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="relative space-y-5 overflow-hidden border border-black/15 bg-obsidian-light/95 p-6 shadow-boutique sm:p-8"
      aria-labelledby="contact-form-heading"
    >
      <div className="boutique-hairline absolute inset-x-0 top-0 h-px" aria-hidden="true" />
      <h3 id="contact-form-heading" className="font-serif text-3xl font-normal text-ivory">
        {t.heading}
      </h3>
      <p className="text-sm text-ivory-soft">
        {t.intro}
      </p>

      {error && (
        <div
          role="alert"
          aria-live="polite"
          className="border border-red-500/50 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      <div>
        <label htmlFor="inq-name" className="mb-1.5 block text-xs uppercase tracking-wider text-ivory-soft">
          {t.name} <span aria-hidden="true" className="text-gold">*</span>
        </label>
        <input
          id="inq-name"
          name="name"
          type="text"
          required
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full border border-black/20 bg-obsidian px-3.5 py-2.5 text-sm text-ivory placeholder:text-ivory-soft/40 focus:border-gold focus:outline-none"
          placeholder={t.namePlaceholder}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="inq-email" className="mb-1.5 block text-xs uppercase tracking-wider text-ivory-soft">
            {t.email} <span aria-hidden="true" className="text-gold">*</span>
          </label>
          <input
            id="inq-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border border-black/20 bg-obsidian px-3.5 py-2.5 text-sm text-ivory placeholder:text-ivory-soft/40 focus:border-gold focus:outline-none"
            placeholder="you@example.com"
          />
        </div>

        <div>
          <label htmlFor="inq-phone" className="mb-1.5 block text-xs uppercase tracking-wider text-ivory-soft">
            {t.phone}
          </label>
          <input
            id="inq-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full border border-black/20 bg-obsidian px-3.5 py-2.5 text-sm text-ivory placeholder:text-ivory-soft/40 focus:border-gold focus:outline-none"
            placeholder="+1 (305) 555-0199"
          />
        </div>
      </div>

      <div>
        <label htmlFor="inq-type" className="mb-1.5 block text-xs uppercase tracking-wider text-ivory-soft">
          {t.type}
        </label>
        <select
          id="inq-type"
          name="type"
          value={type}
          onChange={(e) => setType(e.target.value as InquiryType)}
          className="w-full border border-black/20 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
        >
          {INQUIRY_TYPES.map((value) => (
            <option key={value} value={value}>
              {typeLabel[value]}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="inq-message" className="mb-1.5 block text-xs uppercase tracking-wider text-ivory-soft">
          {t.message} <span aria-hidden="true" className="text-gold">*</span>
        </label>
        <textarea
          id="inq-message"
          name="message"
          rows={4}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full border border-black/20 bg-obsidian px-3.5 py-2.5 text-sm text-ivory placeholder:text-ivory-soft/40 focus:border-gold focus:outline-none"
          placeholder={t.messagePlaceholder}
        />
      </div>

      <HoneypotField />
      <TurnstileWidget siteKey={turnstileSiteKey} />

      <button
        type="submit"
        disabled={submitting}
        className="btn-gold-sheen min-h-[48px] w-full bg-gold px-7 py-3.5 text-xs font-bold uppercase tracking-[0.2em] text-obsidian hover:bg-gold-bright hover:shadow-gold-glow disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        {submitting ? t.sending : t.send}
      </button>
    </form>
  );
}
