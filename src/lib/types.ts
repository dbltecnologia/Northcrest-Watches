export type WatchStatus = "AVAILABLE" | "RESERVED" | "SOLD";

export type OrderStatus =
  | "AWAITING_PAYMENT"
  | "PAID"
  | "UNDER_REVIEW"
  | "SHIPPED"
  | "REFUNDED"
  | "EXPIRED";

/** CARD_PREVIEW = demo without Stripe keys; CARD_STRIPE = real card with manual capture. */
export type PaymentMethod = "CARD_PREVIEW" | "CARD_STRIPE" | "BANK_WIRE";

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

export interface EmailLogEntry {
  type: string;
  to: string;
  at: string;
  status: "sent" | "skipped" | "failed";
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
  /** Tax rule applied at checkout (e.g. "FL sales tax 6%" or the resale exemption). */
  taxRule?: string;
  /** Dealer resale certificate number (tax-exempt, pending verification). */
  resaleCertificate?: string;
  totalUsd: number;
  amountCollectedUsd: number;
  /** Amount returned to the buyer when the order was refunded. */
  refundedUsd?: number;
  /** Assigned when a paid order is refunded (CN-YYYY-NNNN). */
  creditNoteNumber?: string;
  stripePaymentIntentId?: string;
  stripeStatus?: string;
  emailLog?: EmailLogEntry[];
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

export type InquiryType = "GENERAL" | "BUY" | "SELL" | "CONSIGNMENT" | "SOURCE";

export const INQUIRY_TYPES: InquiryType[] = ["GENERAL", "BUY", "SELL", "CONSIGNMENT", "SOURCE"];

/**
 * Private record of a watch held on consignment. Stored apart from Watch (StoreData.consignments)
 * because Watch objects are sent to the public pages and the owner's data must never be.
 */
export interface Consignment {
  ownerName: string;
  ownerContact: string;
  /** Amount due to the owner when the watch sells. */
  ownerPayoutUsd: number;
  commissionPercent: number;
  receivedDate: string;
  agreementRef: string;
}

export interface Inquiry {
  id: string;
  type?: InquiryType;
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
  /** Default rate, only used when `taxAppliesToAllStates` is true. */
  salesTaxRatePercent: number;
  /** Per-state rates by USPS code, e.g. { FL: 6 }. Empty until the CPA confirms. */
  stateTaxRates: Record<string, number>;
  taxAppliesToAllStates?: boolean;
  allowResaleExemption?: boolean;
  salesTaxNote: string;
  insuredShippingUsd: number;
  checkoutMode: "PREVIEW_AND_WIRE" | "WIRE_ONLY";
  wireInstructionsNote: string;
  /** Card checkout is refused above this watch price (bank wire only). */
  maxCardOrderUsd: number;
}

export interface StoreData {
  watches: Watch[];
  orders: Order[];
  inquiries: Inquiry[];
  /** Consignment records keyed by watch id; admin only. */
  consignments?: Record<string, Consignment>;
  settings: StoreSettings;
  lastOrderSeq: number;
  lastInvoiceSeq: number;
  lastCreditNoteSeq?: number;
  /** Stripe event ids already handled by the webhook (idempotency). */
  processedStripeEvents?: string[];
}
