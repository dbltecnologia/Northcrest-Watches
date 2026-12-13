"use client";

import { useEffect, useRef, useState } from "react";
import { Lock } from "lucide-react";

// Minimal typing for Stripe.js v3, loaded from js.stripe.com (Stripe requires loading it from there).
interface StripeElement {
  mount(el: HTMLElement): void;
  destroy(): void;
}
interface StripeElements {
  create(type: "payment"): StripeElement;
}
interface StripeJs {
  elements(options: { clientSecret: string; appearance?: Record<string, unknown> }): StripeElements;
  confirmPayment(options: {
    elements: StripeElements;
    confirmParams: { return_url: string };
    redirect: "if_required";
  }): Promise<{ error?: { message?: string }; paymentIntent?: { status: string } }>;
}
declare global {
  interface Window {
    Stripe?: (publishableKey: string) => StripeJs;
  }
}

let stripeScript: Promise<void> | null = null;

function loadStripeJs(): Promise<void> {
  if (window.Stripe) return Promise.resolve();
  stripeScript ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://js.stripe.com/v3/";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      stripeScript = null;
      reject(new Error("Stripe.js failed to load"));
    };
    document.head.appendChild(script);
  });
  return stripeScript;
}

/**
 * Card authorization (3D Secure when the bank asks). Funds are only held: the order goes to
 * manual review and is captured from the admin panel.
 */
export function StripeCardStep({
  publishableKey,
  clientSecret,
  onAuthorized,
}: {
  publishableKey: string;
  clientSecret: string;
  onAuthorized: () => void;
}) {
  const mountRef = useRef<HTMLDivElement>(null);
  const stripeRef = useRef<{ stripe: StripeJs; elements: StripeElements } | null>(null);
  const [ready, setReady] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let element: StripeElement | null = null;
    let cancelled = false;
    loadStripeJs()
      .then(() => {
        if (cancelled || !window.Stripe || !mountRef.current) return;
        const stripe = window.Stripe(publishableKey);
        const elements = stripe.elements({
          clientSecret,
          appearance: { theme: "night", variables: { colorPrimary: "#dfba83", borderRadius: "0px" } },
        });
        element = elements.create("payment");
        element.mount(mountRef.current);
        stripeRef.current = { stripe, elements };
        setReady(true);
      })
      .catch(() => setError("Secure card form could not load. Please refresh or contact us."));
    return () => {
      cancelled = true;
      element?.destroy();
    };
  }, [publishableKey, clientSecret]);

  async function handleAuthorize() {
    if (!stripeRef.current || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const { stripe, elements } = stripeRef.current;
      const result = await stripe.confirmPayment({
        elements,
        confirmParams: { return_url: window.location.href },
        redirect: "if_required",
      });
      if (result.error) {
        setError(result.error.message || "Your card could not be authorized.");
      } else if (
        result.paymentIntent?.status === "requires_capture" ||
        result.paymentIntent?.status === "succeeded" ||
        result.paymentIntent?.status === "processing"
      ) {
        onAuthorized();
      } else {
        setError("Your card could not be authorized. Please try another card or a bank wire.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mt-6 border border-gold/40 bg-obsidian p-4 sm:p-5">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold">
        Card Authorization
      </p>
      <p className="mt-2 text-xs leading-relaxed text-ivory-soft">
        Your card is authorized now but <strong className="text-ivory">not charged</strong> until
        our team completes the high-value review. Your bank may ask you to confirm (3D Secure).
      </p>
      <div ref={mountRef} className="mt-4 min-h-[120px]" />
      {error && (
        <p role="alert" className="mt-3 border border-red-400/50 bg-red-950/40 px-3 py-2 text-sm text-red-200">
          {error}
        </p>
      )}
      <button
        type="button"
        onClick={handleAuthorize}
        disabled={!ready || submitting}
        className="mt-4 inline-flex w-full items-center justify-center gap-2 bg-gold px-6 py-4 text-sm font-bold uppercase tracking-[0.16em] text-obsidian transition-colors hover:bg-gold-bright disabled:cursor-not-allowed disabled:opacity-60"
      >
        <Lock className="h-4 w-4" aria-hidden="true" />
        {submitting ? "Authorizing..." : "Authorize Card"}
      </button>
    </div>
  );
}
