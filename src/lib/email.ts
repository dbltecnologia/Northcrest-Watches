import type { EmailLogEntry, Inquiry, InquiryType, Order, OrderStatus, StoreSettings } from "./types";
import { formatUsd } from "./format";
import { signedInvoicePath } from "./auth";
import { generateInvoicePdf, invoiceFileName } from "./invoice-pdf";
import { appendEmailLog } from "./store";

interface EmailAttachment {
  filename: string;
  /** Base64-encoded file content. */
  content: string;
}

interface EmailMessage {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
  attachments?: EmailAttachment[];
}

export type EmailResult = { skipped: true } | { ok: true; id?: string } | { ok: false; error: string };

/** Sends through the Resend HTTP API. Never throws; without RESEND_API_KEY it only logs. */
export async function sendEmail(message: EmailMessage): Promise<EmailResult> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn(`[email] RESEND_API_KEY not set; skipped "${message.subject}" to ${message.to}`);
    return { skipped: true };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM || "Northcrest Watches <onboarding@resend.dev>",
        to: [message.to],
        subject: message.subject,
        html: message.html,
        ...(message.replyTo ? { reply_to: message.replyTo } : {}),
        ...(message.attachments?.length ? { attachments: message.attachments } : {}),
      }),
    });
    if (!res.ok) {
      const error = await res.text();
      console.error(`[email] Resend returned ${res.status}: ${error}`);
      return { ok: false, error };
    }
    const data = (await res.json()) as { id?: string };
    return { ok: true, id: data.id };
  } catch (err) {
    console.error("[email] failed to send:", err);
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}

