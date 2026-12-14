"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Download,
  ShieldCheck,
  Lock,
  Copy,
  Check,
  CreditCard,
  Landmark,
} from "lucide-react";
import type { Order, PaymentMethod, StoreSettings, Watch } from "@/lib/types";
import { formatUsd, watchDisplayName } from "@/lib/format";
import { calculateOrderTax } from "@/lib/tax";
import { fmt } from "@/i18n/config";
import { useLocale, useMessages } from "@/i18n/provider";
import { HoneypotField, resetTurnstile, TurnstileWidget } from "./form-guards";
import { StripeCardStep } from "./stripe-card-step";

const US_STATES: Array<[string, string]> = [
  ["AL", "Alabama"], ["AK", "Alaska"], ["AZ", "Arizona"], ["AR", "Arkansas"],
  ["CA", "California"], ["CO", "Colorado"], ["CT", "Connecticut"], ["DE", "Delaware"],
  ["DC", "District of Columbia"], ["FL", "Florida"], ["GA", "Georgia"], ["HI", "Hawaii"],
  ["ID", "Idaho"], ["IL", "Illinois"], ["IN", "Indiana"], ["IA", "Iowa"],
  ["KS", "Kansas"], ["KY", "Kentucky"], ["LA", "Louisiana"], ["ME", "Maine"],
  ["MD", "Maryland"], ["MA", "Massachusetts"], ["MI", "Michigan"], ["MN", "Minnesota"],
  ["MS", "Mississippi"], ["MO", "Missouri"], ["MT", "Montana"], ["NE", "Nebraska"],
  ["NV", "Nevada"], ["NH", "New Hampshire"], ["NJ", "New Jersey"], ["NM", "New Mexico"],
  ["NY", "New York"], ["NC", "North Carolina"], ["ND", "North Dakota"], ["OH", "Ohio"],
  ["OK", "Oklahoma"], ["OR", "Oregon"], ["PA", "Pennsylvania"], ["RI", "Rhode Island"],
  ["SC", "South Carolina"], ["SD", "South Dakota"], ["TN", "Tennessee"], ["TX", "Texas"],
  ["UT", "Utah"], ["VT", "Vermont"], ["VA", "Virginia"], ["WA", "Washington"],
  ["WV", "West Virginia"], ["WI", "Wisconsin"], ["WY", "Wyoming"],
];

// Presentation tokens shared by the checkout form (house style: hairlines, uppercase labels, gold focus).
const NUMS = "[font-variant-numeric:lining-nums_tabular-nums]";
const LABEL = "mb-2 block text-[11px] font-medium uppercase tracking-[0.16em] text-ivory-soft";
const FIELD =
  "min-h-[48px] w-full border border-black/15 bg-obsidian/80 px-3.5 py-3 text-sm text-ivory placeholder:text-ivory-soft/35 transition-colors hover:border-black/30 focus:border-gold focus:shadow-[0_0_0_1px_rgba(223,186,131,0.35)] focus:outline-none";
const LEGEND = "float-left mb-6 flex w-full items-center gap-4 font-serif text-2xl font-normal text-ivory";
const STEP_NUMBER =
  "inline-flex h-8 w-8 shrink-0 items-center justify-center border border-gold/50 font-serif text-base text-gold [font-variant-numeric:lining-nums]";
const RADIO = "mt-1 h-4 w-4 shrink-0 cursor-pointer accent-[#8a682c]";
const PAYMENT_TITLE = "block text-sm font-semibold text-ivory";
const PAYMENT_TEXT = "mt-1.5 block text-xs leading-relaxed text-ivory-soft";

function paymentOptionClass(selected: boolean) {
  return `relative flex cursor-pointer items-start gap-4 border p-4 transition-colors sm:p-5 ${
    selected
      ? "border-gold/60 bg-gold/[0.05] shadow-gold-soft"
      : "border-black/10 bg-obsidian/40 hover:border-gold/40"
  }`;
}

