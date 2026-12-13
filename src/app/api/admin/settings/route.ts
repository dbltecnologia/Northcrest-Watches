import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { markInquiryRead, readStore, saveSettings } from "@/lib/store";
import { normalizeStateCode } from "@/lib/tax";

/** Keeps only valid "XX": 0–20 entries. */
function cleanStateTaxRates(input: Record<string, unknown>): Record<string, number> {
  const rates: Record<string, number> = {};
  for (const [rawState, rawRate] of Object.entries(input)) {
    const state = normalizeStateCode(rawState);
    if (/^[A-Z]{2}$/.test(state) && typeof rawRate === "number" && Number.isFinite(rawRate)) {
      rates[state] = Math.max(0, Math.min(20, rawRate));
    }
  }
  return rates;
}

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const store = await readStore();
  return NextResponse.json({
    settings: store.settings,
    inquiries: store.inquiries,
  });
}

export async function PATCH(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  if (typeof body.markInquiryReadId === "string") {
    await markInquiryRead(body.markInquiryReadId, Boolean(body.read ?? true));
    return NextResponse.json({ ok: true });
  }

  const settings = await saveSettings({
    storeName: typeof body.storeName === "string" ? body.storeName.trim() : undefined,
    legalEntity: typeof body.legalEntity === "string" ? body.legalEntity.trim() : undefined,
    legalAddress: typeof body.legalAddress === "string" ? body.legalAddress.trim() : undefined,
    email: typeof body.email === "string" ? body.email.trim() : undefined,
    phone: typeof body.phone === "string" ? body.phone.trim() : undefined,
    whatsapp: typeof body.whatsapp === "string" ? body.whatsapp.trim() : undefined,
    instagramHandle:
      typeof body.instagramHandle === "string" ? body.instagramHandle.trim() : undefined,
    salesTaxRatePercent:
      typeof body.salesTaxRatePercent === "number" && Number.isFinite(body.salesTaxRatePercent)
        ? Math.max(0, Math.min(20, body.salesTaxRatePercent))
        : undefined,
    salesTaxNote: typeof body.salesTaxNote === "string" ? body.salesTaxNote.trim() : undefined,
    insuredShippingUsd:
      typeof body.insuredShippingUsd === "number" && Number.isFinite(body.insuredShippingUsd)
        ? Math.max(0, body.insuredShippingUsd)
        : undefined,
    wireInstructionsNote:
      typeof body.wireInstructionsNote === "string"
        ? body.wireInstructionsNote.trim()
        : undefined,
    stateTaxRates:
      body.stateTaxRates && typeof body.stateTaxRates === "object" && !Array.isArray(body.stateTaxRates)
        ? cleanStateTaxRates(body.stateTaxRates as Record<string, unknown>)
        : undefined,
    taxAppliesToAllStates:
      typeof body.taxAppliesToAllStates === "boolean" ? body.taxAppliesToAllStates : undefined,
    allowResaleExemption:
      typeof body.allowResaleExemption === "boolean" ? body.allowResaleExemption : undefined,
    maxCardOrderUsd:
      typeof body.maxCardOrderUsd === "number" && Number.isFinite(body.maxCardOrderUsd)
        ? Math.max(0, body.maxCardOrderUsd)
        : undefined,
    checkoutMode:
      body.checkoutMode === "PREVIEW_AND_WIRE" || body.checkoutMode === "WIRE_ONLY"
        ? body.checkoutMode
        : undefined,
  });

  return NextResponse.json({ ok: true, settings });
}
