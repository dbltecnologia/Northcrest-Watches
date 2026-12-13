import { test, beforeEach, after } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

// Isolated data folder: the real data/store.json is never touched.
const dataDir = await fs.mkdtemp(path.join(os.tmpdir(), "northcrest-test-"));
process.env.NORTHCREST_DATA_DIR = dataDir;
const storePath = path.join(dataDir, "store.json");

const store = await import("../src/lib/store.ts");
const { calculateOrderTax, normalizeStateCode } = await import("../src/lib/tax.ts");
const { verifyStripeWebhookSignature } = await import("../src/lib/stripe.ts");

const WATCH_ID = "watch-rolex-batgirl-126710blnr";

function orderInput(overrides = {}) {
  return {
    watchId: WATCH_ID,
    buyerName: "Test Buyer",
    buyerEmail: "buyer@example.com",
    buyerPhone: "+1 305 555 0100",
    shippingAddress: "1 Test St",
    shippingCity: "Miami",
    shippingState: "FL",
    shippingZip: "33131",
    shippingCountry: "United States",
    paymentMethod: "BANK_WIRE",
    ...overrides,
  };
}

async function readRaw() {
  return JSON.parse(await fs.readFile(storePath, "utf-8"));
}

beforeEach(async () => {
  // Removing the file makes the store reseed with the demo watch (AVAILABLE).
  await fs.rm(storePath, { force: true });
});

after(async () => {
  await fs.rm(dataDir, { recursive: true, force: true });
});

test("concurrent checkouts for the same watch: exactly one succeeds", async () => {
  const results = await Promise.allSettled([
    store.createOrderAndReserveWatch(orderInput({ buyerEmail: "a@example.com" })),
    store.createOrderAndReserveWatch(orderInput({ buyerEmail: "b@example.com" })),
  ]);
  const ok = results.filter((r) => r.status === "fulfilled");
  const failed = results.filter((r) => r.status === "rejected");
  assert.equal(ok.length, 1);
  assert.equal(failed.length, 1);
  assert.ok(failed[0].reason instanceof store.StoreError);
  assert.equal(failed[0].reason.status, 409);
  assert.equal((await store.getWatchById(WATCH_ID)).status, "RESERVED");
});

test("reservation past reservedUntil expires and frees the watch", async () => {
  const order = await store.createOrderAndReserveWatch(orderInput());
  const raw = await readRaw();
  raw.orders.find((o) => o.id === order.id).reservedUntil = new Date(Date.now() - 60_000).toISOString();
  await fs.writeFile(storePath, JSON.stringify(raw));

  const data = await store.readStore();
  assert.equal(data.orders.find((o) => o.id === order.id).status, "EXPIRED");
  assert.equal(data.watches.find((w) => w.id === WATCH_ID).status, "AVAILABLE");
});

test("order state machine: Shipped needs Paid, Paid invoices and sells, Refunded frees", async () => {
  const order = await store.createOrderAndReserveWatch(orderInput());
  assert.equal(order.invoiceNumber, undefined);

  await assert.rejects(store.updateOrder(order.id, { status: "SHIPPED" }), /Paid before Shipped/);

  const paid = await store.updateOrder(order.id, { status: "PAID" });
  assert.match(paid.invoiceNumber, /^INV-\d{4}-\d{4}$/);
  assert.equal(paid.amountCollectedUsd, paid.totalUsd);
  assert.equal((await store.getWatchById(WATCH_ID)).status, "SOLD");

  const refunded = await store.updateOrder(order.id, { status: "REFUNDED" });
  assert.equal(refunded.amountCollectedUsd, 0);
  assert.equal(refunded.refundedUsd, paid.totalUsd);
  assert.match(refunded.creditNoteNumber, /^CN-\d{4}-\d{4}$/);
  assert.equal((await store.getWatchById(WATCH_ID)).status, "AVAILABLE");
});

test("checkout applies the configured state tax and the card ticket limit", async () => {
  await store.saveSettings({ stateTaxRates: { FL: 6 }, maxCardOrderUsd: 10000 });

  await assert.rejects(
    store.createOrderAndReserveWatch(orderInput({ paymentMethod: "CARD_PREVIEW" })),
    (err) => err instanceof store.StoreError && err.status === 400
  );

  const order = await store.createOrderAndReserveWatch(orderInput({ shippingState: "Florida" }));
  assert.equal(order.taxRatePercent, 6);
  assert.equal(order.taxUsd, 1140);
  assert.equal(order.totalUsd, order.subtotalUsd + order.shippingUsd + 1140);
});

test("saveSettings ignores undefined fields instead of erasing them", async () => {
  await store.saveSettings({ phone: "+1 305 555 0199" });
  const saved = await store.saveSettings({ phone: undefined, email: "x@example.com" });
  assert.equal(saved.phone, "+1 305 555 0199");
  assert.equal(saved.email, "x@example.com");
});

test("sales tax: Florida rate, state without rule, resale certificate", () => {
  const settings = {
    salesTaxRatePercent: 7,
    stateTaxRates: { FL: 6 },
    taxAppliesToAllStates: false,
    allowResaleExemption: true,
  };

  const fl = calculateOrderTax({ subtotalUsd: 19000, shippingState: "fl", settings });
  assert.equal(fl.taxRatePercent, 6);
  assert.equal(fl.taxUsd, 1140);

  const ny = calculateOrderTax({ subtotalUsd: 19000, shippingState: "NY", settings });
  assert.equal(ny.taxUsd, 0);
  assert.equal(ny.taxRatePercent, 0);

  const resale = calculateOrderTax({
    subtotalUsd: 19000,
    shippingState: "FL",
    resaleCertificate: "85-8012345678-9",
    settings,
  });
  assert.equal(resale.taxUsd, 0);
  assert.equal(resale.rule, "Tax-exempt (Resale Certificate pending verification)");

  const allStates = calculateOrderTax({
    subtotalUsd: 1000,
    shippingState: "TX",
    settings: { ...settings, taxAppliesToAllStates: true },
  });
  assert.equal(allStates.taxUsd, 70);

  assert.equal(normalizeStateCode(" new york "), "NY");
});

test("Stripe webhook signature: valid passes, tampered or stale fails", () => {
  const secret = "whsec_test_secret";
  const payload = JSON.stringify({ id: "evt_1", type: "payment_intent.succeeded" });
  const now = Math.floor(Date.now() / 1000);
  const sign = (t, body) =>
    crypto.createHmac("sha256", secret).update(`${t}.${body}`).digest("hex");

  const header = `t=${now},v1=${sign(now, payload)}`;
  assert.equal(verifyStripeWebhookSignature(payload, header, secret), true);

  // Tampered body, tampered signature, wrong secret.
  assert.equal(verifyStripeWebhookSignature(payload.replace("evt_1", "evt_2"), header, secret), false);
  assert.equal(
    verifyStripeWebhookSignature(payload, `t=${now},v1=${"0".repeat(64)}`, secret),
    false
  );
  assert.equal(verifyStripeWebhookSignature(payload, header, "whsec_other"), false);

  // Timestamp older than 5 minutes.
  const old = now - 301;
  assert.equal(
    verifyStripeWebhookSignature(payload, `t=${old},v1=${sign(old, payload)}`, secret),
    false
  );

  assert.equal(verifyStripeWebhookSignature(payload, null, secret), false);
});
