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

function createSeedData(): StoreData {
  const now = new Date().toISOString();
  return {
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

async function ensureStoreFile(): Promise<StoreData> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(STORE_PATH, "utf-8");
    return JSON.parse(raw) as StoreData;
  } catch {
    const seed = createSeedData();
    await atomicWrite(seed);
    return seed;
  }
}

async function atomicWrite(data: StoreData): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmpPath = `${STORE_PATH}.${crypto.randomBytes(6).toString("hex")}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(data, null, 2), "utf-8");
  await fs.rename(tmpPath, STORE_PATH);
}

export async function readStore(): Promise<StoreData> {
  return ensureStoreFile();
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
    const watch = store.watches.find((w) => w.id === input.watchId);
    if (!watch) {
      throw new Error("Selected watch was not found.");
    }
    if (watch.status !== "AVAILABLE") {
      throw new Error(
        watch.status === "RESERVED"
          ? "This timepiece is currently reserved for another client."
          : "This timepiece has already been sold."
      );
    }

    const now = new Date().toISOString();
    const year = new Date().getFullYear();
    store.lastInvoiceSeq += 1;
    const invoiceNumber = `NC-${year}-${String(store.lastInvoiceSeq).padStart(4, "0")}`;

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
      invoiceNumber,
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
    const idx = store.orders.findIndex((o) => o.id === id);
    if (idx === -1) throw new Error("Order not found.");

    const now = new Date().toISOString();
    const order = store.orders[idx];
    const nextStatus = patch.status ?? order.status;

    const amountCollectedUsd =
      nextStatus === "PAID" || nextStatus === "SHIPPED"
        ? order.totalUsd
        : nextStatus === "REFUNDED"
        ? 0
        : order.amountCollectedUsd;

    const updated: Order = {
      ...order,
      status: nextStatus,
      trackingNumber:
        patch.trackingNumber !== undefined ? patch.trackingNumber.trim() : order.trackingNumber,
      notes: patch.notes !== undefined ? patch.notes.trim() : order.notes,
      amountCollectedUsd,
      updatedAt: now,
    };
    store.orders[idx] = updated;

    // Sync watch availability with order lifecycle.
    const watch = store.watches.find((w) => w.id === order.watchId);
    if (watch) {
      if (nextStatus === "PAID" || nextStatus === "SHIPPED") {
        watch.status = "SOLD";
        watch.updatedAt = now;
      } else if (nextStatus === "REFUNDED" && patch.releaseWatchIfRefunded !== false) {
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
