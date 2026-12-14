import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { calculateOrderTax } from "./tax";
import type {
  Consignment,
  EmailLogEntry,
  Inquiry,
  Order,
  OrderStatus,
  PaymentMethod,
  StoreData,
  StoreSettings,
  Watch,
} from "./types";

// NORTHCREST_DATA_DIR lets the test suite use a throwaway folder instead of data/store.json.
const DATA_DIR = process.env.NORTHCREST_DATA_DIR || path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "store.json");

const RESERVATION_HOURS: Record<PaymentMethod, number> = {
  BANK_WIRE: 48,
  CARD_PREVIEW: 24,
  CARD_STRIPE: 24,
};

// A Stripe card authorization lasts ~7 days; keep the piece reserved a bit less than that
// so the admin captures (or releases) it before the bank drops the hold.
const CARD_AUTHORIZATION_HOLD_HOURS = 6 * 24;
const DEFAULT_MAX_CARD_ORDER_USD = 25000;
const MAX_PROCESSED_STRIPE_EVENTS = 1000;

const OPEN_ORDER_STATUSES: OrderStatus[] = ["AWAITING_PAYMENT", "UNDER_REVIEW", "PAID"];
const UNPAID_STATUSES: OrderStatus[] = ["AWAITING_PAYMENT", "UNDER_REVIEW"];

/** Business-rule error with the HTTP status the API should return. */
export class StoreError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
    this.name = "StoreError";
  }
}

// The 22 pieces the client photographed and sent on 2026-12-14. He sent photos only: no prices,
// conditions or papers. So each is listed with price on request (priceUsd 0, which also keeps it out of
// checkout), and whatever could not be read in the photo is "To be confirmed".
const TBC = "To be confirmed";
const STOCK_WATCHES: [photo: string, brand: string, model: string, nickname: string, reference: string, caseMaterial: string, bezel: string, bracelet: string, dial: string, cardDate: string][] = [
  ["patek-aquanaut-5167a", "Patek Philippe", "Aquanaut", "", "5167A-001", "40.8 mm stainless steel", "Stainless steel", "Black composite strap", "Black embossed dial", TBC],
  ["rolex-datejust-41-mint-green", "Rolex", "Datejust 41", "", "126300", "41 mm Oystersteel", "Smooth Oystersteel", "Oyster", "Mint green dial", "2026"],
  ["ap-offshore-chronograph-grey-blue", "Audemars Piguet", "Royal Oak Offshore Chronograph", "", TBC, TBC, "Octagonal, brushed", "Rubber strap with a spare blue strap", "Grey dial with blue counters", TBC],
  ["rolex-datejust-wimbledon-two-tone", "Rolex", "Datejust", "Wimbledon", TBC, "Oystersteel and gold", "Fluted gold", "Jubilee", "Slate dial with green Roman numerals", "2025"],
  ["rolex-gmt-master-ii-126710grnr", "Rolex", "GMT-Master II", "Bruce Wayne", "126710GRNR", "40 mm Oystersteel", "Grey and black ceramic", "Oyster", "Black dial", "November 2026"],
  ["rolex-yacht-master-42-titanium", "Rolex", "Yacht-Master 42", "", "226627", "42 mm RLX titanium", "Matte black ceramic", "Oyster", "Black dial", "April 3, 2026"],
  ["ap-royal-oak-chronograph-black", "Audemars Piguet", "Royal Oak Chronograph", "", TBC, "Stainless steel", "Octagonal steel", "Integrated steel", "Black dial with black counters", TBC],
  ["rolex-datejust-chocolate-jubilee", "Rolex", "Datejust", "", TBC, "Oystersteel and Everose gold", "Fluted Everose gold", "Jubilee", "Chocolate dial", TBC],
  ["rolex-submariner-date-126610ln", "Rolex", "Submariner Date", "", "126610LN", "41 mm Oystersteel", "Black ceramic", "Oyster", "Black dial", "March 4, 2025"],
  ["rolex-datejust-chocolate-oyster", "Rolex", "Datejust", "", TBC, "Oystersteel and Everose gold", "Fluted Everose gold", "Oyster", "Chocolate dial", TBC],
  ["ap-offshore-chronograph-ceramic-bezel", "Audemars Piguet", "Royal Oak Offshore Chronograph", "", TBC, "Stainless steel", "Black ceramic", "Black rubber strap", "Black dial with silver counters", TBC],
  ["ap-code-11-59-chronograph", "Audemars Piguet", "Code 11.59 Chronograph", "", "26393CR.OO.A002KB.01", TBC, "Round, polished", "Green textile strap", "Smoked grey dial", "May 26, 2022"],
  ["rolex-daytona-126500ln-black", "Rolex", "Daytona", "", "126500LN", "40 mm Oystersteel", "Black ceramic tachymeter", "Oyster", "Black dial", "October 23, 2024"],
  ["ap-offshore-chronograph-rubber-bezel", "Audemars Piguet", "Royal Oak Offshore Chronograph", "", TBC, "Stainless steel", "Black rubber-clad", "Black rubber strap", "Black dial with silver counters and Arabic numerals", TBC],
  ["rolex-gmt-master-ii-batman", "Rolex", "GMT-Master II", "Batman", "126710BLNR", "40 mm Oystersteel", "Black and blue ceramic", "Oyster", "Black dial", "2022"],
  ["rolex-daytona-126500ln-white-2025", "Rolex", "Daytona", "", "126500LN", "40 mm Oystersteel", "Black ceramic tachymeter", "Oyster", "White dial", "October 2025"],
  ["rolex-yacht-master-37-268622", "Rolex", "Yacht-Master 37", "", "268622", "37 mm Oystersteel and platinum", "Platinum", "Oyster", "Slate dial", TBC],
  ["rolex-gmt-master-ii-pepsi", "Rolex", "GMT-Master II", "Pepsi", "126710BLRO", "40 mm Oystersteel", "Red and blue ceramic", "Jubilee", "Black dial", TBC],
  ["ap-offshore-diver-yellow", "Audemars Piguet", "Royal Oak Offshore Diver", "", TBC, "Stainless steel", "Octagonal steel", "Yellow rubber strap", "Blue dial with yellow accents", TBC],
  ["rolex-daytona-everose-oysterflex", "Rolex", "Daytona", "", TBC, "Everose gold", "Black ceramic tachymeter", "Oysterflex", "Sundust dial with baguette diamond markers", TBC],
  ["rolex-daytona-126500ln-white-2023", "Rolex", "Daytona", "", "126500LN", "40 mm Oystersteel", "Black ceramic tachymeter", "Oyster", "White dial", "December 21, 2023"],
  ["ap-royal-oak-green-dial", "Audemars Piguet", "Royal Oak Selfwinding", "", TBC, "Stainless steel", "Octagonal steel", "Integrated steel", "Green dial", TBC],
];

