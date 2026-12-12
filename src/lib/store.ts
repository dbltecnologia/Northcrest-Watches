import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import type {
  Inquiry,
  Order,
  OrderStatus,
  PaymentMethod,
  StoreData,
  StoreSettings,
  Watch,
} from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "store.json");

const RESERVATION_HOURS: Record<PaymentMethod, number> = {
  BANK_WIRE: 48,
  CARD_PREVIEW: 24,
};

const OPEN_ORDER_STATUSES: OrderStatus[] = ["AWAITING_PAYMENT", "UNDER_REVIEW", "PAID"];
const UNPAID_STATUSES: OrderStatus[] = ["AWAITING_PAYMENT", "UNDER_REVIEW"];

/** Business-rule error with the HTTP status the API should return. */
export class StoreError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
    this.name = "StoreError";
  }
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
      salesTaxNote: "Florida sales tax configuration pending CPA validation before live sales.",
      insuredShippingUsd: 0,
      checkoutMode: "PREVIEW_AND_WIRE",
      wireInstructionsNote:
        "Wire transfer details for Northcrest Trading LLC will be shared upon high-value order review.",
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
        status: "AVAILABLE",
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
    store.settings = { ...store.settings, ...patch };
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

    const nowMs = Date.now();
    const now = new Date(nowMs).toISOString();
    store.lastOrderSeq += 1;
    const orderNumber = nextNumber("ORD", store.lastOrderSeq);
    const reservedUntil = new Date(
      nowMs + RESERVATION_HOURS[input.paymentMethod] * 60 * 60 * 1000
    ).toISOString();

    const subtotalUsd = watch.priceUsd;
    const shippingUsd = store.settings.insuredShippingUsd || 0;
    const taxRatePercent = store.settings.salesTaxRatePercent || 0;
    const taxUsd = Math.round(subtotalUsd * (taxRatePercent / 100) * 100) / 100;
    const totalUsd = Math.round((subtotalUsd + shippingUsd + taxUsd) * 100) / 100;

    const isDemoCheckout = input.paymentMethod === "CARD_PREVIEW";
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

export async function updateOrder(
  id: string,
  patch: {
    status?: OrderStatus;
    trackingNumber?: string;
    notes?: string;
    releaseWatchIfRefunded?: boolean;
  }
): Promise<Order> {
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
    const reservedUntil =
      statusChanged && UNPAID_STATUSES.includes(nextStatus) && !UNPAID_STATUSES.includes(order.status)
        ? new Date(Date.now() + RESERVATION_HOURS[order.paymentMethod] * 60 * 60 * 1000).toISOString()
        : order.reservedUntil;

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

    const updated: Order = {
      ...order,
      invoiceNumber,
      reservedUntil,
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
    return updated;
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