export function CheckoutClient({
  watch,
  settings,
  turnstileSiteKey,
  stripePublishableKey,
}: {
  watch: Watch;
  settings: StoreSettings;
  turnstileSiteKey?: string;
  /** Set only when Stripe is configured on the server: card checkout becomes a real authorization. */
  stripePublishableKey?: string;
}) {
  const t = useMessages();
  const c = t.checkout;
  const locale = useLocale();
  const wireOnly = settings.checkoutMode === "WIRE_ONLY";
  const maxCardOrderUsd = settings.maxCardOrderUsd ?? 25000;
  const overCardLimit = watch.priceUsd > maxCardOrderUsd;
  const cardAllowed = !wireOnly && !overCardLimit;
  const cardMethod: PaymentMethod = stripePublishableKey ? "CARD_STRIPE" : "CARD_PREVIEW";
  const [buyerName, setBuyerName] = useState("");
  const [buyerEmail, setBuyerEmail] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [shippingCity, setShippingCity] = useState("");
  const [shippingState, setShippingState] = useState("");
  const [shippingZip, setShippingZip] = useState("");
  const [shippingCountry, setShippingCountry] = useState("United States");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    cardAllowed ? cardMethod : "BANK_WIRE"
  );
  const [resaleCertificate, setResaleCertificate] = useState("");
  const [notes, setNotes] = useState("");
  const [stripeClientSecret, setStripeClientSecret] = useState<string | null>(null);
  const [cardAuthorized, setCardAuthorized] = useState(false);
  const [bankRedirectStatus, setBankRedirectStatus] = useState<
    "succeeded" | "failed" | "processing" | null
  >(null);

  // 3D Secure can redirect to the bank and back here with ?redirect_status=...
  useEffect(() => {
    const status = new URLSearchParams(window.location.search).get("redirect_status");
    if (status === "succeeded" || status === "failed" || status === "processing") {
      setBankRedirectStatus(status);
    }
  }, []);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);
  const [invoiceUrl, setInvoiceUrl] = useState<string | null>(null);
  const [copiedOrder, setCopiedOrder] = useState(false);

  const isUnitedStates = /^(united states|usa|us|u\.s\.a\.?)$/i.test(shippingCountry.trim());

  const subtotal = watch.priceUsd;
  const shipping = settings.insuredShippingUsd || 0;
  const taxResult = calculateOrderTax({
    subtotalUsd: subtotal,
    shippingState,
    resaleCertificate,
    settings,
  });
  const tax = taxResult.taxUsd;
  const total = Math.round((subtotal + shipping + tax) * 100) / 100;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    setSubmitting(true);
    const formData = new FormData(e.currentTarget);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          watchId: watch.id,
          buyerName,
          buyerEmail,
          buyerPhone,
          shippingAddress,
          shippingCity,
          shippingState,
          shippingZip,
          shippingCountry,
          paymentMethod,
          resaleCertificate,
          notes,
          website: formData.get("website") || "",
          turnstileToken: formData.get("cf-turnstile-response") || "",
        }),
      });

      const data = (await res.json()) as {
        order?: Order;
        invoiceDownloadUrl?: string;
        stripeClientSecret?: string;
        error?: string;
      };
      if (!res.ok || !data.order) {
        setError(data.error || c.form.errorGeneric);
        resetTurnstile();
        return;
      }

      setCreatedOrder(data.order);
      setInvoiceUrl(data.invoiceDownloadUrl ?? null);
      setStripeClientSecret(data.stripeClientSecret ?? null);
    } catch {
      setError(c.form.errorNetwork);
      resetTurnstile();
    } finally {
      setSubmitting(false);
    }
  }

  if (createdOrder) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="relative mx-auto max-w-2xl overflow-hidden border border-gold/40 bg-obsidian-light p-6 shadow-boutique sm:p-10"
      >
        <div className="boutique-hairline absolute inset-x-0 top-0 h-px" aria-hidden="true" />
        <span aria-hidden="true" className="pointer-events-none absolute left-2.5 top-2.5 h-3 w-3 border-l border-t border-gold/50" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 right-2.5 h-3 w-3 border-b border-r border-gold/50" />

        <div className="flex items-start gap-4">
          <CheckCircle2 className="mt-1 h-7 w-7 shrink-0 text-gold" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
              {c.confirmation.eyebrow}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <h2 className={`font-serif text-3xl text-ivory ${NUMS}`}>
                {fmt(c.confirmation.orderTitle, { number: createdOrder.orderNumber })}
              </h2>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(createdOrder.orderNumber);
                    setCopiedOrder(true);
                    window.setTimeout(() => setCopiedOrder(false), 2000);
                  } catch {
                    // Ignore if clipboard unavailable
                  }
                }}
                className="inline-flex items-center gap-1.5 border border-black/15 bg-obsidian px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-ivory-soft transition-colors hover:border-gold hover:text-gold"
              >
                {copiedOrder ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-600" aria-hidden="true" />
                    {c.confirmation.copied}
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" aria-hidden="true" />
                    {c.confirmation.copy}
                  </>
                )}
              </button>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-ivory-soft">
              {c.confirmation.thanksBefore}
              <strong className="text-ivory">{createdOrder.buyerName}</strong>
              {c.confirmation.thanksAfterName}
              <strong className="text-ivory">{createdOrder.watchTitle}</strong>
              {fmt(c.confirmation.thanksAfterWatch, { reference: createdOrder.watchReference })}
              <strong className="text-gold">{c.confirmation.thanksStrong}</strong>
              {c.confirmation.thanksAfter}
            </p>
          </div>
        </div>

        <dl className="mt-6 divide-y divide-black/10 border-y border-black/15 text-sm">
          <div className="flex justify-between gap-4 py-2.5">
            <dt className="text-ivory-soft">{c.confirmation.status}</dt>
            <dd className="text-right font-semibold text-gold">
              {createdOrder.paymentMethod === "CARD_STRIPE"
                ? cardAuthorized
                  ? c.confirmation.statusCardAuthorized
                  : c.confirmation.statusAwaitingCard
                : createdOrder.status === "UNDER_REVIEW"
                ? c.confirmation.statusPreview
                : c.confirmation.statusAwaitingWire}
            </dd>
          </div>
          {createdOrder.reservedUntil && (
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="text-ivory-soft">{c.confirmation.reservedUntil}</dt>
              <dd className="text-right text-ivory">
                {new Date(createdOrder.reservedUntil).toLocaleString(locale === "en" ? "en-US" : locale, {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </dd>
            </div>
          )}
          <div className="flex justify-between gap-4 py-2.5">
            <dt className="text-ivory-soft">{c.confirmation.paymentMethod}</dt>
            <dd className="text-right text-ivory">
              {createdOrder.paymentMethod === "BANK_WIRE"
                ? c.confirmation.methodWire
                : createdOrder.paymentMethod === "CARD_STRIPE"
                ? c.confirmation.methodStripe
                : c.confirmation.methodPreview}
            </dd>
          </div>
          <div className="flex justify-between gap-4 py-2.5">
            <dt className="text-ivory-soft">{c.common.totalUsd}</dt>
            <dd className={`font-serif text-lg text-ivory ${NUMS}`}>
              {formatUsd(createdOrder.totalUsd, true)} USD
            </dd>
          </div>
          <div className="flex justify-between gap-4 py-2.5">
            <dt className="text-ivory-soft">{c.confirmation.issuedBy}</dt>
            <dd className="text-right text-ivory">{settings.legalEntity}</dd>
          </div>
        </dl>

        {createdOrder.paymentMethod === "BANK_WIRE" && (
          <p className="mt-4 border border-black/10 bg-obsidian p-4 text-xs leading-relaxed text-ivory-soft">
            {settings.wireInstructionsNote}
          </p>
        )}

        {createdOrder.paymentMethod === "CARD_STRIPE" &&
          stripePublishableKey &&
          stripeClientSecret &&
          !cardAuthorized && (
            <StripeCardStep
              publishableKey={stripePublishableKey}
              clientSecret={stripeClientSecret}
              onAuthorized={() => setCardAuthorized(true)}
            />
          )}

        {cardAuthorized && (
          <p className="mt-4 border border-gold/30 bg-obsidian p-4 text-xs leading-relaxed text-ivory-soft">
            {c.confirmation.cardAuthorizedNote}
          </p>
        )}

        <div className="mt-7 flex flex-wrap gap-3">
          {invoiceUrl && (
            <a
              href={invoiceUrl}
              className="btn-gold-sheen inline-flex items-center gap-2 bg-gold px-6 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-obsidian hover:bg-gold-bright hover:shadow-gold-glow"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              {createdOrder.status === "PAID" || createdOrder.status === "SHIPPED"
                ? c.confirmation.downloadInvoice
                : c.confirmation.downloadProForma}
            </a>
          )}

          <Link
            href="/"
            className="inline-flex items-center justify-center border border-black/25 px-6 py-3.5 text-sm font-semibold uppercase tracking-[0.14em] text-ivory hover:border-gold hover:text-gold"
          >
            {c.common.returnToBoutique}
          </Link>
        </div>
      </div>
    );
  }

  if (bankRedirectStatus === "succeeded" || bankRedirectStatus === "processing") {
    return (
      <div role="status" className="mx-auto max-w-xl border border-gold/40 bg-obsidian-light p-8 text-center">
        <CheckCircle2 className="mx-auto h-7 w-7 text-gold" aria-hidden="true" />
        <h2 className="mt-3 font-serif text-3xl text-ivory">
          {bankRedirectStatus === "processing" ? c.bankReturn.processingTitle : c.bankReturn.authorizedTitle}
        </h2>
        <p className="mt-3 text-sm text-ivory-soft">
          {bankRedirectStatus === "processing"
            ? c.bankReturn.processingText
            : c.bankReturn.authorizedText}
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex border border-black/25 px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-ivory hover:border-gold hover:text-gold"
        >
          {c.common.returnToBoutique}
        </Link>
      </div>
    );
  }

  if (bankRedirectStatus === "failed") {
    return (
      <div role="alert" className="mx-auto max-w-xl border border-red-500/40 bg-obsidian-light p-8 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-red-700">
          {c.bankReturn.failedEyebrow}
        </p>
        <h2 className="mt-2 font-serif text-3xl text-ivory">{c.bankReturn.failedTitle}</h2>
        <p className="mt-3 text-sm leading-relaxed text-ivory-soft">
          {c.bankReturn.failedText}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href={`/contact?watch=${encodeURIComponent(watch.slug)}`}
            className="bg-gold px-6 py-3 text-xs font-bold uppercase tracking-[0.16em] text-obsidian hover:bg-gold-bright"
          >
            {c.common.contactConcierge}
          </Link>
          <Link
            href="/"
            className="border border-black/25 px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-ivory hover:border-gold hover:text-gold"
          >
            {c.common.returnToBoutique}
          </Link>
        </div>
      </div>
    );
  }

  if (watch.status !== "AVAILABLE" || watch.priceUsd <= 0) {
    return (
      <div className="mx-auto max-w-xl border border-amber-600/35 bg-obsidian-light p-8 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-700">
          {c.unavailable.eyebrow}
        </p>
        <h2 className="mt-2 font-serif text-3xl text-ivory">
          {watch.status === "AVAILABLE"
            ? `${watchDisplayName(watch)} — ${t.chrome.priceOnRequest}`
            : fmt(watch.status === "RESERVED" ? c.unavailable.titleReserved : c.unavailable.titleSold, {
                name: watchDisplayName(watch),
              })}
        </h2>
        <p className="mt-3 text-sm text-ivory-soft">
          {c.unavailable.text}
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            href={`/contact?watch=${encodeURIComponent(watch.slug)}`}
            className="bg-gold px-6 py-3 text-xs font-bold uppercase tracking-[0.16em] text-obsidian hover:bg-gold-bright"
          >
            {c.common.contactConcierge}
          </Link>
          <Link
            href="/"
            className="border border-black/20 px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-ivory hover:border-gold"
          >
            {c.unavailable.backToCollection}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-12">
      <form
        onSubmit={handleSubmit}
        className="relative space-y-10 overflow-hidden border border-black/10 bg-obsidian-light/95 p-5 shadow-boutique sm:p-10 lg:col-span-7"
        aria-labelledby="checkout-form-title"
      >
        <div className="boutique-hairline absolute inset-x-0 top-0 h-px" aria-hidden="true" />
        <span aria-hidden="true" className="pointer-events-none absolute left-2.5 top-2.5 h-3 w-3 border-l border-t border-gold/40" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 right-2.5 h-3 w-3 border-b border-r border-gold/40" />
        <div>
          <div className="flex items-center gap-3">
            <span className="h-px w-6 bg-gold/70" aria-hidden="true" />
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-gold">
              {c.form.eyebrow}
            </p>
          </div>
          <h2 id="checkout-form-title" className="mt-4 font-serif text-3xl font-normal leading-tight text-ivory sm:text-4xl">
            {c.form.title}
          </h2>
          <p className="mt-4 max-w-[60ch] text-[13px] leading-relaxed text-ivory-soft/90">
            {stripePublishableKey
              ? fmt(c.form.introStripe, { entity: settings.legalEntity })
              : fmt(c.form.introPreview, { entity: settings.legalEntity })}
          </p>
        </div>

        {error && (
          <div
            role="alert"
            aria-live="polite"
            className="border border-red-500/50 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {error}
          </div>
        )}

        <fieldset className="border-t border-black/10 pt-8">
          <legend className={LEGEND}>
            <span className={STEP_NUMBER}>1</span>
            {c.form.stepContact}
          </legend>
        <div className="clear-both grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="buyer-name" className={LABEL}>
              {c.form.fullName} <span aria-hidden="true" className="text-gold">*</span>
            </label>
            <input
              id="buyer-name"
              name="buyerName"
              type="text"
              required
              autoComplete="name"
              value={buyerName}
              onChange={(e) => setBuyerName(e.target.value)}
              className={FIELD}
              placeholder="Michael Carter"
            />
          </div>

          <div>
            <label htmlFor="buyer-email" className={LABEL}>
              {c.form.email} <span aria-hidden="true" className="text-gold">*</span>
            </label>
            <input
              id="buyer-email"
              name="buyerEmail"
              type="email"
              required
              autoComplete="email"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              value={buyerEmail}
              onChange={(e) => setBuyerEmail(e.target.value)}
              className={FIELD}
              placeholder="michael@example.com"
            />
          </div>

          <div>
            <label htmlFor="buyer-phone" className={LABEL}>
              {c.form.phone} <span aria-hidden="true" className="text-gold">*</span>
            </label>
            <input
              id="buyer-phone"
              name="buyerPhone"
              type="tel"
              required
              autoComplete="tel"
              value={buyerPhone}
              onChange={(e) => setBuyerPhone(e.target.value)}
              className={FIELD}
              placeholder="+1 (305) 555-0148"
            />
          </div>

        </div>
        </fieldset>

        <fieldset className="border-t border-black/10 pt-8">
          <legend className={LEGEND}>
            <span className={STEP_NUMBER}>2</span>
            {c.form.stepShipping}
          </legend>
        <div className="clear-both grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="ship-address" className={LABEL}>
              {c.form.street} <span aria-hidden="true" className="text-gold">*</span>
            </label>
            <input
              id="ship-address"
              name="shippingAddress"
              type="text"
              required
              autoComplete="street-address"
              value={shippingAddress}
              onChange={(e) => setShippingAddress(e.target.value)}
              className={FIELD}
              placeholder="1200 Brickell Ave, Suite 400"
            />
          </div>

          <div>
            <label htmlFor="ship-city" className={LABEL}>
              {c.form.city} <span aria-hidden="true" className="text-gold">*</span>
            </label>
            <input
              id="ship-city"
              name="shippingCity"
              type="text"
              required
              autoComplete="address-level2"
              value={shippingCity}
              onChange={(e) => setShippingCity(e.target.value)}
              className={FIELD}
              placeholder="Miami"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="min-w-0">
              <label htmlFor="ship-state" className={LABEL}>
                {c.form.state} <span aria-hidden="true" className="text-gold">*</span>
              </label>
              {isUnitedStates ? (
                <select
                  id="ship-state"
                  name="shippingState"
                  required
                  autoComplete="address-level1"
                  value={shippingState}
                  onChange={(e) => setShippingState(e.target.value)}
                  className={`${FIELD} select-field pl-3`}
                >
                  <option value="">{c.form.statePlaceholder}</option>
                  {US_STATES.map(([code, name]) => (
                    <option key={code} value={code}>
                      {code} — {name}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  id="ship-state"
                  name="shippingState"
                  type="text"
                  required
                  autoComplete="address-level1"
                  value={shippingState}
                  onChange={(e) => setShippingState(e.target.value)}
                  className={FIELD}
                  placeholder="FL"
                />
              )}
            </div>

            <div className="min-w-0">
              <label htmlFor="ship-zip" className={LABEL}>
                {c.form.zip} <span aria-hidden="true" className="text-gold">*</span>
              </label>
              <input
                id="ship-zip"
                name="shippingZip"
                type="text"
                required
                inputMode="numeric"
                autoComplete="postal-code"
                value={shippingZip}
                onChange={(e) => setShippingZip(e.target.value)}
                className={FIELD}
                placeholder="33131"
              />
            </div>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="ship-country" className={LABEL}>
              {c.form.country}
            </label>
            <input
              id="ship-country"
              name="shippingCountry"
              type="text"
              autoComplete="country-name"
              value={shippingCountry}
              onChange={(e) => setShippingCountry(e.target.value)}
              className={FIELD}
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="resale-certificate" className={LABEL}>
              {c.form.resaleLabel}
            </label>
            <input
              id="resale-certificate"
              name="resaleCertificate"
              type="text"
              maxLength={80}
              autoComplete="off"
              value={resaleCertificate}
              onChange={(e) => setResaleCertificate(e.target.value)}
              aria-describedby="resale-certificate-help"
              className={FIELD}
              placeholder={c.form.resalePlaceholder}
            />
            <p id="resale-certificate-help" className="mt-2 text-[11px] leading-relaxed text-ivory-soft/75">
              {c.form.resaleHelp}
            </p>
          </div>
        </div>
        </fieldset>

        <fieldset className="border-t border-black/10 pt-8">
          <legend className={LEGEND}>
            <span className={STEP_NUMBER}>3</span>
            {c.form.stepPayment}
          </legend>
          <div className="clear-both space-y-3">
            {!wireOnly && overCardLimit && (
              <p role="note" className="border-l-2 border-amber-600/60 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900">
                {c.payment.cardLimitBefore}
                <span className={NUMS}>{formatUsd(maxCardOrderUsd)}</span>
                {c.payment.cardLimitAfter}
              </p>
            )}
            {cardAllowed && (
              <label className={paymentOptionClass(paymentMethod === cardMethod)}>
                <input
                  type="radio"
                  name="paymentMethod"
                  value={cardMethod}
                  checked={paymentMethod === cardMethod}
                  onChange={() => setPaymentMethod(cardMethod)}
                  className={RADIO}
                />
                {cardMethod === "CARD_STRIPE" ? (
                  <div className="min-w-0 flex-1">
                    <span className={PAYMENT_TITLE}>
                      {c.payment.stripeTitle}
                    </span>
                    <span className={PAYMENT_TEXT}>
                      {c.payment.stripeText}
                    </span>
                  </div>
                ) : (
                  <div className="min-w-0 flex-1">
                    <span className={PAYMENT_TITLE}>
                      {c.payment.previewTitle}
                    </span>
                    <span className={PAYMENT_TEXT}>
                      {c.payment.previewText}
                    </span>
                  </div>
                )}
                <CreditCard
                  className={`mt-0.5 hidden h-5 w-5 shrink-0 transition-colors sm:block ${
                    paymentMethod === cardMethod ? "text-gold" : "text-ivory-soft/40"
                  }`}
                  strokeWidth={1.25}
                  aria-hidden="true"
                />
              </label>
            )}

            <label className={paymentOptionClass(paymentMethod === "BANK_WIRE")}>
              <input
                type="radio"
                name="paymentMethod"
                value="BANK_WIRE"
                checked={paymentMethod === "BANK_WIRE"}
                onChange={() => setPaymentMethod("BANK_WIRE")}
                className={RADIO}
              />
              <div className="min-w-0 flex-1">
                <span className={PAYMENT_TITLE}>
                  {c.payment.wireTitle}
                </span>
                <span className={PAYMENT_TEXT}>
                  {c.payment.wireText}
                </span>
              </div>
              <Landmark
                className={`mt-0.5 hidden h-5 w-5 shrink-0 transition-colors sm:block ${
                  paymentMethod === "BANK_WIRE" ? "text-gold" : "text-ivory-soft/40"
                }`}
                strokeWidth={1.25}
                aria-hidden="true"
              />
            </label>
          </div>
        </fieldset>

        <div className="border-t border-black/10 pt-8">
          <label htmlFor="order-notes" className={LABEL}>
            {c.form.notesLabel}
          </label>
          <textarea
            id="order-notes"
            name="notes"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className={`${FIELD} resize-y leading-relaxed`}
            placeholder={c.form.notesPlaceholder}
          />
        </div>

        <HoneypotField />
        <TurnstileWidget siteKey={turnstileSiteKey} />

        <div className="space-y-5">
          {/* On small screens the summary sits above the form: repeat the total next to the action. */}
          <div className="flex items-baseline justify-between gap-4 border-y border-black/10 py-4 lg:hidden">
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ivory-soft">
              {c.common.totalUsd}
            </span>
            <span className={`font-serif text-2xl text-ivory ${NUMS}`}>
              {formatUsd(total, true)} <span className="font-sans text-xs text-gold/90">USD</span>
            </span>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-gold-sheen inline-flex min-h-[56px] w-full items-center justify-center gap-2.5 bg-gold px-5 py-4 text-center text-xs font-bold uppercase tracking-[0.14em] sm:px-6 sm:tracking-[0.2em] text-obsidian hover:bg-gold-bright hover:shadow-gold-glow disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
            {submitting
              ? c.form.submitting
              : paymentMethod === "BANK_WIRE"
              ? c.form.submitWire
              : paymentMethod === "CARD_STRIPE"
              ? c.form.submitCard
              : c.form.submitPreview}
          </button>
        </div>
      </form>

      {/* Order Summary */}
      <aside
        aria-label={c.summary.ariaLabel}
        className="relative order-first overflow-hidden border border-gold/25 bg-obsidian-light/95 p-5 shadow-boutique sm:p-8 lg:sticky lg:top-24 lg:order-last lg:col-span-5"
      >
        <div className="boutique-hairline absolute inset-x-0 top-0 h-px" aria-hidden="true" />
        <span aria-hidden="true" className="pointer-events-none absolute left-2.5 top-2.5 h-3 w-3 border-l border-t border-gold/45" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 right-2.5 h-3 w-3 border-b border-r border-gold/45" />
        <div className="flex items-center gap-3">
          <span className="h-px w-6 bg-gold/70" aria-hidden="true" />
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-gold">
            {c.summary.eyebrow}
          </p>
        </div>
        <div className="mt-5 flex gap-4 lg:mt-6 lg:flex-col lg:gap-5">
          {watch.images[0] ? (
            <div className="h-24 w-24 shrink-0 overflow-hidden border border-black/10 bg-obsidian-deep sm:h-28 sm:w-28 lg:aspect-[4/3] lg:h-auto lg:w-full">
              <img
                src={watch.images[0].url}
                alt={watchDisplayName(watch)}
                className="h-full w-full object-cover"
              />
            </div>
          ) : (
            <div
              aria-hidden="true"
              className="flex h-24 w-24 shrink-0 items-center justify-center border border-black/10 bg-obsidian-deep text-center text-[10px] uppercase tracking-[0.12em] text-ivory-soft sm:h-28 sm:w-28 lg:aspect-[4/3] lg:h-auto lg:w-full"
            >
              {c.summary.photoSoon}
            </div>
          )}
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">{watch.brand}</p>
            <h3 className="mt-1 break-words font-serif text-xl leading-snug text-ivory sm:text-2xl">{watchDisplayName(watch)}</h3>
            <p className={`mt-2 text-xs text-ivory-soft ${NUMS}`}>{fmt(c.summary.reference, { reference: watch.reference })}</p>
            <p className="mt-1 text-xs leading-relaxed text-ivory-soft/80">{watch.accessories}</p>
          </div>
        </div>

        <dl className={`mt-7 space-y-3 border-y border-black/10 py-5 text-sm ${NUMS}`}>
          <div className="flex justify-between gap-4">
            <dt className="text-ivory-soft">{c.summary.subtotal}</dt>
            <dd className="text-ivory">{formatUsd(subtotal, true)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-ivory-soft">{c.summary.shipping}</dt>
            <dd className="text-ivory">
              {shipping === 0 ? c.summary.complimentary : formatUsd(shipping, true)}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="min-w-0 text-ivory-soft">
              {fmt(c.summary.salesTax, { rate: taxResult.taxRatePercent })}
              <span className="mt-0.5 block break-words text-[11px] leading-relaxed text-ivory-soft/65">
                {shippingState.trim() || resaleCertificate.trim()
                  ? taxResult.rule
                  : c.summary.taxPending}
              </span>
            </dt>
            <dd className="shrink-0 text-ivory">{formatUsd(tax, true)}</dd>
          </div>
        </dl>

        <div className="mt-5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ivory-soft">
            {c.common.totalUsd}
          </span>
          <span className={`font-serif text-3xl text-ivory sm:text-4xl ${NUMS}`}>
            {formatUsd(total, true)} <span className="font-sans text-xs text-gold/90">USD</span>
          </span>
        </div>

        <div className="mt-7 flex items-start gap-3 border-t border-black/10 pt-5 text-xs leading-relaxed text-ivory-soft/80">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-gold" strokeWidth={1.5} aria-hidden="true" />
          <span>
            {settings.salesTaxNote} {c.summary.lockNote}
          </span>
        </div>
      </aside>
    </div>
  );
}