function stockWatch([photo, brand, model, nickname, reference, caseMaterial, bezel, bracelet, dial, cardDate]: (typeof STOCK_WATCHES)[number], now: string): Watch {
  return {
    id: `watch-stock-${photo}`,
    slug: photo,
    brand,
    model,
    nickname: nickname || undefined,
    reference,
    caseMaterial,
    bezel,
    bracelet,
    condition: "Details on request",
    cardDate,
    accessories: TBC,
    shortDescription: `${dial}. ${bracelet}.`,
    description: `${brand} ${model}${reference === TBC ? "" : ` reference ${reference}`}. ${dial}. Price, condition and included accessories on request.`,
    priceUsd: 0,
    status: "AVAILABLE",
    featured: false,
    images: [{ url: `/images/watches/stock/${photo}.webp`, caption: "Dial and bracelet" }],
    createdAt: now,
    updatedAt: now,
  };
}

function createSeedData(): StoreData {
  const now = new Date().toISOString();
  return {
    lastOrderSeq: 0,
    lastInvoiceSeq: 0,
    settings: {
      storeName: "Northcrest Watches",
      legalEntity: "Northcrest Trading LLC",
      legalAddress: "Florida, United States (official address pending setup)",
      email: "",
      phone: "",
      whatsapp: "",
      instagramHandle: "",
      salesTaxRatePercent: 0,
      stateTaxRates: {},
      taxAppliesToAllStates: false,
      allowResaleExemption: true,
      salesTaxNote: "Florida sales tax configuration pending CPA validation before live sales.",
      insuredShippingUsd: 0,
      checkoutMode: "PREVIEW_AND_WIRE",
      wireInstructionsNote:
        "Wire transfer details for Northcrest Trading LLC will be shared upon high-value order review.",
      maxCardOrderUsd: DEFAULT_MAX_CARD_ORDER_USD,
    },
    watches: [
      {
        id: "watch-rolex-batgirl-126710blnr",
        slug: "rolex-gmt-master-ii-batgirl-126710blnr",
        brand: "Rolex",
        model: "GMT-Master II",
        nickname: "Batgirl",
        reference: "126710BLNR",
        caseMaterial: "40 mm Oystersteel",
        bezel: "Black and blue ceramic",
        bracelet: "Jubilee",
        condition: "Unworn / Full Set",
        cardDate: "July 28, 2025",
        accessories: "Box, card and hang tag",
        shortDescription:
          "Black and blue ceramic bezel. Jubilee bracelet. A second time zone at a glance.",
        description:
          "The Rolex GMT-Master II reference 126710BLNR pairs a black and blue Cerachrom bezel and blue GMT hand with a five-link Jubilee bracelet. Presented as a complete set with box, dated warranty card, and hang tag.",
        priceUsd: 19000,
        status: "SOLD",
        featured: true,
        images: [
          {
            url: "/images/watches/batgirl/batgirl-1.webp",
            caption: "Dial and Jubilee bracelet",
          },
          {
            url: "/images/watches/batgirl/batgirl-2.webp",
            caption: "Watch and dated card",
          },
          {
            url: "/images/watches/batgirl/batgirl-3.webp",
            caption: "Presentation box and accessories",
          },
          {
            url: "/images/watches/batgirl/batgirl-4.webp",
            caption: "Packaging from above",
          },
        ],
        createdAt: now,
        updatedAt: now,
      },
      ...STOCK_WATCHES.map((w) => stockWatch(w, now)),
    ],
    orders: [],
    inquiries: [],
  };
}

