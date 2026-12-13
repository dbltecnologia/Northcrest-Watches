"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Download, ShieldCheck, Lock, Copy, Check } from "lucide-react";
import type { Order, PaymentMethod, StoreSettings, Watch } from "@/lib/types";
import { formatUsd, watchDisplayName } from "@/lib/format";
import { calculateOrderTax } from "@/lib/tax";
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
        setError(data.error || "Unable to reserve this watch. Please try again.");
        resetTurnstile();
        return;
      }

      setCreatedOrder(data.order);
      setInvoiceUrl(data.invoiceDownloadUrl ?? null);
      setStripeClientSecret(data.stripeClientSecret ?? null);
    } catch {
      setError("Network error while creating your reservation. Please try again.");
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
              Piece Reserved · Invoice Ready
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <h2 className="font-serif text-3xl text-ivory tabular-nums">
                Order {createdOrder.orderNumber}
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
                className="inline-flex items-center gap-1.5 border border-white/15 bg-obsidian px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-ivory-soft transition-colors hover:border-gold hover:text-gold"
              >
                {copiedOrder ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" aria-hidden="true" />
                    Copy
                  </>
                )}
              </button>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-ivory-soft">
              Thank you, <strong className="text-ivory">{createdOrder.buyerName}</strong>.
              The <strong className="text-ivory">{createdOrder.watchTitle}</strong> (Ref.{" "}
              {createdOrder.watchReference}) has been{" "}
              <strong className="text-gold">reserved in our inventory</strong> so it cannot be
              sold twice while your high-value order is reviewed.
            </p>
          </div>
        </div>

        <dl className="mt-6 divide-y divide-white/10 border-y border-white/15 text-sm">
          <div className="flex justify-between gap-4 py-2.5">
            <dt className="text-ivory-soft">Status</dt>
            <dd className="text-right font-semibold text-gold">
              {createdOrder.paymentMethod === "CARD_STRIPE"
                ? cardAuthorized
                  ? "Card Authorized · Under Review"
                  : "Awaiting Card Authorization"
                : createdOrder.status === "UNDER_REVIEW"
                ? "Under High-Value Review (Preview)"
                : "Awaiting Wire Transfer"}
            </dd>
          </div>
          {createdOrder.reservedUntil && (
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="text-ivory-soft">Reserved Until</dt>
              <dd className="text-right text-ivory">
                {new Date(createdOrder.reservedUntil).toLocaleString("en-US", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </dd>
            </div>
          )}
          <div className="flex justify-between gap-4 py-2.5">
            <dt className="text-ivory-soft">Payment Method</dt>
            <dd className="text-right text-ivory">
              {createdOrder.paymentMethod === "BANK_WIRE"
                ? "Bank Wire Transfer (ACH / Wire)"
                : createdOrder.paymentMethod === "CARD_STRIPE"
                ? "Credit Card (authorized, not yet charged)"
                : "Credit Card (Preview — $0.00 collected)"}
            </dd>
          </div>
          <div className="flex justify-between gap-4 py-2.5">
            <dt className="text-ivory-soft">Total USD</dt>
            <dd className="font-serif text-lg text-ivory">
              {formatUsd(createdOrder.totalUsd, true)} USD
            </dd>
          </div>
          <div className="flex justify-between gap-4 py-2.5">
            <dt className="text-ivory-soft">Issued By</dt>
            <dd className="text-right text-ivory">{settings.legalEntity}</dd>
          </div>
        </dl>

        {createdOrder.paymentMethod === "BANK_WIRE" && (
          <p className="mt-4 border border-white/10 bg-obsidian p-4 text-xs leading-relaxed text-ivory-soft">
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
            Your card has been authorized. The amount is on hold and will only be charged after
            our high-value review; you will receive your official invoice by email.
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
                ? "Download Invoice (PDF)"
                : "Download Pro Forma (PDF)"}
            </a>
          )}

          <Link
            href="/"
            className="inline-flex items-center justify-center border border-white/25 px-6 py-3.5 text-sm font-semibold uppercase tracking-[0.14em] text-ivory hover:border-gold hover:text-gold"
          >
            Return to Boutique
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
          {bankRedirectStatus === "processing" ? "Authorization Processing" : "Card Authorized"}
        </h2>
        <p className="mt-3 text-sm text-ivory-soft">
          {bankRedirectStatus === "processing"
            ? "Your bank is still confirming the 3D Secure authorization. We will email you as soon as verification completes and your order moves to high-value review."
            : "Thank you. Your bank confirmed the authorization. The amount is on hold and will only be charged after our high-value review. Your order confirmation was sent by email."}
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex border border-white/25 px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-ivory hover:border-gold hover:text-gold"
        >
          Return to Boutique
        </Link>
      </div>
    );
  }

  if (bankRedirectStatus === "failed") {
    return (
      <div role="alert" className="mx-auto max-w-xl border border-red-400/40 bg-obsidian-light p-8 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-red-300">
          3D Secure Verification Failed
        </p>
        <h2 className="mt-2 font-serif text-3xl text-ivory">Card Authorization Not Completed</h2>
        <p className="mt-3 text-sm leading-relaxed text-ivory-soft">
          Your bank did not complete the card authorization and no payment was collected. Because
          this reference was temporarily reserved during checkout, please contact our concierge to
          retry or switch your order to Bank Wire Transfer.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href={`/contact?watch=${encodeURIComponent(watch.slug)}`}
            className="bg-gold px-6 py-3 text-xs font-bold uppercase tracking-[0.16em] text-obsidian hover:bg-gold-bright"
          >
            Contact Concierge
          </Link>
          <Link
            href="/"
            className="border border-white/25 px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-ivory hover:border-gold hover:text-gold"
          >
            Return to Boutique
          </Link>
        </div>
      </div>
    );
  }

  if (watch.status !== "AVAILABLE") {
    return (
      <div className="mx-auto max-w-xl border border-amber-400/35 bg-obsidian-light p-8 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-300">
          Unavailable for Checkout
        </p>
        <h2 className="mt-2 font-serif text-3xl text-ivory">
          {watchDisplayName(watch)} is {watch.status === "RESERVED" ? "Reserved" : "Sold"}
        </h2>
        <p className="mt-3 text-sm text-ivory-soft">
          This piece is no longer open for online checkout. Contact our concierge to be notified
          if it becomes available or to source a similar reference.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            href={`/contact?watch=${encodeURIComponent(watch.slug)}`}
            className="bg-gold px-6 py-3 text-xs font-bold uppercase tracking-[0.16em] text-obsidian hover:bg-gold-bright"
          >
            Contact Concierge
          </Link>
          <Link
            href="/"
            className="border border-white/20 px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-ivory hover:border-gold"
          >
            Back to Collection
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid items-start gap-8 lg:grid-cols-12">
      <form
        onSubmit={handleSubmit}
        className="relative space-y-7 overflow-hidden border border-white/15 bg-obsidian-light/95 p-5 shadow-boutique sm:p-8 lg:col-span-7"
        aria-labelledby="checkout-form-title"
      >
        <div className="boutique-hairline absolute inset-x-0 top-0 h-px" aria-hidden="true" />
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
            High-Value Reservation &amp; Checkout
          </p>
          <h2 id="checkout-form-title" className="mt-1 font-serif text-2xl text-ivory sm:text-3xl">
            Buyer &amp; Shipping Details
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-ivory-soft">
            {stripePublishableKey
              ? `Submitting reserves this watch immediately and issues a Pro Forma from ${settings.legalEntity}. Card payments are authorized now and only charged after our high-value review.`
              : `Phase 1 Preview & Wire Reservation: submitting reserves this watch immediately and generates an official PDF invoice from ${settings.legalEntity}. Live card capture will be enabled once U.S. payment gateway onboarding and Florida CPA tax review are complete.`}
          </p>
        </div>

        {error && (
          <div
            role="alert"
            aria-live="polite"
            className="border border-red-400/50 bg-red-950/40 px-4 py-3 text-sm text-red-200"
          >
            {error}
          </div>
        )}

        <fieldset>
          <legend className="float-left mb-4 flex w-full items-center gap-3 text-xs font-semibold uppercase tracking-[0.16em] text-gold">
            <span className="inline-flex h-6 w-6 items-center justify-center border border-gold/60 font-serif text-sm">1</span>
            Contact
          </legend>
        <div className="clear-both grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="buyer-name" className="mb-1.5 block text-xs uppercase tracking-wider text-ivory-soft">
              Full Legal Name <span aria-hidden="true" className="text-gold">*</span>
            </label>
            <input
              id="buyer-name"
              name="buyerName"
              type="text"
              required
              autoComplete="name"
              value={buyerName}
              onChange={(e) => setBuyerName(e.target.value)}
              className="w-full border border-white/20 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
              placeholder="Michael Carter"
            />
          </div>

          <div>
            <label htmlFor="buyer-email" className="mb-1.5 block text-xs uppercase tracking-wider text-ivory-soft">
              Email <span aria-hidden="true" className="text-gold">*</span>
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
              className="w-full border border-white/20 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
              placeholder="michael@example.com"
            />
          </div>

          <div>
            <label htmlFor="buyer-phone" className="mb-1.5 block text-xs uppercase tracking-wider text-ivory-soft">
              Phone (U.S. / WhatsApp) <span aria-hidden="true" className="text-gold">*</span>
            </label>
            <input
              id="buyer-phone"
              name="buyerPhone"
              type="tel"
              required
              autoComplete="tel"
              value={buyerPhone}
              onChange={(e) => setBuyerPhone(e.target.value)}
              className="w-full border border-white/20 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
              placeholder="+1 (305) 555-0148"
            />
          </div>

        </div>
        </fieldset>

        <fieldset className="border-t border-white/10 pt-6">
          <legend className="float-left mb-4 flex w-full items-center gap-3 text-xs font-semibold uppercase tracking-[0.16em] text-gold">
            <span className="inline-flex h-6 w-6 items-center justify-center border border-gold/60 font-serif text-sm">2</span>
            Shipping Address
          </legend>
        <div className="clear-both grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="ship-address" className="mb-1.5 block text-xs uppercase tracking-wider text-ivory-soft">
              Street Address <span aria-hidden="true" className="text-gold">*</span>
            </label>
            <input
              id="ship-address"
              name="shippingAddress"
              type="text"
              required
              autoComplete="street-address"
              value={shippingAddress}
              onChange={(e) => setShippingAddress(e.target.value)}
              className="w-full border border-white/20 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
              placeholder="1200 Brickell Ave, Suite 400"
            />
          </div>

          <div>
            <label htmlFor="ship-city" className="mb-1.5 block text-xs uppercase tracking-wider text-ivory-soft">
              City <span aria-hidden="true" className="text-gold">*</span>
            </label>
            <input
              id="ship-city"
              name="shippingCity"
              type="text"
              required
              autoComplete="address-level2"
              value={shippingCity}
              onChange={(e) => setShippingCity(e.target.value)}
              className="w-full border border-white/20 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
              placeholder="Miami"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="ship-state" className="mb-1.5 block text-xs uppercase tracking-wider text-ivory-soft">
                State <span aria-hidden="true" className="text-gold">*</span>
              </label>
              {isUnitedStates ? (
                <select
                  id="ship-state"
                  name="shippingState"
                  required
                  autoComplete="address-level1"
                  value={shippingState}
                  onChange={(e) => setShippingState(e.target.value)}
                  className="w-full border border-white/20 bg-obsidian px-3 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
                >
                  <option value="">Select state…</option>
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
                  className="w-full border border-white/20 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
                  placeholder="FL"
                />
              )}
            </div>

            <div>
              <label htmlFor="ship-zip" className="mb-1.5 block text-xs uppercase tracking-wider text-ivory-soft">
                ZIP Code <span aria-hidden="true" className="text-gold">*</span>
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
                className="w-full border border-white/20 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
                placeholder="33131"
              />
            </div>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="ship-country" className="mb-1.5 block text-xs uppercase tracking-wider text-ivory-soft">
              Country
            </label>
            <input
              id="ship-country"
              name="shippingCountry"
              type="text"
              autoComplete="country-name"
              value={shippingCountry}
              onChange={(e) => setShippingCountry(e.target.value)}
              className="w-full border border-white/20 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="resale-certificate" className="mb-1.5 block text-xs uppercase tracking-wider text-ivory-soft">
              Resale Certificate # (Dealers Only)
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
              className="w-full border border-white/20 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
              placeholder="Optional"
            />
            <p id="resale-certificate-help" className="mt-1 text-[11px] text-ivory-soft/80">
              Tax-exempt resale purchases are verified before shipping.
            </p>
          </div>
        </div>
        </fieldset>

        <fieldset className="border-t border-white/10 pt-6">
          <legend className="float-left mb-4 flex w-full items-center gap-3 text-xs font-semibold uppercase tracking-[0.16em] text-gold">
            <span className="inline-flex h-6 w-6 items-center justify-center border border-gold/60 font-serif text-sm">3</span>
            Payment Method
          </legend>
          <div className="clear-both space-y-3">
            {!wireOnly && overCardLimit && (
              <p role="note" className="border border-amber-400/40 bg-amber-950/30 px-3 py-2.5 text-xs leading-relaxed text-amber-100">
                For purchases above {formatUsd(maxCardOrderUsd)} we accept Bank Wire Transfer only,
                for your security and ours.
              </p>
            )}
            {cardAllowed && (
              <label
                className={`flex cursor-pointer items-start gap-3 border p-4 transition-all ${
                  paymentMethod === cardMethod
                    ? "border-gold/70 bg-gold/[0.06] shadow-gold-soft"
                    : "border-white/10 bg-obsidian/40 hover:border-gold/45"
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value={cardMethod}
                  checked={paymentMethod === cardMethod}
                  onChange={() => setPaymentMethod(cardMethod)}
                  className="mt-1 accent-[#dfba83]"
                />
                {cardMethod === "CARD_STRIPE" ? (
                  <div>
                    <span className="block text-sm font-semibold text-ivory">
                      Credit Card (Authorization &amp; High-Value Review)
                    </span>
                    <span className="block text-xs text-ivory-soft">
                      Your card is authorized after you reserve, with 3D Secure. It is only charged
                      once our team approves the order.
                    </span>
                  </div>
                ) : (
                  <div>
                    <span className="block text-sm font-semibold text-ivory">
                      Credit Card (Preview / High-Value Review)
                    </span>
                    <span className="block text-xs text-ivory-soft">
                      Simulates checkout, reserves the watch, and generates an instant PDF invoice ($0.00 charged now).
                    </span>
                  </div>
                )}
              </label>
            )}

            <label
              className={`flex cursor-pointer items-start gap-3 border p-4 transition-all ${
                paymentMethod === "BANK_WIRE"
                  ? "border-gold/70 bg-gold/[0.06] shadow-gold-soft"
                  : "border-white/10 bg-obsidian/40 hover:border-gold/45"
              }`}
            >
              <input
                type="radio"
                name="paymentMethod"
                value="BANK_WIRE"
                checked={paymentMethod === "BANK_WIRE"}
                onChange={() => setPaymentMethod("BANK_WIRE")}
                className="mt-1 accent-[#dfba83]"
              />
              <div>
                <span className="block text-sm font-semibold text-ivory">
                  Bank Wire Transfer (ACH / Wire)
                </span>
                <span className="block text-xs text-ivory-soft">
                  48-hour exclusive inventory hold for Northcrest Trading LLC wire verification.
                  Numbered Pro Forma PDF issued immediately.
                </span>
              </div>
            </label>
          </div>
        </fieldset>

        <div>
          <label htmlFor="order-notes" className="mb-1.5 block text-xs uppercase tracking-wider text-ivory-soft">
            Order Notes (Optional)
          </label>
          <textarea
            id="order-notes"
            name="notes"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full border border-white/20 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
            placeholder="Preferred delivery window or concierge instructions..."
          />
        </div>

        <HoneypotField />
        <TurnstileWidget siteKey={turnstileSiteKey} />

        <button
          type="submit"
          disabled={submitting}
          className="btn-gold-sheen inline-flex min-h-[52px] w-full items-center justify-center gap-2 bg-gold px-6 py-4 text-xs font-bold uppercase tracking-[0.2em] text-obsidian hover:bg-gold-bright hover:shadow-gold-glow disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Lock className="h-4 w-4" aria-hidden="true" />
          {submitting
            ? "Reserving Timepiece..."
            : paymentMethod === "BANK_WIRE"
            ? "Reserve Watch & Generate Invoice"
            : paymentMethod === "CARD_STRIPE"
            ? "Reserve Watch & Continue to Card"
            : "Complete Preview Checkout & Generate Invoice"}
        </button>
      </form>

      {/* Order Summary */}
      <aside
        aria-label="Order summary"
        className="relative order-first overflow-hidden border border-gold/25 bg-obsidian-light/95 p-5 shadow-boutique sm:p-6 lg:sticky lg:top-24 lg:order-last lg:col-span-5"
      >
        <div className="boutique-hairline absolute inset-x-0 top-0 h-px" aria-hidden="true" />
        <span aria-hidden="true" className="pointer-events-none absolute left-2 top-2 h-2.5 w-2.5 border-l border-t border-gold/45" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-2 right-2 h-2.5 w-2.5 border-b border-r border-gold/45" />
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
          Order Summary
        </p>
        <div className="mt-4 flex gap-4">
          {watch.images[0] ? (
            <img
              src={watch.images[0].url}
              alt={watchDisplayName(watch)}
              className="h-20 w-20 shrink-0 border border-white/15 object-cover sm:h-24 sm:w-24"
            />
          ) : (
            <div
              aria-hidden="true"
              className="flex h-20 w-20 shrink-0 items-center justify-center border border-white/15 bg-[#111c22] text-center text-[10px] uppercase tracking-[0.12em] text-ivory-soft sm:h-24 sm:w-24"
            >
              Photo soon
            </div>
          )}
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-wider text-gold">{watch.brand}</p>
            <h3 className="break-words font-serif text-lg text-ivory sm:text-xl">{watchDisplayName(watch)}</h3>
            <p className="mt-1 text-xs text-ivory-soft">Ref. {watch.reference}</p>
            <p className="mt-1 text-xs text-ivory-soft">{watch.accessories}</p>
          </div>
        </div>

        <dl className="mt-6 space-y-2.5 border-y border-white/15 py-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-ivory-soft">Timepiece Subtotal</dt>
            <dd className="text-ivory">{formatUsd(subtotal, true)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ivory-soft">Insured Shipping</dt>
            <dd className="text-ivory">
              {shipping === 0 ? "Complimentary" : formatUsd(shipping, true)}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="min-w-0 text-ivory-soft">
              Sales Tax ({taxResult.taxRatePercent}%)
              <span className="block break-words text-[11px] text-ivory-soft/70">
                {shippingState.trim() || resaleCertificate.trim()
                  ? taxResult.rule
                  : "Enter shipping state to calculate"}
              </span>
            </dt>
            <dd className="shrink-0 text-ivory">{formatUsd(tax, true)}</dd>
          </div>
        </dl>

        <div className="mt-4 flex items-baseline justify-between">
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-ivory-soft">
            Total USD
          </span>
          <span className="font-serif text-2xl text-ivory tabular-nums sm:text-3xl">
            {formatUsd(total, true)} <span className="font-sans text-xs text-gold/90">USD</span>
          </span>
        </div>

        <div className="mt-6 flex items-start gap-2.5 border border-white/10 bg-obsidian p-4 text-xs leading-relaxed text-ivory-soft">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
          <span>
            {settings.salesTaxNote} Inventory is automatically locked upon submission so this
            piece cannot be double-sold.
          </span>
        </div>
      </aside>
    </div>
  );
}