function logEntry(type: string, to: string, result: EmailResult): EmailLogEntry {
  return {
    type,
    to,
    at: new Date().toISOString(),
    status: "skipped" in result ? "skipped" : result.ok ? "sent" : "failed",
  };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function adminRecipient(settings: StoreSettings): string {
  return (process.env.ADMIN_NOTIFICATION_EMAIL || settings.email || "").trim();
}

function layout(body: string): string {
  return `<div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;color:#1c2429;line-height:1.5">
<p style="font-family:Georgia,serif;font-size:20px;letter-spacing:2px;margin:0 0 16px">NORTHCREST <span style="color:#b8935a">WATCHES</span></p>
${body}
</div>`;
}

function paymentMethodText(order: Order): string {
  if (order.paymentMethod === "BANK_WIRE") return "Bank wire transfer";
  return order.paymentMethod === "CARD_STRIPE" ? "Credit card" : "Credit card (preview)";
}

function orderRows(order: Order): string {
  const rows: Array<[string, string]> = [
    ["Order", order.orderNumber],
    ["Timepiece", `${order.watchTitle} (Ref. ${order.watchReference})`],
    ["Total", `${formatUsd(order.totalUsd, true)} USD`],
    ["Payment method", paymentMethodText(order)],
  ];
  if (order.reservedUntil && (order.status === "AWAITING_PAYMENT" || order.status === "UNDER_REVIEW")) {
    rows.push(["Reserved until", new Date(order.reservedUntil).toUTCString()]);
  }
  return `<table style="border-collapse:collapse;width:100%;font-size:14px">${rows
    .map(
      ([k, v]) =>
        `<tr><td style="padding:6px 0;color:#52606a">${escapeHtml(k)}</td><td style="padding:6px 0;text-align:right">${escapeHtml(v)}</td></tr>`
    )
    .join("")}</table>`;
}

function antiFraudNotice(settings: StoreSettings): string {
  const entity = settings.legalEntity || "Northcrest Trading LLC";
  const phone = settings.phone ? ` (${escapeHtml(settings.phone)})` : "";
  return `<p style="font-size:12px;color:#8a2c1d;border:1px solid #e5c6bd;padding:8px 10px"><strong>Security notice:</strong> ${escapeHtml(
    entity
  )} will never request wire detail changes via unexpected emails. Always confirm wire instructions by phone using the number on our website${phone}.</p>`;
}

function downloadButton(url: string, label: string): string {
  return `<p><a href="${escapeHtml(url)}" style="display:inline-block;background:#dfba83;color:#0b1418;padding:10px 18px;text-decoration:none;font-weight:bold">${escapeHtml(label)}</a></p>
<p style="font-size:12px;color:#52606a">This download link is valid for 7 days.</p>`;
}

async function pdfAttachment(order: Order, settings: StoreSettings): Promise<EmailAttachment> {
  const bytes = await generateInvoicePdf(order, settings);
  return { filename: invoiceFileName(order), content: Buffer.from(bytes).toString("base64") };
}

/** 1. Order Confirmation / Wire Instructions (buyer), with the signed Pro Forma link. */
export async function sendOrderConfirmationEmail(
  order: Order,
  settings: StoreSettings,
  invoiceUrl: string
): Promise<EmailLogEntry> {
  const wireNote =
    order.paymentMethod === "BANK_WIRE"
      ? `<p style="font-size:14px"><strong>Wire instructions:</strong> ${escapeHtml(settings.wireInstructionsNote)}</p>`
      : "";
  const html = layout(`
<p>Dear ${escapeHtml(order.buyerName)},</p>
<p>Thank you for your order. The timepiece below is reserved for you while we review it.</p>
${orderRows(order)}
${wireNote}
${downloadButton(invoiceUrl, "Download Pro Forma (PDF)")}
${antiFraudNotice(settings)}
<p style="font-size:12px;color:#52606a">${escapeHtml(settings.legalEntity)}</p>`);
  const result = await sendEmail({
    to: order.buyerEmail,
    subject: `Your Northcrest Watches order ${order.orderNumber}`,
    html,
    replyTo: settings.email || undefined,
  });
  return logEntry("order_confirmation", order.buyerEmail, result);
}

/** Buyer confirmation + owner alert for a new order. Returns the email log entries. */
export async function sendNewOrderEmails(
  order: Order,
  settings: StoreSettings,
  invoiceUrl: string
): Promise<EmailLogEntry[]> {
  const adminHtml = layout(`
<p>New order received on the website.</p>
${orderRows(order)}
<p style="font-size:14px">Buyer: ${escapeHtml(order.buyerName)} · ${escapeHtml(order.buyerEmail)} · ${escapeHtml(order.buyerPhone)}<br>
Ship to: ${escapeHtml(
    `${order.shippingAddress}, ${order.shippingCity}, ${order.shippingState} ${order.shippingZip}, ${order.shippingCountry}`
  )}</p>
${
  order.resaleCertificate
    ? `<p style="font-size:14px">Resale certificate: ${escapeHtml(order.resaleCertificate)} (verify before shipping)</p>`
    : ""
}
${order.notes ? `<p style="font-size:14px">Notes: ${escapeHtml(order.notes)}</p>` : ""}`);

  const tasks: Promise<EmailLogEntry>[] = [sendOrderConfirmationEmail(order, settings, invoiceUrl)];
  const admin = adminRecipient(settings);
  if (admin) {
    tasks.push(
      sendEmail({
        to: admin,
        subject: `New order ${order.orderNumber} — ${order.watchTitle}`,
        html: adminHtml,
        replyTo: order.buyerEmail,
      }).then((r) => logEntry("admin_new_order", admin, r))
    );
  } else {
    console.warn("[email] no ADMIN_NOTIFICATION_EMAIL or store email; owner not notified of new order");
  }
  return Promise.all(tasks);
}

/** 2. Payment Confirmed + Sales Invoice PDF attached. */
export async function sendPaymentConfirmedEmail(
  order: Order,
  settings: StoreSettings,
  siteUrl: string
): Promise<EmailLogEntry> {
  const number = order.invoiceNumber ?? order.orderNumber;
  if (!process.env.RESEND_API_KEY) {
    console.warn(
      `[email] RESEND_API_KEY not set; skipped "Payment confirmed — Invoice ${number}" to ${order.buyerEmail}`
    );
    return logEntry("payment_confirmed", order.buyerEmail, { skipped: true });
  }
  const html = layout(`
<p>Dear ${escapeHtml(order.buyerName)},</p>
<p>We have received your payment in full. Your official sales invoice <strong>${escapeHtml(number)}</strong> is attached to this email.</p>
${orderRows(order)}
<p style="font-size:14px">We will email you the tracking number as soon as your timepiece ships with insured, signature-required delivery.</p>
${downloadButton(`${siteUrl}${signedInvoicePath(order.id)}`, "Download Invoice (PDF)")}
${antiFraudNotice(settings)}`);
  let attachment: EmailAttachment;
  try {
    attachment = await pdfAttachment(order, settings);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to generate invoice PDF.";
    console.error(`[email] PDF generation failed for ${number}:`, err);
    return logEntry("payment_confirmed", order.buyerEmail, { ok: false, error: message });
  }
  const result = await sendEmail({
    to: order.buyerEmail,
    subject: `Payment confirmed — Invoice ${number}`,
    html,
    replyTo: settings.email || undefined,
    attachments: [attachment],
  });
  return logEntry("payment_confirmed", order.buyerEmail, result);
}

/** 3. Order Shipped + Tracking Number. */
export async function sendOrderShippedEmail(
  order: Order,
  settings: StoreSettings
): Promise<EmailLogEntry> {
  const html = layout(`
<p>Dear ${escapeHtml(order.buyerName)},</p>
<p>Your timepiece has shipped.</p>
${orderRows(order)}
<p style="font-size:16px">Tracking number: <strong>${escapeHtml(order.trackingNumber ?? "")}</strong></p>
<p style="font-size:14px">The shipment is insured and requires an adult signature on delivery. Please make sure someone is available to sign, and contact us right away if the package looks damaged or tampered with.</p>
<p style="font-size:12px;color:#52606a">${escapeHtml(settings.legalEntity)}</p>`);
  const result = await sendEmail({
    to: order.buyerEmail,
    subject: `Your Northcrest Watches order ${order.orderNumber} has shipped`,
    html,
    replyTo: settings.email || undefined,
  });
  return logEntry("order_shipped", order.buyerEmail, result);
}

/** 4. Refund Confirmation + Credit Note PDF attached (when the order had been paid). */
export async function sendRefundEmail(order: Order, settings: StoreSettings): Promise<EmailLogEntry> {
  const wasPaid = Boolean(order.invoiceNumber);
  const subject = wasPaid
    ? `Refund issued — Credit Note ${order.creditNoteNumber ?? order.orderNumber}`
    : `Order ${order.orderNumber} cancelled`;
  if (!process.env.RESEND_API_KEY) {
    console.warn(`[email] RESEND_API_KEY not set; skipped "${subject}" to ${order.buyerEmail}`);
    return logEntry("refund_confirmation", order.buyerEmail, { skipped: true });
  }
  const body = wasPaid
    ? `<p>Your refund of <strong>${escapeHtml(formatUsd(order.refundedUsd ?? 0, true))} USD</strong> for invoice ${escapeHtml(
        order.invoiceNumber ?? ""
      )} has been issued. Credit note <strong>${escapeHtml(
        order.creditNoteNumber ?? order.orderNumber
      )}</strong> is attached. Depending on your bank, funds may take 5–10 business days to appear.</p>`
    : `<p>Your order has been cancelled. No payment was collected; any card authorization hold has been released and will disappear from your statement according to your bank's timeline.</p>`;
  const html = layout(`
<p>Dear ${escapeHtml(order.buyerName)},</p>
${body}
${orderRows(order)}
<p style="font-size:12px;color:#52606a">${escapeHtml(settings.legalEntity)}</p>`);
  let attachments: EmailAttachment[] | undefined;
  if (wasPaid) {
    try {
      attachments = [await pdfAttachment(order, settings)];
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to generate credit note PDF.";
      console.error(`[email] Credit Note PDF generation failed for ${order.orderNumber}:`, err);
      return logEntry("refund_confirmation", order.buyerEmail, { ok: false, error: message });
    }
  }
  const result = await sendEmail({
    to: order.buyerEmail,
    subject,
    html,
    replyTo: settings.email || undefined,
    attachments,
  });
  return logEntry("refund_confirmation", order.buyerEmail, result);
}

/**
 * Sends the buyer email that matches a status/tracking change and records it in the order's
 * email log. Never throws: email problems must not break payments or admin updates.
 */
export async function notifyOrderChange(
  order: Order,
  previousStatus: OrderStatus,
  previousTrackingNumber: string | undefined,
  settings: StoreSettings,
  siteUrl: string
): Promise<void> {
  try {
    const statusChanged = order.status !== previousStatus;
    let entry: EmailLogEntry | null = null;
    if (statusChanged && order.status === "PAID") {
      entry = await sendPaymentConfirmedEmail(order, settings, siteUrl);
    } else if (
      order.status === "SHIPPED" &&
      order.trackingNumber &&
      (statusChanged || order.trackingNumber !== previousTrackingNumber)
    ) {
      entry = await sendOrderShippedEmail(order, settings);
    } else if (statusChanged && order.status === "REFUNDED") {
      entry = await sendRefundEmail(order, settings);
    }
    if (entry) await appendEmailLog(order.id, [entry]);
  } catch (err) {
    console.error(`[email] failed to notify order ${order.orderNumber}:`, err);
  }
}

/** Admin "Resend Invoice Email": resends the document that matches the current status. */
export async function resendOrderEmail(
  order: Order,
  settings: StoreSettings,
  siteUrl: string
): Promise<EmailLogEntry> {
  let entry: EmailLogEntry;
  if (order.status === "PAID" || order.status === "SHIPPED") {
    entry = await sendPaymentConfirmedEmail(order, settings, siteUrl);
  } else if (order.status === "REFUNDED") {
    entry = await sendRefundEmail(order, settings);
  } else {
    entry = await sendOrderConfirmationEmail(order, settings, `${siteUrl}${signedInvoicePath(order.id)}`);
  }
  await appendEmailLog(order.id, [entry]);
  return entry;
}

/** Owner alert for a new Contact Us message. */
const INQUIRY_TYPE_LABEL: Record<InquiryType, string> = {
  GENERAL: "General inquiry",
  BUY: "Purchase a watch",
  SELL: "Sell a watch",
  CONSIGNMENT: "Consignment",
  SOURCE: "Source a watch",
};

export async function sendNewInquiryEmail(inquiry: Inquiry, settings: StoreSettings): Promise<void> {
  const admin = adminRecipient(settings);
  if (!admin) {
    console.warn("[email] no ADMIN_NOTIFICATION_EMAIL or store email; owner not notified of new inquiry");
    return;
  }
  const about = inquiry.watchTitle
    ? `<p style="font-size:14px">About: ${escapeHtml(inquiry.watchTitle)}${
        inquiry.watchReference ? ` (Ref. ${escapeHtml(inquiry.watchReference)})` : ""
      }</p>`
    : "";
  await sendEmail({
    to: admin,
    subject: `New inquiry from ${inquiry.name}`,
    replyTo: inquiry.email,
    html: layout(`
<p>New message from the Contact Us form.</p>
<p style="font-size:14px">Type: ${INQUIRY_TYPE_LABEL[inquiry.type ?? "GENERAL"]}</p>
<p style="font-size:14px">${escapeHtml(inquiry.name)} · ${escapeHtml(inquiry.email)}${
      inquiry.phone ? ` · ${escapeHtml(inquiry.phone)}` : ""
    }</p>
${about}
<p style="font-size:14px;white-space:pre-wrap;border-left:3px solid #dfba83;padding-left:12px">${escapeHtml(
      inquiry.message
    )}</p>`),
  });
}
