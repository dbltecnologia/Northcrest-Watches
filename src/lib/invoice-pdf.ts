import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import type { Order, StoreSettings } from "./types";
import { normalizeStateCode } from "./tax";

function formatUsdExact(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

function statusLabel(status: Order["status"]): string {
  switch (status) {
    case "AWAITING_PAYMENT":
      return "Awaiting Payment";
    case "PAID":
      return "Paid";
    case "UNDER_REVIEW":
      return "Under High-Value Review";
    case "SHIPPED":
      return "Shipped";
    case "REFUNDED":
      return "Refunded";
    case "EXPIRED":
      return "Reservation Expired";
  }
}

export type InvoiceKind = "PRO_FORMA" | "SALES" | "REFUNDED";

export function getInvoiceKind(order: Order): InvoiceKind {
  if (order.status === "REFUNDED") return "REFUNDED";
  if (
    order.status === "AWAITING_PAYMENT" ||
    order.status === "UNDER_REVIEW" ||
    order.amountCollectedUsd <= 0
  ) {
    return "PRO_FORMA";
  }
  return "SALES";
}

export function invoiceFileName(order: Order): string {
  const kind = getInvoiceKind(order);
  const prefix =
    kind === "PRO_FORMA" ? "ProForma" : kind === "REFUNDED" ? "CreditNote" : "Invoice";
  return `Northcrest-${prefix}-${documentNumber(order)}.pdf`;
}

/**
 * Pro forma uses the order number; the invoice number only exists once the order is paid;
 * a credit note has its own number when the refunded order had been invoiced.
 */
function documentNumber(order: Order): string {
  const kind = getInvoiceKind(order);
  if (kind === "PRO_FORMA") return order.orderNumber;
  if (kind === "REFUNDED") return order.creditNoteNumber || order.invoiceNumber || order.orderNumber;
  return order.invoiceNumber || order.orderNumber;
}

const INVOICE_HEADINGS: Record<
  InvoiceKind,
  { title: string; subtitle: string; numberLabel: string }
> = {
  PRO_FORMA: {
    title: "PRO FORMA INVOICE",
    subtitle: "Order Confirmation — No Payment Collected Yet",
    numberLabel: "Order #",
  },
  SALES: {
    title: "SALES INVOICE",
    subtitle: "Paid in Full",
    numberLabel: "Invoice #",
  },
  REFUNDED: {
    title: "CREDIT NOTE",
    subtitle: "Refund / Cancellation",
    numberLabel: "Credit Note #",
  },
};

function paymentMethodLabel(method: Order["paymentMethod"]): string {
  if (method === "BANK_WIRE") return "Bank Wire Transfer (ACH / Wire)";
  return method === "CARD_STRIPE" ? "Credit Card (Stripe)" : "Credit Card (Preview / High-Value Review)";
}

export async function generateInvoicePdf(
  order: Order,
  settings: StoreSettings
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([612, 792]); // US Letter
  const { width, height } = page.getSize();

  const fontSerif = await pdfDoc.embedFont(StandardFonts.TimesRoman);
  const fontSerifBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
  const fontSans = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontSansBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const obsidian = rgb(0.043, 0.078, 0.094);
  const gold = rgb(0.875, 0.729, 0.514);
  const ivory = rgb(0.957, 0.941, 0.91);
  const slate = rgb(0.32, 0.37, 0.4);
  const darkText = rgb(0.11, 0.14, 0.16);
  const lineGray = rgb(0.85, 0.87, 0.88);
  const lightBg = rgb(0.965, 0.96, 0.95);

  // Header band
  page.drawRectangle({
    x: 0,
    y: height - 122,
    width,
    height: 122,
    color: obsidian,
  });

  page.drawText("NORTHCREST", {
    x: 48,
    y: height - 58,
    size: 20,
    font: fontSerifBold,
    color: ivory,
  });

  page.drawText("WATCHES", {
    x: 192,
    y: height - 58,
    size: 20,
    font: fontSerif,
    color: gold,
  });

  page.drawText(settings.legalEntity.toUpperCase(), {
    x: 48,
    y: height - 78,
    size: 9,
    font: fontSansBold,
    color: gold,
  });

  page.drawText(settings.legalAddress, {
    x: 48,
    y: height - 93,
    size: 8.5,
    font: fontSans,
    color: rgb(0.75, 0.78, 0.78),
  });

  // Document badge on right (Pro Forma / Sales / Refunded)
  const kind = getInvoiceKind(order);
  const heading = INVOICE_HEADINGS[kind];
  const issuedDate = order.createdAt.slice(0, 10);
  const badgeLines = [
    { text: heading.title, y: height - 48, size: 13, font: fontSansBold, color: gold },
    {
      text: heading.subtitle,
      y: height - 61,
      size: 7.5,
      font: fontSans,
      color: kind === "SALES" ? rgb(0.55, 0.85, 0.65) : rgb(0.85, 0.82, 0.72),
    },
    {
      text: `${heading.numberLabel}: ${documentNumber(order)}`,
      y: height - 78,
      size: 9.5,
      font: fontSansBold,
      color: ivory,
    },
    {
      text: `Date: ${issuedDate}`,
      y: height - 92,
      size: 9,
      font: fontSans,
      color: rgb(0.75, 0.78, 0.78),
    },
    {
      text: `Status: ${statusLabel(order.status)}`,
      y: height - 106,
      size: 9,
      font: fontSans,
      color: gold,
    },
  ];
  const badgeWidth = Math.max(
    ...badgeLines.map((l) => l.font.widthOfTextAtSize(l.text, l.size))
  );
  const badgeX = Math.min(width - 195, width - 48 - badgeWidth);
  for (const line of badgeLines) {
    page.drawText(line.text, {
      x: badgeX,
      y: line.y,
      size: line.size,
      font: line.font,
      color: line.color,
    });
  }

  // Buyer & Shipping info
  let y = height - 160;
  page.drawText("BILL TO / SHIP TO", {
    x: 48,
    y,
    size: 8.5,
    font: fontSansBold,
    color: slate,
  });
  page.drawText("PAYMENT DETAILS", {
    x: 330,
    y,
    size: 8.5,
    font: fontSansBold,
    color: slate,
  });

  y -= 18;
  page.drawText(order.buyerName, { x: 48, y, size: 11, font: fontSansBold, color: darkText });
  page.drawText(paymentMethodLabel(order.paymentMethod), {
    x: 330,
    y,
    size: 10,
    font: fontSansBold,
    color: darkText,
  });

  y -= 15;
  page.drawText(order.buyerEmail, { x: 48, y, size: 9.5, font: fontSans, color: slate });
  page.drawText(
    kind === "REFUNDED"
      ? `Amount Refunded: ${formatUsdExact(order.refundedUsd ?? 0)}`
      : `Amount Collected: ${formatUsdExact(order.amountCollectedUsd)}`,
    { x: 330, y, size: 9.5, font: fontSans, color: slate }
  );

  y -= 14;
  page.drawText(order.buyerPhone, { x: 48, y, size: 9.5, font: fontSans, color: slate });
  if (kind === "REFUNDED") {
    const original = order.invoiceNumber
      ? `Original Invoice #: ${order.invoiceNumber}`
      : `Original Order #: ${order.orderNumber}`;
    page.drawText(original, { x: 330, y, size: 9.5, font: fontSansBold, color: darkText });
    y -= 14;
  }
  if (order.trackingNumber) {
    page.drawText(`Tracking #: ${order.trackingNumber}`, {
      x: 330,
      y,
      size: 9.5,
      font: fontSansBold,
      color: darkText,
    });
  }

  y -= 14;
  page.drawText(order.shippingAddress, { x: 48, y, size: 9.5, font: fontSans, color: slate });
  y -= 14;
  page.drawText(
    `${order.shippingCity}, ${order.shippingState} ${order.shippingZip} — ${order.shippingCountry}`,
    { x: 48, y, size: 9.5, font: fontSans, color: slate }
  );

  // Item Table Header
  y -= 36;
  page.drawRectangle({
    x: 48,
    y: y - 8,
    width: width - 96,
    height: 26,
    color: lightBg,
  });

  page.drawText("DESCRIPTION", { x: 58, y: y + 1, size: 8.5, font: fontSansBold, color: slate });
  page.drawText("REF.", { x: 320, y: y + 1, size: 8.5, font: fontSansBold, color: slate });
  page.drawText("QTY", { x: 420, y: y + 1, size: 8.5, font: fontSansBold, color: slate });
  page.drawText("AMOUNT (USD)", { x: 475, y: y + 1, size: 8.5, font: fontSansBold, color: slate });

  // Item Row
  y -= 30;
  page.drawText(order.watchTitle, { x: 58, y, size: 10.5, font: fontSansBold, color: darkText });
  page.drawText(order.watchReference, { x: 320, y, size: 10, font: fontSans, color: darkText });
  page.drawText("1", { x: 426, y, size: 10, font: fontSans, color: darkText });
  page.drawText(formatUsdExact(order.subtotalUsd), {
    x: 475,
    y,
    size: 10.5,
    font: fontSansBold,
    color: darkText,
  });

  y -= 18;
  page.drawLine({
    start: { x: 48, y },
    end: { x: width - 48, y },
    thickness: 1,
    color: lineGray,
  });

  // Totals block
  y -= 28;
  const labelX = 355;
  const valueX = 475;

  page.drawText("Subtotal:", { x: labelX, y, size: 10, font: fontSans, color: slate });
  page.drawText(formatUsdExact(order.subtotalUsd), {
    x: valueX,
    y,
    size: 10,
    font: fontSans,
    color: darkText,
  });

  y -= 18;
  page.drawText("Insured Shipping:", { x: labelX, y, size: 10, font: fontSans, color: slate });
  page.drawText(
    order.shippingUsd === 0 ? "Complimentary" : formatUsdExact(order.shippingUsd),
    { x: valueX, y, size: 10, font: fontSans, color: darkText }
  );

  y -= 18;
  const taxStateCode =
    normalizeStateCode(order.shippingState) || order.shippingState.trim().slice(0, 6);
  page.drawText(
    `Sales Tax${taxStateCode ? ` (${taxStateCode})` : ""} ${order.taxRatePercent}%:`,
    {
      x: labelX,
      y,
      size: 10,
      font: fontSans,
      color: slate,
      maxWidth: valueX - labelX - 8,
    }
  );
  page.drawText(formatUsdExact(order.taxUsd), {
    x: valueX,
    y,
    size: 10,
    font: fontSans,
    color: darkText,
  });

  if (order.taxRule || order.resaleCertificate) {
    const taxDetail = [
      order.taxRule ? `Tax rule: ${order.taxRule}` : "",
      order.resaleCertificate ? `Resale Certificate #: ${order.resaleCertificate}` : "",
    ]
      .filter(Boolean)
      .join("  ·  ");
    y -= 13;
    page.drawText(taxDetail, { x: 48, y, size: 8, font: fontSans, color: slate, maxWidth: width - 96 });
  }

  y -= 14;
  page.drawLine({
    start: { x: labelX, y },
    end: { x: width - 48, y },
    thickness: 1,
    color: lineGray,
  });

  y -= 22;
  page.drawText("TOTAL USD:", { x: labelX, y, size: 11.5, font: fontSansBold, color: darkText });
  page.drawText(formatUsdExact(order.totalUsd), {
    x: valueX,
    y,
    size: 12,
    font: fontSansBold,
    color: obsidian,
  });

  // High-value / preview notice box
  y -= 56;
  page.drawRectangle({
    x: 48,
    y: y - 56,
    width: width - 96,
    height: 70,
    color: lightBg,
    borderColor: lineGray,
    borderWidth: 1,
  });

  page.drawText("IMPORTANT NOTICE", {
    x: 60,
    y: y - 4,
    size: 8.5,
    font: fontSansBold,
    color: obsidian,
  });

  const noticeLine1 =
    kind === "SALES"
      ? "Payment received in full. Thank you for your purchase from Northcrest Trading LLC."
      : kind === "REFUNDED"
      ? order.invoiceNumber
        ? `Credit Note: ${formatUsdExact(order.refundedUsd ?? 0)} refunded against invoice ${order.invoiceNumber} (order ${order.orderNumber}).`
        : `Order ${order.orderNumber} was cancelled before payment. No amount was collected or refunded.`
      : order.isDemoCheckout
      ? "Pro Forma / Order Confirmation: No live card payment was collected yet. This is not a tax invoice. Order is held for high-value verification."
      : "Pro Forma / Order Confirmation: This is not a tax invoice. High-value orders undergo verification prior to insured dispatch. Wire instructions are issued directly by Northcrest Trading LLC.";

  page.drawText(noticeLine1, {
    x: 60,
    y: y - 20,
    size: 8.5,
    font: fontSans,
    color: slate,
    maxWidth: width - 120,
  });

  page.drawText(settings.salesTaxNote, {
    x: 60,
    y: y - 44,
    size: 8,
    font: fontSans,
    color: slate,
    maxWidth: width - 120,
  });

  // Footer
  page.drawLine({
    start: { x: 48, y: 64 },
    end: { x: width - 48, y: 64 },
    thickness: 0.8,
    color: lineGray,
  });

  const footerContact = [
    settings.email || "Email pending setup",
    settings.phone || "Phone pending setup",
  ].join("  ·  ");

  page.drawText(`${settings.legalEntity} — ${settings.storeName}`, {
    x: 48,
    y: 46,
    size: 8.5,
    font: fontSansBold,
    color: slate,
  });
  page.drawText(footerContact, {
    x: 48,
    y: 32,
    size: 8,
    font: fontSans,
    color: slate,
  });

  return pdfDoc.save();
}