// Serializes writes/reservations so two checkouts cannot reserve the same watch simultaneously.
let writeQueue: Promise<unknown> = Promise.resolve();

function withStoreLock<T>(fn: () => Promise<T>): Promise<T> {
  const next = writeQueue.then(fn, fn);
  writeQueue = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

/**
 * Upgrades data written by older versions in memory (persisted on the next write).
 * Before Etapa B the reservation number was stored as `invoiceNumber`.
 */
function normalizeStore(data: StoreData): StoreData {
  if (typeof data.lastOrderSeq !== "number") {
    data.lastOrderSeq = data.lastInvoiceSeq || 0;
    data.lastInvoiceSeq = 0; // new INV- sequence; legacy NC- numbers stay on their orders
  }
  data.orders = data.orders.map((order) => {
    if (order.orderNumber) return order;
    const legacy = order.invoiceNumber || order.id;
    const wasPaid = order.status === "PAID" || order.status === "SHIPPED" || order.status === "REFUNDED";
    return { ...order, orderNumber: legacy, invoiceNumber: wasPaid ? legacy : undefined };
  });
  // Settings added in Etapa C.
  if (!data.settings.stateTaxRates || typeof data.settings.stateTaxRates !== "object") {
    data.settings.stateTaxRates = {};
  }
  if (typeof data.settings.maxCardOrderUsd !== "number") {
    data.settings.maxCardOrderUsd = DEFAULT_MAX_CARD_ORDER_USD;
  }
  return data;
}

async function ensureStoreFile(): Promise<StoreData> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  let raw: string;
  try {
    raw = await fs.readFile(STORE_PATH, "utf-8");
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") {
      const seed = createSeedData();
      await atomicWrite(seed);
      return seed;
    }
    console.error(`[store] CRITICAL: cannot read ${STORE_PATH}; refusing to reseed.`, err);
    throw err;
  }
  try {
    return normalizeStore(JSON.parse(raw) as StoreData);
  } catch (err) {
    console.error(`[store] CRITICAL: ${STORE_PATH} is not valid JSON; refusing to overwrite it.`, err);
    throw new Error("Store data file is corrupted. Restore it from backup before continuing.");
  }
}

