export type WatchStatus = "AVAILABLE" | "RESERVED" | "SOLD";

export type OrderStatus =
  | "AWAITING_PAYMENT"
  | "PAID"
  | "UNDER_REVIEW"
  | "SHIPPED"
  | "REFUNDED"
  | "EXPIRED";

export type PaymentMethod = "CARD_PREVIEW" | "BANK_WIRE";

export interface WatchImage {
  url: string;
  caption: string;
}

export interface Watch {
  id: string;
  slug: string;
  brand: string;
  model: string;
  nickname?: string;
  reference: string;
  caseMaterial: string;
  bezel: string;
  bracelet: string;
  condition: string;
  cardDate: string;
  accessories: string;
  shortDescription: string;
  description: string;
  priceUsd: number;
  status: WatchStatus;
  featured: boolean;
  images: WatchImage[];
  createdAt: string;
  updatedAt: string;
}

export interface OrderStatusEvent {
  status: OrderStatus;
  at: string;
  note?: string;
}

export interface Order {
  id: string;
  /** Assigned at checkout (ORD-YYYY-NNNN). */
  orderNumber: string;
  /** Assigned only when the order becomes PAID (INV-YYYY-NNNN), so the sequence has no gaps. */
  invoiceNumber?: string;
  watchId: string;
  watchTitle: string;
  watchReference: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  shippingAddress: string;
  shippingCity: string;
  shippingState: string;
  shippingZip: string;
  shippingCountry: string;
  paymentMethod: PaymentMethod;
  subtotalUsd: number;
  shippingUsd: number;
  taxRatePercent: number;
  taxUsd: number;
  totalUsd: number;
  amountCollectedUsd: number;
  status: OrderStatus;
  /** ISO date after which an unpaid reservation is released automatically. */
  reservedUntil?: string;
  statusHistory?: OrderStatusEvent[];
  trackingNumber?: string;
  notes?: string;
  isDemoCheckout: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Inquiry {
  id: string;
  name: string;
  email: string;
  phone?: string;
  watchTitle?: string;
  watchReference?: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface StoreSettings {
  storeName: string;
  legalEntity: string;
  legalAddress: string;
  email: string;
  phone: string;
  whatsapp: string;
  instagramHandle: string;
  salesTaxRatePercent: number;
  salesTaxNote: string;
  insuredShippingUsd: number;
  checkoutMode: "PREVIEW_AND_WIRE" | "WIRE_ONLY";
  wireInstructionsNote: string;
}

export interface StoreData {
  watches: Watch[];
  orders: Order[];
  inquiries: Inquiry[];
  settings: StoreSettings;
  lastOrderSeq: number;
  lastInvoiceSeq: number;
}
