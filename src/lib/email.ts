import type { Inquiry, Order, StoreSettings } from "./types";
import { formatUsd } from "./format";

interface EmailMessage {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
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

function orderRows(order: Order): string {
  const rows: Array<[string, string]> = [
    ["Order", order.orderNumber],
    ["Timepiece", `${order.watchTitle} (Ref. ${order.watchReference})`],
    ["Total", `${formatUsd(order.totalUsd, true)} USD`],
    ["Payment method", order.paymentMethod === "BANK_WIRE" ? "Bank wire transfer" : "Credit card (preview)"],
  ];
  if (order.reservedUntil) {
    rows.push(["Reserved until", new Date(order.reservedUntil).toUTCString()]);
  }
  return `<table style="border-collapse:collapse;width:100%;font-size:14px">${rows
    .map(
      ([k, v]) =>
        `<tr><td style="padding:6px 0;color:#52606a">${escapeHtml(k)}</td><td style="padding:6px 0;text-align:right">${escapeHtml(v)}</td></tr>`
    )
    .join("")}</table>`;
}

/** Buyer confirmation + owner alert for a new order. */
export async function sendNewOrderEmails(
  order: Order,
  settings: StoreSettings,
  invoiceUrl: string
): Promise<void> {
  const wireNote =
    order.paymentMethod === "BANK_WIRE"
      ? `<p style="font-size:14px">${escapeHtml(settings.wireInstructionsNote)}</p>`
      : "";

  const buyerHtml = layout(`
<p>Dear ${escapeHtml(order.buyerName)},</p>
<p>Thank you for your order. The timepiece below is reserved for you while we review it.</p>
${orderRows(order)}
${wireNote}
<p><a href="${escapeHtml(invoiceUrl)}" style="display:inline-block;background:#dfba83;color:#0b1418;padding:10px 18px;text-decoration:none;font-weight:bold">Download Pro Forma (PDF)</a></p>
<p style="font-size:12px;color:#52606a">This download link is valid for 7 days. We never change our bank details by email — please confirm any wire instructions by phone using the number on our website.</p>
<p style="font-size:12px;color:#52606a">${escapeHtml(settings.legalEntity)}</p>`);

  const adminHtml = layout(`
<p>New order received on the website.</p>
${orderRows(order)}
<p style="font-size:14px">Buyer: ${escapeHtml(order.buyerName)} · ${escapeHtml(order.buyerEmail)} · ${escapeHtml(order.buyerPhone)}<br>
Ship to: ${escapeHtml(
    `${order.shippingAddress}, ${order.shippingCity}, ${order.shippingState} ${order.shippingZip}, ${order.shippingCountry}`
  )}</p>
${order.notes ? `<p style="font-size:14px">Notes: ${escapeHtml(order.notes)}</p>` : ""}`);

  const tasks: Promise<EmailResult>[] = [
    sendEmail({
      to: order.buyerEmail,
      subject: `Your Northcrest Watches order ${order.orderNumber}`,
      html: buyerHtml,
      replyTo: settings.email || undefined,
    }),
  ];
  const admin = adminRecipient(settings);
  if (admin) {
    tasks.push(
      sendEmail({
        to: admin,
        subject: `New order ${order.orderNumber} — ${order.watchTitle}`,
        html: adminHtml,
        replyTo: order.buyerEmail,
      })
    );
  } else {
    console.warn("[email] no ADMIN_NOTIFICATION_EMAIL or store email; owner not notified of new order");
  }
  await Promise.all(tasks);
}

/** Owner alert for a new Contact Us message. */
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
<p style="font-size:14px">${escapeHtml(inquiry.name)} · ${escapeHtml(inquiry.email)}${
      inquiry.phone ? ` · ${escapeHtml(inquiry.phone)}` : ""
    }</p>
${about}
<p style="font-size:14px;white-space:pre-wrap;border-left:3px solid #dfba83;padding-left:12px">${escapeHtml(
      inquiry.message
    )}</p>`),
  });
}