async function atomicWrite(data: StoreData): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmpPath = `${STORE_PATH}.${crypto.randomBytes(6).toString("hex")}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(data, null, 2), "utf-8");
  await fs.rename(tmpPath, STORE_PATH);
}

function nextNumber(prefix: string, seq: number): string {
  return `${prefix}-${new Date().getFullYear()}-${String(seq).padStart(4, "0")}`;
}

function pushStatus(order: Order, status: OrderStatus, at: string, note?: string): void {
  order.statusHistory = [...(order.statusHistory ?? []), { status, at, ...(note ? { note } : {}) }];
}

/** Expires unpaid reservations past `reservedUntil` and frees their watches. Returns true if anything changed. */
function expireReservations(store: StoreData): boolean {
  const nowMs = Date.now();
  const now = new Date(nowMs).toISOString();
  let changed = false;
  for (const order of store.orders) {
    if (!UNPAID_STATUSES.includes(order.status) || !order.reservedUntil) continue;
    if (new Date(order.reservedUntil).getTime() >= nowMs) continue;

    order.status = "EXPIRED";
    order.updatedAt = now;
    pushStatus(order, "EXPIRED", now, "Reservation expired without payment.");
    const watch = store.watches.find((w) => w.id === order.watchId);
    if (watch && watch.status === "RESERVED") {
      watch.status = "AVAILABLE";
      watch.updatedAt = now;
    }
    changed = true;
  }
  return changed;
}

/** Releases expired reservations (also run automatically by every read and by checkout). */
export async function releaseExpiredReservations(): Promise<void> {
  await readStore();
}

export async function readStore(): Promise<StoreData> {
  return withStoreLock(async () => {
    const store = await ensureStoreFile();
    if (expireReservations(store)) await atomicWrite(store);
    return store;
  });
}

export async function hasOpenOrderForWatch(watchId: string): Promise<boolean> {
  const store = await readStore();
  return store.orders.some((o) => o.watchId === watchId && OPEN_ORDER_STATUSES.includes(o.status));
}

export async function getWatches(): Promise<Watch[]> {
  const store = await readStore();
  return store.watches;
}

export async function getWatchBySlug(slug: string): Promise<Watch | null> {
  const store = await readStore();
  return store.watches.find((w) => w.slug === slug) ?? null;
}

export async function getWatchById(id: string): Promise<Watch | null> {
  const store = await readStore();
  return store.watches.find((w) => w.id === id) ?? null;
}

export async function getSettings(): Promise<StoreSettings> {
  const store = await readStore();
  return store.settings;
}

export async function saveSettings(patch: Partial<StoreSettings>): Promise<StoreSettings> {
  return withStoreLock(async () => {
    const store = await ensureStoreFile();
    // Omitted/invalid fields arrive as undefined and must never erase the saved value.
    const defined = Object.fromEntries(
      Object.entries(patch).filter(([, value]) => value !== undefined)
    ) as Partial<StoreSettings>;
    store.settings = { ...store.settings, ...defined };
    await atomicWrite(store);
    return store.settings;
  });
}

export async function upsertWatch(
  input: Omit<Watch, "id" | "createdAt" | "updatedAt"> & { id?: string }
): Promise<Watch> {
  return withStoreLock(async () => {
    const store = await ensureStoreFile();
    const now = new Date().toISOString();

    if (input.featured) {
      store.watches = store.watches.map((w) => ({ ...w, featured: false }));
    }

    if (input.id) {
      const idx = store.watches.findIndex((w) => w.id === input.id);
      if (idx === -1) throw new Error("Watch not found.");
      const updated: Watch = {
        ...store.watches[idx],
        ...input,
        id: store.watches[idx].id,
        updatedAt: now,
      };
      store.watches[idx] = updated;
      await atomicWrite(store);
      return updated;
    }

    const baseSlug = input.slug.trim();
    const slugExists = store.watches.some((w) => w.slug === baseSlug);
    const slug = slugExists ? `${baseSlug}-${crypto.randomBytes(2).toString("hex")}` : baseSlug;

    const created: Watch = {
      ...input,
      id: `watch-${crypto.randomBytes(6).toString("hex")}`,
      slug,
      createdAt: now,
      updatedAt: now,
    };
    store.watches.unshift(created);
    await atomicWrite(store);
    return created;
  });
}

export async function deleteWatch(id: string): Promise<void> {
  return withStoreLock(async () => {
    const store = await ensureStoreFile();
    store.watches = store.watches.filter((w) => w.id !== id);
    if (store.consignments) delete store.consignments[id];
    await atomicWrite(store);
  });
}

/** Sets the consignment record of a watch, or clears it (owned stock) when null. */
export async function setConsignment(watchId: string, consignment: Consignment | null): Promise<void> {
  return withStoreLock(async () => {
    const store = await ensureStoreFile();
    const all = { ...(store.consignments ?? {}) };
    if (consignment) all[watchId] = consignment;
    else delete all[watchId];
    store.consignments = all;
    await atomicWrite(store);
  });
}

export interface CreateOrderInput {
  watchId: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  shippingAddress: string;
  shippingCity: string;
  shippingState: string;
  shippingZip: string;
  shippingCountry: string;
  paymentMethod: PaymentMethod;
  resaleCertificate?: string;
  notes?: string;
}

export async function createOrderAndReserveWatch(input: CreateOrderInput): Promise<Order> {
  return withStoreLock(async () => {
    const store = await ensureStoreFile();
    expireReservations(store);
    const watch = store.watches.find((w) => w.id === input.watchId);
    if (!watch) {
      throw new StoreError("Selected watch was not found.", 400);
    }
    if (watch.status !== "AVAILABLE") {
      throw new StoreError(
        watch.status === "RESERVED"
          ? "This timepiece is currently reserved for another client."
          : "This timepiece has already been sold.",
        409
      );
    }

    if (watch.priceUsd <= 0) {
      throw new StoreError("This timepiece is priced on request. Please contact us.", 409);
    }

    const isCard = input.paymentMethod !== "BANK_WIRE";
    const maxCard = store.settings.maxCardOrderUsd ?? DEFAULT_MAX_CARD_ORDER_USD;
    if (isCard && watch.priceUsd > maxCard) {
      throw new StoreError(
        "Card payments are not available for this price. Please choose Bank Wire Transfer.",
        400
      );
    }

    const nowMs = Date.now();
    const now = new Date(nowMs).toISOString();
    store.lastOrderSeq += 1;
    const orderNumber = nextNumber("ORD", store.lastOrderSeq);
    const reservedUntil = new Date(
      nowMs + RESERVATION_HOURS[input.paymentMethod] * 60 * 60 * 1000
    ).toISOString();

    const subtotalUsd = watch.priceUsd;
    const shippingUsd = store.settings.insuredShippingUsd || 0;
    const resaleCertificate = input.resaleCertificate?.trim() || undefined;
    const tax = calculateOrderTax({
      subtotalUsd,
      shippingState: input.shippingState,
      resaleCertificate,
      settings: store.settings,
    });
    const taxRatePercent = tax.taxRatePercent;
    const taxUsd = tax.taxUsd;
    const totalUsd = Math.round((subtotalUsd + shippingUsd + taxUsd) * 100) / 100;

    const isDemoCheckout = input.paymentMethod === "CARD_PREVIEW";
    // Real card orders wait for the Stripe authorization webhook before going to review.
    const initialStatus: OrderStatus = isDemoCheckout ? "UNDER_REVIEW" : "AWAITING_PAYMENT";

    const watchTitle = watch.nickname
      ? `${watch.brand} ${watch.model} "${watch.nickname}"`
      : `${watch.brand} ${watch.model}`;

    const order: Order = {
      id: `ord-${crypto.randomBytes(6).toString("hex")}`,
      orderNumber,
      watchId: watch.id,
      watchTitle,
      watchReference: watch.reference,
      buyerName: input.buyerName.trim(),
      buyerEmail: input.buyerEmail.trim().toLowerCase(),
      buyerPhone: input.buyerPhone.trim(),
      shippingAddress: input.shippingAddress.trim(),
      shippingCity: input.shippingCity.trim(),
      shippingState: input.shippingState.trim(),
      shippingZip: input.shippingZip.trim(),
      shippingCountry: input.shippingCountry.trim() || "United States",
      paymentMethod: input.paymentMethod,
      subtotalUsd,
      shippingUsd,
      taxRatePercent,
      taxUsd,
      taxRule: tax.rule,
      resaleCertificate,
      totalUsd,
      amountCollectedUsd: 0,
      status: initialStatus,
      reservedUntil,
      statusHistory: [{ status: initialStatus, at: now, note: "Order placed at checkout." }],
      notes: input.notes?.trim() || undefined,
      isDemoCheckout,
      createdAt: now,
      updatedAt: now,
    };

    // Reserve watch immediately to prevent double-selling.
    watch.status = "RESERVED";
    watch.updatedAt = now;

    store.orders.unshift(order);
    await atomicWrite(store);
    return order;
  });
}

export async function getOrderById(id: string): Promise<Order | null> {
  const store = await readStore();
  return store.orders.find((o) => o.id === id) ?? null;
}

export interface OrderPatch {
  status?: OrderStatus;
  trackingNumber?: string;
  notes?: string;
  releaseWatchIfRefunded?: boolean;
  stripePaymentIntentId?: string;
  stripeStatus?: string;
  /** Card authorized by Stripe: keep the reservation for the authorization window. */
  extendForCardAuthorization?: boolean;
}

export async function getOrderByPaymentIntentId(paymentIntentId: string): Promise<Order | null> {
  const store = await readStore();
  return store.orders.find((o) => o.stripePaymentIntentId === paymentIntentId) ?? null;
}

export async function updateOrder(id: string, patch: OrderPatch): Promise<Order> {
  return (await updateOrderWithChange(id, patch)).order;
}

/** Same as updateOrder, but also returns the status before the update (to fire emails once). */
export async function updateOrderWithChange(
  id: string,
  patch: OrderPatch
): Promise<{ order: Order; previousStatus: OrderStatus; previousTrackingNumber?: string }> {
  return withStoreLock(async () => {
    const store = await ensureStoreFile();
    expireReservations(store);
    const idx = store.orders.findIndex((o) => o.id === id);
    if (idx === -1) throw new StoreError("Order not found.", 404);

    const now = new Date().toISOString();
    const order = store.orders[idx];
    const nextStatus = patch.status ?? order.status;
    const statusChanged = nextStatus !== order.status;

    if (statusChanged) {
      if (order.status === "REFUNDED" || order.status === "EXPIRED") {
        throw new StoreError(
          `This order is ${order.status === "REFUNDED" ? "refunded" : "expired"} and cannot be reopened. Create a new order instead.`,
          400
        );
      }
      if (nextStatus === "SHIPPED" && order.status !== "PAID") {
        throw new StoreError("Order must be marked as Paid before Shipped.", 400);
      }
      if (nextStatus === "EXPIRED" && !UNPAID_STATUSES.includes(order.status)) {
        throw new StoreError("Only unpaid reservations can be marked as Expired.", 400);
      }
    }

    // Moving a paid order back to unpaid (admin correction) starts a fresh reservation window,
    // otherwise an old deadline would expire it on the next read.
    let reservedUntil =
      statusChanged && UNPAID_STATUSES.includes(nextStatus) && !UNPAID_STATUSES.includes(order.status)
        ? new Date(Date.now() + RESERVATION_HOURS[order.paymentMethod] * 60 * 60 * 1000).toISOString()
        : order.reservedUntil;
    if (patch.extendForCardAuthorization && UNPAID_STATUSES.includes(nextStatus)) {
      reservedUntil = new Date(
        Date.now() + CARD_AUTHORIZATION_HOLD_HOURS * 60 * 60 * 1000
      ).toISOString();
    }

    let invoiceNumber = order.invoiceNumber;
    if (nextStatus === "PAID" && !invoiceNumber) {
      store.lastInvoiceSeq += 1;
      invoiceNumber = nextNumber("INV", store.lastInvoiceSeq);
    }

    const amountCollectedUsd =
      nextStatus === "PAID" || nextStatus === "SHIPPED"
        ? order.totalUsd
        : nextStatus === "REFUNDED"
        ? 0
        : order.amountCollectedUsd;

    let refundedUsd = order.refundedUsd;
    let creditNoteNumber = order.creditNoteNumber;
    if (statusChanged && nextStatus === "REFUNDED") {
      refundedUsd = order.amountCollectedUsd;
      if (invoiceNumber && !creditNoteNumber) {
        store.lastCreditNoteSeq = (store.lastCreditNoteSeq ?? 0) + 1;
        creditNoteNumber = nextNumber("CN", store.lastCreditNoteSeq);
      }
    }

    const updated: Order = {
      ...order,
      invoiceNumber,
      reservedUntil,
      refundedUsd,
      creditNoteNumber,
      stripePaymentIntentId: patch.stripePaymentIntentId ?? order.stripePaymentIntentId,
      stripeStatus: patch.stripeStatus ?? order.stripeStatus,
      status: nextStatus,
      trackingNumber:
        patch.trackingNumber !== undefined ? patch.trackingNumber.trim() : order.trackingNumber,
      notes: patch.notes !== undefined ? patch.notes.trim() : order.notes,
      amountCollectedUsd,
      updatedAt: now,
    };
    if (statusChanged) pushStatus(updated, nextStatus, now);
    store.orders[idx] = updated;

    // Sync watch availability with order lifecycle (only on a real status change, so saving
    // tracking/notes on an old refunded/expired order never frees a watch reserved by someone else).
    const watch = store.watches.find((w) => w.id === order.watchId);
    if (watch && statusChanged) {
      if (nextStatus === "PAID" || nextStatus === "SHIPPED") {
        watch.status = "SOLD";
        watch.updatedAt = now;
      } else if (nextStatus === "REFUNDED" && patch.releaseWatchIfRefunded !== false) {
        watch.status = "AVAILABLE";
        watch.updatedAt = now;
      } else if (nextStatus === "EXPIRED" && watch.status === "RESERVED") {
        watch.status = "AVAILABLE";
        watch.updatedAt = now;
      } else if (nextStatus === "AWAITING_PAYMENT" || nextStatus === "UNDER_REVIEW") {
        watch.status = "RESERVED";
        watch.updatedAt = now;
      }
    }

    await atomicWrite(store);
    return {
      order: updated,
      previousStatus: order.status,
      previousTrackingNumber: order.trackingNumber,
    };
  });
}

export async function appendEmailLog(orderId: string, entries: EmailLogEntry[]): Promise<void> {
  if (entries.length === 0) return;
  return withStoreLock(async () => {
    const store = await ensureStoreFile();
    const order = store.orders.find((o) => o.id === orderId);
    if (!order) return;
    order.emailLog = [...(order.emailLog ?? []), ...entries];
    await atomicWrite(store);
  });
}

/**
 * Atomically marks a Stripe event as being processed. Returns false if it was already seen,
 * so retries and duplicate deliveries are acknowledged without running twice.
 */
export async function claimStripeEvent(eventId: string): Promise<boolean> {
  return withStoreLock(async () => {
    const store = await ensureStoreFile();
    const seen = store.processedStripeEvents ?? [];
    if (seen.includes(eventId)) return false;
    store.processedStripeEvents = [...seen, eventId].slice(-MAX_PROCESSED_STRIPE_EVENTS);
    await atomicWrite(store);
    return true;
  });
}

/** Undoes claimStripeEvent when processing failed, so Stripe's retry is processed. */
export async function releaseStripeEvent(eventId: string): Promise<void> {
  return withStoreLock(async () => {
    const store = await ensureStoreFile();
    store.processedStripeEvents = (store.processedStripeEvents ?? []).filter((id) => id !== eventId);
    await atomicWrite(store);
  });
}

export async function createInquiry(
  input: Omit<Inquiry, "id" | "read" | "createdAt">
): Promise<Inquiry> {
  return withStoreLock(async () => {
    const store = await ensureStoreFile();
    const inquiry: Inquiry = {
      ...input,
      id: `inq-${crypto.randomBytes(6).toString("hex")}`,
      read: false,
      createdAt: new Date().toISOString(),
    };
    store.inquiries.unshift(inquiry);
    await atomicWrite(store);
    return inquiry;
  });
}

export async function markInquiryRead(id: string, read = true): Promise<void> {
  return withStoreLock(async () => {
    const store = await ensureStoreFile();
    const inq = store.inquiries.find((i) => i.id === id);
    if (inq) {
      inq.read = read;
      await atomicWrite(store);
    }
  });
}
