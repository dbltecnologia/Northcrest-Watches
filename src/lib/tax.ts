import type { StoreSettings } from "./types";

// Pure functions only: imported by the checkout (client), the store and the tests.

const US_STATES: Record<string, string> = {
  ALABAMA: "AL", ALASKA: "AK", ARIZONA: "AZ", ARKANSAS: "AR", CALIFORNIA: "CA",
  COLORADO: "CO", CONNECTICUT: "CT", DELAWARE: "DE", "DISTRICT OF COLUMBIA": "DC",
  FLORIDA: "FL", GEORGIA: "GA", HAWAII: "HI", IDAHO: "ID", ILLINOIS: "IL", INDIANA: "IN",
  IOWA: "IA", KANSAS: "KS", KENTUCKY: "KY", LOUISIANA: "LA", MAINE: "ME", MARYLAND: "MD",
  MASSACHUSETTS: "MA", MICHIGAN: "MI", MINNESOTA: "MN", MISSISSIPPI: "MS", MISSOURI: "MO",
  MONTANA: "MT", NEBRASKA: "NE", NEVADA: "NV", "NEW HAMPSHIRE": "NH", "NEW JERSEY": "NJ",
  "NEW MEXICO": "NM", "NEW YORK": "NY", "NORTH CAROLINA": "NC", "NORTH DAKOTA": "ND",
  OHIO: "OH", OKLAHOMA: "OK", OREGON: "OR", PENNSYLVANIA: "PA", "RHODE ISLAND": "RI",
  "SOUTH CAROLINA": "SC", "SOUTH DAKOTA": "SD", TENNESSEE: "TN", TEXAS: "TX", UTAH: "UT",
  VERMONT: "VT", VIRGINIA: "VA", WASHINGTON: "WA", "WEST VIRGINIA": "WV", WISCONSIN: "WI",
  WYOMING: "WY", "PUERTO RICO": "PR",
};

/** "fl", " Florida " and "FL" all become "FL" (unknown values are just upper-cased). */
export function normalizeStateCode(state: string): string {
  const upper = state.trim().replace(/\./g, "").replace(/\s+/g, " ").toUpperCase();
  return US_STATES[upper] ?? upper;
}

export type TaxSettings = Pick<
  StoreSettings,
  "salesTaxRatePercent" | "stateTaxRates" | "taxAppliesToAllStates" | "allowResaleExemption"
>;

export interface TaxResult {
  taxRatePercent: number;
  taxUsd: number;
  /** Human-readable rule shown on the checkout, invoice and CSV. */
  rule: string;
}

function roundCents(value: number): number {
  return Math.round(value * 100) / 100;
}

export function calculateOrderTax({
  subtotalUsd,
  shippingState,
  resaleCertificate,
  settings,
}: {
  subtotalUsd: number;
  shippingState: string;
  resaleCertificate?: string;
  settings: TaxSettings;
}): TaxResult {
  if (resaleCertificate?.trim() && settings.allowResaleExemption !== false) {
    return {
      taxRatePercent: 0,
      taxUsd: 0,
      rule: "Tax-exempt (Resale Certificate pending verification)",
    };
  }

  const state = normalizeStateCode(shippingState);
  const stateRate = state ? settings.stateTaxRates?.[state] : undefined;
  if (typeof stateRate === "number" && Number.isFinite(stateRate)) {
    return {
      taxRatePercent: stateRate,
      taxUsd: roundCents(subtotalUsd * (stateRate / 100)),
      rule: `${state} sales tax ${stateRate}%`,
    };
  }

  if (settings.taxAppliesToAllStates === true) {
    const rate = settings.salesTaxRatePercent || 0;
    return {
      taxRatePercent: rate,
      taxUsd: roundCents(subtotalUsd * (rate / 100)),
      rule: `Default sales tax ${rate}%`,
    };
  }

  return {
    taxRatePercent: 0,
    taxUsd: 0,
    rule: state ? `No sales tax collected for ${state}` : "No sales tax collected",
  };
}

/** Parses "FL:6, NY:4.5" into { FL: 6, NY: 4.5 }. Invalid entries are ignored. */
export function parseStateTaxRates(text: string): Record<string, number> {
  const rates: Record<string, number> = {};
  for (const part of text.split(/[,;\n]/)) {
    const [rawState, rawRate] = part.split(":");
    if (!rawState || rawRate === undefined || !rawRate.trim()) continue;
    const state = normalizeStateCode(rawState);
    const rate = Number(rawRate.trim().replace("%", ""));
    if (/^[A-Z]{2}$/.test(state) && Number.isFinite(rate) && rate >= 0 && rate <= 20) {
      rates[state] = rate;
    }
  }
  return rates;
}

export function formatStateTaxRates(rates: Record<string, number> | undefined): string {
  return Object.entries(rates ?? {})
    .map(([state, rate]) => `${state}:${rate}`)
    .join(", ");
}
