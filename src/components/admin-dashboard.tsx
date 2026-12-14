"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Plus,
  Upload,
  Trash2,
  Download,
  LogOut,
  ExternalLink,
  Check,
  Edit3,
  Watch as WatchIcon,
  ShoppingBag,
  MessageSquare,
  Settings,
  Mail,
} from "lucide-react";
import type {
  Consignment,
  Inquiry,
  InquiryType,
  Order,
  OrderStatus,
  StoreData,
  StoreSettings,
  Watch,
  WatchImage,
  WatchStatus,
} from "@/lib/types";
import { formatUsd, watchDisplayName } from "@/lib/format";
import { formatStateTaxRates, parseStateTaxRates } from "@/lib/tax";
import { BrandMark } from "@/components/site-header";

type Tab = "watches" | "orders" | "inquiries" | "settings";

const EMPTY_WATCH = {
  id: "",
  slug: "",
  brand: "",
  model: "",
  nickname: "",
  reference: "",
  caseMaterial: "",
  bezel: "",
  bracelet: "",
  condition: "Unworn / Full Set",
  cardDate: "",
  accessories: "Box, card and hang tag",
  shortDescription: "",
  description: "",
  priceUsd: "",
  status: "AVAILABLE" as WatchStatus,
  featured: false,
  images: [] as WatchImage[],
  // Consignment (private; never shown on the storefront)
  consigned: false,
  ownerName: "",
  ownerContact: "",
  ownerPayoutUsd: "",
  commissionPercent: "",
  receivedDate: "",
  agreementRef: "",
};

const INQUIRY_TYPE_LABEL: Record<InquiryType, string> = {
  GENERAL: "General",
  BUY: "Purchase",
  SELL: "Sell",
  CONSIGNMENT: "Consignment",
  SOURCE: "Sourcing",
};

const INPUT =
  "w-full min-h-[44px] border border-black/15 bg-obsidian-deep/70 px-3.5 py-2.5 text-sm text-ivory placeholder:text-ivory-soft/40 transition-colors hover:border-black/25 focus:border-gold focus:outline-none";
const LABEL = "mb-1.5 block text-[11px] font-medium uppercase tracking-[0.16em] text-ivory-soft";
const CARD =
  "relative border border-black/10 bg-obsidian-light shadow-boutique transition-colors hover:border-gold/30";
const BTN_GOLD =
  "btn-gold-sheen inline-flex min-h-[44px] items-center justify-center gap-2 bg-gold px-5 py-2.5 text-xs font-bold uppercase tracking-[0.16em] text-obsidian hover:bg-gold-bright hover:shadow-gold-glow disabled:opacity-60";
const BTN_OUTLINE =
  "inline-flex min-h-[44px] items-center justify-center gap-1.5 border border-black/20 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-ivory-soft transition-colors hover:border-gold hover:text-gold disabled:opacity-60";
const BTN_GOLD_OUTLINE =
  "inline-flex min-h-[44px] items-center justify-center gap-1.5 border border-gold/50 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-gold transition-colors hover:bg-gold hover:text-obsidian";

const WATCH_STATUS_STYLE: Record<WatchStatus, string> = {
  AVAILABLE: "border-emerald-600/40 bg-emerald-600/10 text-emerald-800",
  RESERVED: "border-amber-600/40 bg-amber-500/10 text-amber-800",
  SOLD: "border-black/20 bg-black/5 text-ivory-soft",
};

const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  AWAITING_PAYMENT: "Awaiting Payment",
  UNDER_REVIEW: "Under Review",
  PAID: "Paid",
  SHIPPED: "Shipped",
  REFUNDED: "Refunded",
  EXPIRED: "Expired",
};

const ORDER_STATUS_STYLE: Record<OrderStatus, string> = {
  AWAITING_PAYMENT: "border-amber-600/40 bg-amber-500/10 text-amber-800",
  UNDER_REVIEW: "border-sky-600/40 bg-sky-500/10 text-sky-800",
  PAID: "border-emerald-600/40 bg-emerald-600/10 text-emerald-800",
  SHIPPED: "border-gold/50 bg-gold/10 text-gold",
  REFUNDED: "border-red-500/40 bg-red-400/10 text-red-800",
  EXPIRED: "border-black/20 bg-black/5 text-ivory-soft",
};

function StatusPill({ className, children }: { className: string; children: React.ReactNode }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] ${className}`}
    >
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
      {children}
    </span>
  );
}

function SectionTitle({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div>
      <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gold/80">{eyebrow}</p>
      <h1 className="mt-1 font-serif text-2xl text-ivory sm:text-3xl">{title}</h1>
    </div>
  );
}

function EmptyState({ icon: Icon, children }: { icon: typeof WatchIcon; children: React.ReactNode }) {
  return (
    <div className="mt-6 flex flex-col items-center gap-3 border border-dashed border-black/15 bg-obsidian-light/60 px-6 py-12 text-center text-sm text-ivory-soft">
      <Icon className="h-6 w-6 text-gold/70" aria-hidden="true" />
      <p className="max-w-md">{children}</p>
    </div>
  );
}

export function AdminDashboard({
  initialData,
  adminEmail,
}: {
  initialData: StoreData;
  adminEmail: string;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("watches");
  const [watches, setWatches] = useState<Watch[]>(initialData.watches);
  const [consignments, setConsignments] = useState<Record<string, Consignment>>(
    initialData.consignments ?? {}
  );
  const [orders, setOrders] = useState<Order[]>(initialData.orders);
  const [inquiries, setInquiries] = useState<Inquiry[]>(initialData.inquiries);
  const [settings, setSettings] = useState<StoreSettings>(initialData.settings);

  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Watch form state
  const [editingWatch, setEditingWatch] = useState<typeof EMPTY_WATCH | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [newPhotoCaption, setNewPhotoCaption] = useState("");

  // Order edits map
  const [trackingDrafts, setTrackingDrafts] = useState<Record<string, string>>({});
  const [busyOrderId, setBusyOrderId] = useState<string | null>(null);

  // Tax settings edited as text: Florida on its own, other states as "NY:4, CA:7.25".
  const [floridaRate, setFloridaRate] = useState(
    initialData.settings.stateTaxRates?.FL !== undefined
      ? String(initialData.settings.stateTaxRates.FL)
      : ""
  );
  const [otherStateRates, setOtherStateRates] = useState(() => {
    const { FL: _fl, ...others } = initialData.settings.stateTaxRates ?? {};
    return formatStateTaxRates(others);
  });

  function flash(msg: string) {
    setError(null);
    setNotice(msg);
    setTimeout(() => setNotice(null), 4000);
  }

  async function handleLogout() {
    await fetch("/api/admin/login", { method: "DELETE" });
    router.push("/admin/login");
    router.refresh();
  }

  function startNewWatch() {
    setEditingWatch({ ...EMPTY_WATCH, images: [] });
  }

  function startEditWatch(w: Watch) {
    const c = consignments[w.id];
    setEditingWatch({
      consigned: !!c,
      ownerName: c?.ownerName ?? "",
      ownerContact: c?.ownerContact ?? "",
      ownerPayoutUsd: c ? String(c.ownerPayoutUsd) : "",
      commissionPercent: c ? String(c.commissionPercent) : "",
      receivedDate: c?.receivedDate ?? "",
      agreementRef: c?.agreementRef ?? "",
      id: w.id,
      slug: w.slug,
      brand: w.brand,
      model: w.model,
      nickname: w.nickname || "",
      reference: w.reference,
      caseMaterial: w.caseMaterial,
      bezel: w.bezel,
      bracelet: w.bracelet,
      condition: w.condition,
      cardDate: w.cardDate,
      accessories: w.accessories,
      shortDescription: w.shortDescription,
      description: w.description,
      priceUsd: String(w.priceUsd),
      status: w.status,
      featured: w.featured,
      images: [...w.images],
    });
  }

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !editingWatch) return;
    setUploadingPhoto(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setError(data.error || "Upload failed.");
        return;
      }
      const caption =
        newPhotoCaption.trim() ||
        `${editingWatch.brand || "Watch"} ${editingWatch.model || ""}`.trim();
      setEditingWatch({
        ...editingWatch,
        images: [...editingWatch.images, { url: data.url, caption }],
      });
      setNewPhotoCaption("");
      flash("Photo uploaded.");
    } catch {
      setError("Network error while uploading photo.");
    } finally {
      setUploadingPhoto(false);
      e.target.value = "";
    }
  }

  async function handleSaveWatch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editingWatch || saving) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/watches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...editingWatch,
          priceUsd: Number(editingWatch.priceUsd),
          consignment: editingWatch.consigned
            ? {
                ownerName: editingWatch.ownerName,
                ownerContact: editingWatch.ownerContact,
                ownerPayoutUsd: Number(editingWatch.ownerPayoutUsd),
                commissionPercent: Number(editingWatch.commissionPercent),
                receivedDate: editingWatch.receivedDate,
                agreementRef: editingWatch.agreementRef,
              }
            : null,
        }),
      });
      const data = (await res.json()) as { watch?: Watch; error?: string };
      if (!res.ok || !data.watch) {
        setError(data.error || "Unable to save watch.");
        return;
      }
      const listRes = await fetch("/api/admin/watches");
      const listData = (await listRes.json()) as {
        watches: Watch[];
        consignments: Record<string, Consignment>;
      };
      setWatches(listData.watches);
      setConsignments(listData.consignments);
      setEditingWatch(null);
      flash("Timepiece saved.");
    } catch {
      setError("Failed to save timepiece.");
    } finally {
      setSaving(false);
    }
  }

  async function handleQuickStatus(watchId: string, status: WatchStatus) {
    setError(null);
    const res = await fetch(`/api/admin/watches/${watchId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      setError(data.error || "Unable to update watch status.");
      return;
    }
    const data = (await res.json()) as { watch: Watch };
    setWatches((prev) => prev.map((w) => (w.id === watchId ? data.watch : w)));
    flash(`Status updated to ${status}.`);
  }

  async function handleDeleteWatch(watchId: string) {
    if (!window.confirm("Remove this watch from the catalog?")) return;
    const res = await fetch(`/api/admin/watches/${watchId}`, { method: "DELETE" });
    if (res.ok) {
      setWatches((prev) => prev.filter((w) => w.id !== watchId));
      flash("Watch removed.");
    }
  }

  async function handleOrderUpdate(
    order: Order,
    nextStatus: OrderStatus,
    trackingOverride?: string
  ) {
    setError(null);
    const trackingNumber =
      trackingOverride !== undefined
        ? trackingOverride
        : trackingDrafts[order.id] ?? order.trackingNumber ?? "";

    const res = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: order.id,
        status: nextStatus,
        trackingNumber,
      }),
    });
    const data = (await res.json()) as { order?: Order; error?: string };
    if (!res.ok || !data.order) {
      setError(data.error || "Failed to update order.");
      return;
    }
    setOrders((prev) => prev.map((o) => (o.id === order.id ? data.order! : o)));
    // Refresh watches because order status syncs watch availability
    await refreshWatches();
    flash(`Order ${order.orderNumber} updated.`);
  }

  async function refreshWatches() {
    const wRes = await fetch("/api/admin/watches");
    if (wRes.ok) {
      const wData = (await wRes.json()) as { watches: Watch[] };
      setWatches(wData.watches);
    }
  }

  async function handleStripeAction(order: Order, action: "capture" | "cancel") {
    const question =
      action === "capture"
        ? `Capture ${formatUsd(order.totalUsd, true)} on the buyer's card for ${order.orderNumber}?`
        : `Release the card hold for ${order.orderNumber}? The watch goes back to Available.`;
    if (!window.confirm(question)) return;
    setError(null);
    setBusyOrderId(order.id);
    try {
      const res = await fetch("/api/admin/orders/stripe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: order.id, action }),
      });
      const data = (await res.json()) as { order?: Order; error?: string };
      if (!res.ok || !data.order) {
        setError(data.error || "Stripe request failed.");
        return;
      }
      setOrders((prev) => prev.map((o) => (o.id === order.id ? data.order! : o)));
      await refreshWatches();
      flash(
        action === "capture"
          ? `Payment captured for ${order.orderNumber}.`
          : `Card hold released for ${order.orderNumber}.`
      );
    } catch {
      setError("Network error while contacting Stripe.");
    } finally {
      setBusyOrderId(null);
    }
  }

  async function handleResendEmail(order: Order) {
    setError(null);
    setBusyOrderId(order.id);
    try {
      const res = await fetch("/api/admin/orders/resend-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: order.id }),
      });
      const data = (await res.json()) as {
        order?: Order;
        entry?: { status: string; to: string };
        error?: string;
      };
      if (!res.ok || !data.order) {
        setError(data.error || "Failed to resend email.");
        return;
      }
      setOrders((prev) => prev.map((o) => (o.id === order.id ? data.order! : o)));
      if (data.entry?.status === "sent") flash(`Email sent to ${data.entry.to}.`);
      else if (data.entry?.status === "skipped")
        setError("Email not sent: RESEND_API_KEY is not configured on the server.");
      else setError("Email provider rejected the message. Check the server logs.");
    } catch {
      setError("Network error while resending email.");
    } finally {
      setBusyOrderId(null);
    }
  }

  async function handleMarkRead(id: string) {
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markInquiryReadId: id, read: true }),
    });
    if (res.ok) {
      setInquiries((prev) => prev.map((i) => (i.id === id ? { ...i, read: true } : i)));
    }
  }

  async function handleSaveSettings(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (saving) return;
    const stateTaxRates = parseStateTaxRates(otherStateRates);
    delete stateTaxRates.FL;
    if (floridaRate.trim()) {
      const fl = Number(floridaRate);
      if (!Number.isFinite(fl) || fl < 0 || fl > 20) {
        setError("Florida sales tax must be a number between 0 and 20.");
        return;
      }
      stateTaxRates.FL = fl;
    }
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...settings, stateTaxRates }),
      });
      const data = (await res.json()) as { settings?: StoreSettings; error?: string };
      if (!res.ok || !data.settings) {
        setError(data.error || "Failed to save settings.");
        return;
      }
      setSettings(data.settings);
      const { FL: _fl, ...others } = data.settings.stateTaxRates ?? {};
      setOtherStateRates(formatStateTaxRates(others));
      flash("Store settings saved.");
    } catch {
      setError("Network error while saving settings.");
    } finally {
      setSaving(false);
    }
  }

  const unreadCount = inquiries.filter((i) => !i.read).length;
  const availableCount = watches.filter((w) => w.status === "AVAILABLE").length;
  const openOrders = orders.filter(
    (o) => o.status === "AWAITING_PAYMENT" || o.status === "UNDER_REVIEW"
  ).length;
  const collectedUsd = orders.reduce((sum, o) => sum + (o.amountCollectedUsd || 0), 0);

  const tabs: { id: Tab; label: string; icon: typeof WatchIcon; badge?: string }[] = [
    { id: "watches", label: "Watches", icon: WatchIcon, badge: String(watches.length) },
    { id: "orders", label: "Orders & Invoices", icon: ShoppingBag, badge: String(orders.length) },
    {
      id: "inquiries",
      label: "Inquiries",
      icon: MessageSquare,
      badge: unreadCount > 0 ? `${unreadCount} new` : String(inquiries.length),
    },
    { id: "settings", label: "Store Settings", icon: Settings },
  ];

  const stats = [
    { label: "Available Pieces", value: `${availableCount} / ${watches.length}`, tab: "watches" as Tab },
    { label: "Open Reservations", value: String(openOrders), tab: "orders" as Tab },
    { label: "Collected (USD)", value: formatUsd(collectedUsd), tab: "orders" as Tab },
    { label: "Unread Inquiries", value: String(unreadCount), tab: "inquiries" as Tab },
  ];

  return (
    <div
      className="min-h-screen text-ivory"
      style={{
        background: "radial-gradient(ellipse at 50% 0%, #ffffff 0%, #f7f4ee 45%, #efeae0 100%)",
      }}
    >
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-black/10 bg-obsidian-deep/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:gap-4 sm:px-8">
          <Link href="/" className="flex min-w-0 items-center gap-3">
            <BrandMark className="h-6 w-6 shrink-0" />
            <span className="min-w-0">
              <span className="block font-serif text-sm tracking-[0.2em] text-ivory sm:text-base">
                NORTHCREST <span className="text-gold">ADMIN</span>
              </span>
              <span className="block truncate text-[11px] text-ivory-soft/80">{adminEmail}</span>
            </span>
          </Link>
          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/"
              target="_blank"
              aria-label="View store (opens in a new tab)"
              className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap border border-black/15 px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] text-ivory-soft transition-colors hover:border-gold hover:text-gold"
            >
              <span className="hidden sm:inline">View Store</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Sign out"
              className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap border border-black/15 px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] text-ivory-soft transition-colors hover:border-red-400 hover:text-red-700"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
        <div className="boutique-hairline h-px" aria-hidden="true" />
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-8 sm:py-10">
        {/* Overview */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {stats.map((s) => (
            <button
              key={s.label}
              type="button"
              onClick={() => setTab(s.tab)}
              className="group relative overflow-hidden border border-black/10 bg-obsidian-light/80 p-4 text-left transition-colors hover:border-gold/40 sm:p-5"
            >
              <span aria-hidden="true" className="pointer-events-none absolute left-2 top-2 h-2.5 w-2.5 border-l border-t border-gold/40" />
              <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-ivory-soft">
                {s.label}
              </span>
              <span className="[font-variant-numeric:lining-nums_tabular-nums] mt-2 block font-serif text-2xl text-ivory transition-colors group-hover:text-gold sm:text-3xl">
                {s.value}
              </span>
            </button>
          ))}
        </div>

        {/* Tabs */}
        <div
          role="tablist"
          aria-label="Admin sections"
          className="no-scrollbar -mx-4 mt-8 flex gap-1 overflow-x-auto whitespace-nowrap border-b border-black/10 px-4 sm:mx-0 sm:px-0"
        >
          {tabs.map(({ id, label, icon: Icon, badge }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(id)}
                className={`relative inline-flex min-h-[48px] shrink-0 items-center gap-2 px-4 text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
                  active ? "text-gold" : "text-ivory-soft hover:text-ivory"
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
                {badge && (
                  <span
                    className={`[font-variant-numeric:lining-nums_tabular-nums] px-1.5 py-0.5 text-[10px] ${
                      id === "inquiries" && unreadCount > 0
                        ? "bg-gold text-obsidian"
                        : "bg-black/10 text-ivory-soft"
                    }`}
                  >
                    {badge}
                  </span>
                )}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-3 -bottom-px h-0.5 bg-gold transition-opacity ${
                    active ? "opacity-100" : "opacity-0"
                  }`}
                />
              </button>
            );
          })}
        </div>

        {notice && (
          <div
            role="status"
            aria-live="polite"
            className="mt-5 flex items-center gap-2 border-l-2 border-emerald-400 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
          >
            <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
            {notice}
          </div>
        )}
        {error && (
          <div
            role="alert"
            aria-live="polite"
            className="mt-5 border-l-2 border-red-400 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {error}
          </div>
        )}

        {/* WATCHES TAB */}
        {tab === "watches" && (
          <section className="mt-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <SectionTitle eyebrow="Catalog" title="Inventory Management" />
              <button type="button" onClick={startNewWatch} className={BTN_GOLD}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add Watch
              </button>
            </div>

            {editingWatch && (
              <form
                onSubmit={handleSaveWatch}
                className="relative mt-6 space-y-5 border border-gold/35 bg-obsidian-light p-4 shadow-gold-soft sm:p-7"
              >
                <div className="boutique-hairline absolute inset-x-0 top-0 h-px" aria-hidden="true" />
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-serif text-xl text-ivory sm:text-2xl">
                    {editingWatch.id ? "Edit Timepiece" : "Add New Timepiece"}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setEditingWatch(null)}
                    className="inline-flex min-h-[40px] items-center text-xs uppercase tracking-[0.14em] text-ivory-soft hover:text-gold"
                  >
                    Cancel
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <label className={LABEL}>Brand *</label>
                    <input
                      required
                      value={editingWatch.brand}
                      onChange={(e) => setEditingWatch({ ...editingWatch, brand: e.target.value })}
                      className={INPUT}
                      placeholder="Rolex"
                    />
                  </div>
                  <div>
                    <label className={LABEL}>Model *</label>
                    <input
                      required
                      value={editingWatch.model}
                      onChange={(e) => setEditingWatch({ ...editingWatch, model: e.target.value })}
                      className={INPUT}
                      placeholder="GMT-Master II"
                    />
                  </div>
                  <div>
                    <label className={LABEL}>Nickname</label>
                    <input
                      value={editingWatch.nickname}
                      onChange={(e) =>
                        setEditingWatch({ ...editingWatch, nickname: e.target.value })
                      }
                      className={INPUT}
                      placeholder="Batgirl"
                    />
                  </div>
                  <div>
                    <label className={LABEL}>
                      Reference *
                    </label>
                    <input
                      required
                      value={editingWatch.reference}
                      onChange={(e) =>
                        setEditingWatch({ ...editingWatch, reference: e.target.value })
                      }
                      className={INPUT}
                      placeholder="126710BLNR"
                    />
                  </div>
                  <div>
                    <label className={LABEL}>
                      Price (USD) *
                    </label>
                    <input
                      required
                      type="number"
                      min="1"
                      step="1"
                      value={editingWatch.priceUsd}
                      onChange={(e) =>
                        setEditingWatch({ ...editingWatch, priceUsd: e.target.value })
                      }
                      className={INPUT}
                      placeholder="19000"
                    />
                  </div>
                  <div>
                    <label className={LABEL}>
                      Availability
                    </label>
                    <select
                      value={editingWatch.status}
                      onChange={(e) =>
                        setEditingWatch({
                          ...editingWatch,
                          status: e.target.value as WatchStatus,
                        })
                      }
                      className={INPUT}
                    >
                      <option value="AVAILABLE">Available</option>
                      <option value="RESERVED">Reserved</option>
                      <option value="SOLD">Sold</option>
                    </select>
                  </div>
                  <div>
                    <label className={LABEL}>Case</label>
                    <input
                      value={editingWatch.caseMaterial}
                      onChange={(e) =>
                        setEditingWatch({ ...editingWatch, caseMaterial: e.target.value })
                      }
                      className={INPUT}
                      placeholder="40 mm Oystersteel"
                    />
                  </div>
                  <div>
                    <label className={LABEL}>Bezel</label>
                    <input
                      value={editingWatch.bezel}
                      onChange={(e) => setEditingWatch({ ...editingWatch, bezel: e.target.value })}
                      className={INPUT}
                      placeholder="Black and blue ceramic"
                    />
                  </div>
                  <div>
                    <label className={LABEL}>Bracelet</label>
                    <input
                      value={editingWatch.bracelet}
                      onChange={(e) =>
                        setEditingWatch({ ...editingWatch, bracelet: e.target.value })
                      }
                      className={INPUT}
                      placeholder="Jubilee"
                    />
                  </div>
                  <div>
                    <label className={LABEL}>Condition</label>
                    <input
                      value={editingWatch.condition}
                      onChange={(e) =>
                        setEditingWatch({ ...editingWatch, condition: e.target.value })
                      }
                      className={INPUT}
                    />
                  </div>
                  <div>
                    <label className={LABEL}>
                      Card Date
                    </label>
                    <input
                      value={editingWatch.cardDate}
                      onChange={(e) =>
                        setEditingWatch({ ...editingWatch, cardDate: e.target.value })
                      }
                      className={INPUT}
                      placeholder="July 28, 2025"
                    />
                  </div>
                  <div>
                    <label className={LABEL}>
                      Box &amp; Papers
                    </label>
                    <input
                      value={editingWatch.accessories}
                      onChange={(e) =>
                        setEditingWatch({ ...editingWatch, accessories: e.target.value })
                      }
                      className={INPUT}
                    />
                  </div>
                </div>

                <div>
                  <label className={LABEL}>
                    Short Headline Description
                  </label>
                  <input
                    value={editingWatch.shortDescription}
                    onChange={(e) =>
                      setEditingWatch({ ...editingWatch, shortDescription: e.target.value })
                    }
                    className={INPUT}
                  />
                </div>

                <div>
                  <label className={LABEL}>
                    Full Description
                  </label>
                  <textarea
                    rows={3}
                    value={editingWatch.description}
                    onChange={(e) =>
                      setEditingWatch({ ...editingWatch, description: e.target.value })
                    }
                    className={INPUT}
                  />
                </div>

                <label className="flex min-h-[44px] items-center gap-3 border border-black/10 bg-obsidian-deep/50 px-3.5 text-sm text-ivory">
                  <input
                    type="checkbox"
                    checked={editingWatch.featured}
                    onChange={(e) =>
                      setEditingWatch({ ...editingWatch, featured: e.target.checked })
                    }
                    className="h-4 w-4 accent-[#dfba83]"
                  />
                  Feature this timepiece on the homepage hero
                </label>

                <label className="flex min-h-[44px] items-center gap-3 border border-black/10 bg-obsidian-deep/50 px-3.5 text-sm text-ivory">
                  <input
                    type="checkbox"
                    checked={editingWatch.consigned}
                    onChange={(e) =>
                      setEditingWatch({ ...editingWatch, consigned: e.target.checked })
                    }
                    className="h-4 w-4 accent-[#141414]"
                  />
                  Held on consignment (owner details stay private, never on the storefront)
                </label>

                {editingWatch.consigned && (
                  <div className="grid gap-4 border border-black/10 bg-obsidian-deep/50 p-4 sm:grid-cols-2">
                    <div>
                      <label className={LABEL}>Owner Name</label>
                      <input
                        value={editingWatch.ownerName}
                        onChange={(e) => setEditingWatch({ ...editingWatch, ownerName: e.target.value })}
                        className={INPUT}
                      />
                    </div>
                    <div>
                      <label className={LABEL}>Owner Contact</label>
                      <input
                        value={editingWatch.ownerContact}
                        onChange={(e) => setEditingWatch({ ...editingWatch, ownerContact: e.target.value })}
                        className={INPUT}
                        placeholder="Phone or email"
                      />
                    </div>
                    <div>
                      <label className={LABEL}>Amount Payable to Owner (USD)</label>
                      <input
                        type="number"
                        min="0"
                        value={editingWatch.ownerPayoutUsd}
                        onChange={(e) => setEditingWatch({ ...editingWatch, ownerPayoutUsd: e.target.value })}
                        className={INPUT}
                      />
                    </div>
                    <div>
                      <label className={LABEL}>Northcrest Commission (%)</label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        step="0.1"
                        value={editingWatch.commissionPercent}
                        onChange={(e) => setEditingWatch({ ...editingWatch, commissionPercent: e.target.value })}
                        className={INPUT}
                      />
                    </div>
                    <div>
                      <label className={LABEL}>Received Date</label>
                      <input
                        type="date"
                        value={editingWatch.receivedDate}
                        onChange={(e) => setEditingWatch({ ...editingWatch, receivedDate: e.target.value })}
                        className={INPUT}
                      />
                    </div>
                    <div>
                      <label className={LABEL}>Agreement Reference</label>
                      <input
                        value={editingWatch.agreementRef}
                        onChange={(e) => setEditingWatch({ ...editingWatch, agreementRef: e.target.value })}
                        className={INPUT}
                      />
                    </div>
                  </div>
                )}

                {/* Photos */}
                <div className="border-t border-black/10 pt-5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
                    Photos ({editingWatch.images.length})
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <input
                      type="text"
                      value={newPhotoCaption}
                      onChange={(e) => setNewPhotoCaption(e.target.value)}
                      placeholder="Optional photo caption..."
                      className={`${INPUT} sm:w-72`}
                    />
                    <label className={`${BTN_GOLD_OUTLINE} w-full cursor-pointer sm:w-auto`}>
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      {uploadingPhoto ? "Uploading..." : "Upload Photo"}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handlePhotoUpload}
                        disabled={uploadingPhoto}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {editingWatch.images.length > 0 && (
                    <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
                      {editingWatch.images.map((img, idx) => (
                        <div
                          key={`${img.url}-${idx}`}
                          className="group border border-black/10 bg-obsidian-deep/70 p-2 transition-colors hover:border-gold/30"
                        >
                          <img
                            src={img.url}
                            alt={img.caption}
                            className="aspect-[4/5] w-full object-cover"
                          />
                          <input
                            value={img.caption}
                            onChange={(e) => {
                              const next = [...editingWatch.images];
                              next[idx] = { ...next[idx], caption: e.target.value };
                              setEditingWatch({ ...editingWatch, images: next });
                            }}
                            aria-label={`Caption for photo ${idx + 1}`}
                            className="mt-2 w-full border border-black/10 bg-obsidian-light px-2 py-1.5 text-xs text-ivory focus:border-gold focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setEditingWatch({
                                ...editingWatch,
                                images: editingWatch.images.filter((_, i) => i !== idx),
                              })
                            }
                            className="mt-1.5 inline-flex min-h-[32px] items-center gap-1 text-[11px] uppercase tracking-wider text-red-700 hover:text-red-800"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-3 border-t border-black/10 pt-5 sm:flex-row">
                  <button
                    type="submit"
                    disabled={saving}
                    className={BTN_GOLD}
                  >
                    {saving ? "Saving..." : "Save Timepiece"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingWatch(null)}
                    className={BTN_OUTLINE}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {watches.length === 0 && !editingWatch && (
              <EmptyState icon={WatchIcon}>
                The catalog is empty. Add the first timepiece to publish it on the storefront.
              </EmptyState>
            )}

            <div className="mt-6 grid gap-4">
              {watches.map((w) => (
                <div
                  key={w.id}
                  className={`${CARD} flex flex-col gap-4 p-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:p-5`}
                >
                  <div className="flex min-w-0 items-center gap-4">
                    {w.images[0] ? (
                      <img
                        src={w.images[0].url}
                        alt={watchDisplayName(w)}
                        className="h-24 w-[76px] shrink-0 border border-black/10 object-cover sm:h-28 sm:w-[90px]"
                      />
                    ) : (
                      <div
                        aria-hidden="true"
                        className="flex h-24 w-[76px] shrink-0 items-center justify-center border border-dashed border-black/15 bg-obsidian-deep text-center text-[9px] uppercase tracking-wider text-ivory-soft sm:h-28 sm:w-[90px]"
                      >
                        No photo
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusPill className={WATCH_STATUS_STYLE[w.status]}>{w.status}</StatusPill>
                        {w.featured && (
                          <span className="border border-gold/40 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-gold">
                            Featured
                          </span>
                        )}
                        {consignments[w.id] && (
                          <span className="border border-black/25 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-ivory">
                            Consignment
                          </span>
                        )}
                      </div>
                      <h3 className="mt-2 break-words font-serif text-lg text-ivory sm:text-xl">
                        {watchDisplayName(w)}
                      </h3>
                      <p className="mt-0.5 text-xs text-ivory-soft">
                        Ref. {w.reference} · {w.images.length} photos
                      </p>
                      {consignments[w.id] && (
                        <p className="mt-0.5 break-words text-xs text-ivory-soft">
                          Owner: {consignments[w.id].ownerName || "—"} · Payable:{" "}
                          {formatUsd(consignments[w.id].ownerPayoutUsd)} · Commission:{" "}
                          {consignments[w.id].commissionPercent}%
                        </p>
                      )}
                      <p className="[font-variant-numeric:lining-nums_tabular-nums] mt-1.5 font-serif text-lg text-gold">
                        {formatUsd(w.priceUsd)} <span className="font-sans text-[10px] tracking-[0.14em] text-ivory-soft">USD</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      aria-label={`Availability for ${watchDisplayName(w)}`}
                      value={w.status}
                      onChange={(e) => handleQuickStatus(w.id, e.target.value as WatchStatus)}
                      className="min-h-[44px] min-w-0 flex-1 border border-black/15 bg-obsidian-deep/70 px-3 py-1.5 text-xs uppercase tracking-wider text-ivory focus:border-gold focus:outline-none sm:flex-none"
                    >
                      <option value="AVAILABLE">Available</option>
                      <option value="RESERVED">Reserved</option>
                      <option value="SOLD">Sold</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => startEditWatch(w)}
                      className={BTN_OUTLINE}
                    >
                      <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteWatch(w.id)}
                      aria-label={`Remove ${watchDisplayName(w)}`}
                      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center border border-black/15 text-red-700 transition-colors hover:border-red-400 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ORDERS TAB */}
        {tab === "orders" && (
          <section className="mt-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <SectionTitle eyebrow="Sales" title="Orders & Invoices" />
              <a href="/api/admin/reports/sales-csv" className={BTN_GOLD_OUTLINE}>
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Export Sales &amp; Tax CSV
              </a>
            </div>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ivory-soft">
              Marking an order as Paid marks the watch as Sold and issues the invoice number;
              Shipped requires Paid first. Refunded or Expired releases the watch back to
              Available. Unpaid reservations expire automatically (48 h wire, 24 h card preview).
            </p>

            {orders.length === 0 ? (
              <EmptyState icon={ShoppingBag}>
                No orders yet. Test the checkout flow from any watch page to generate a reservation
                and PDF invoice.
              </EmptyState>
            ) : (
              <div className="mt-6 space-y-4">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className={`${CARD} p-4 sm:p-6`}
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between">
                      <div className="min-w-0">
                        <div className="mb-2">
                          <StatusPill className={ORDER_STATUS_STYLE[order.status]}>
                            {ORDER_STATUS_LABEL[order.status]}
                          </StatusPill>
                        </div>
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold">
                          {order.orderNumber}
                          {order.invoiceNumber ? ` · ${order.invoiceNumber}` : ""} ·{" "}
                          {order.createdAt.slice(0, 10)}
                        </p>
                        <h3 className="mt-1 break-words font-serif text-xl text-ivory sm:text-2xl">
                          {order.watchTitle}{" "}
                          <span className="font-sans text-sm text-ivory-soft">
                            (Ref. {order.watchReference})
                          </span>
                        </h3>
                        <p className="mt-1 break-words text-sm text-ivory-soft">
                          Buyer: <strong className="text-ivory">{order.buyerName}</strong> ·{" "}
                          {order.buyerEmail} · {order.buyerPhone}
                        </p>
                        <p className="break-words text-xs text-ivory-soft/80">
                          Ship to: {order.shippingAddress}, {order.shippingCity},{" "}
                          {order.shippingState} {order.shippingZip}, {order.shippingCountry}
                        </p>
                        <p className="break-words text-xs text-ivory-soft/80">
                          Tax: {formatUsd(order.taxUsd, true)}
                          {order.taxRule ? ` · ${order.taxRule}` : ` · ${order.taxRatePercent}%`}
                          {order.resaleCertificate && (
                            <>
                              {" "}· Resale cert.{" "}
                              <strong className="text-amber-800">{order.resaleCertificate}</strong>{" "}
                              (verify before shipping)
                            </>
                          )}
                        </p>
                        {order.stripePaymentIntentId && (
                          <p className="break-all text-xs text-ivory-soft/80">
                            Stripe: {order.stripePaymentIntentId}
                            {order.stripeStatus ? ` · ${order.stripeStatus}` : ""}
                          </p>
                        )}
                      </div>

                      <div className="sm:text-right">
                        <p className="[font-variant-numeric:lining-nums_tabular-nums] font-serif text-2xl text-ivory sm:text-3xl">
                          {formatUsd(order.totalUsd, true)}{" "}
                          <span className="font-sans text-[10px] tracking-[0.14em] text-ivory-soft">USD</span>
                        </p>
                        <p className="text-xs text-ivory-soft">
                          Collected: {formatUsd(order.amountCollectedUsd, true)}
                        </p>
                        {order.reservedUntil &&
                          (order.status === "AWAITING_PAYMENT" ||
                            order.status === "UNDER_REVIEW") && (
                            <p className="text-xs text-ivory-soft">
                              Reserved until {order.reservedUntil.slice(0, 16).replace("T", " ")} UTC
                            </p>
                          )}
                        <a
                          href={`/api/orders/${order.id}/invoice`}
                          className={`${BTN_GOLD_OUTLINE} mt-3`}
                        >
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          {order.status === "REFUNDED"
                            ? "Download Credit Note PDF"
                            : order.invoiceNumber
                            ? "Download Invoice PDF"
                            : "Download Pro Forma PDF"}
                        </a>
                      </div>
                    </div>

                    {order.stripePaymentIntentId && order.status === "UNDER_REVIEW" && (
                      <div className="mt-5 flex flex-col gap-2 border-l-2 border-gold bg-gold/5 p-3 sm:flex-row sm:items-center sm:p-4">
                        <p className="text-xs text-ivory-soft sm:flex-1">
                          Card authorized and on hold. Review the buyer, then capture or release
                          before the authorization expires (~7 days).
                        </p>
                        <button
                          type="button"
                          disabled={busyOrderId === order.id}
                          onClick={() => handleStripeAction(order, "capture")}
                          className={BTN_GOLD}
                        >
                          Capture Card Payment
                        </button>
                        <button
                          type="button"
                          disabled={busyOrderId === order.id}
                          onClick={() => handleStripeAction(order, "cancel")}
                          className="min-h-[44px] border border-red-500/60 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-red-800 transition-colors hover:bg-red-50 disabled:opacity-60"
                        >
                          Release Hold / Cancel
                        </button>
                      </div>
                    )}

                    <div className="mt-5 flex flex-col gap-3 border-t border-black/10 pt-5 sm:flex-row sm:flex-wrap sm:items-end">
                      <div>
                        <label className={LABEL}>
                          Order Status
                        </label>
                        <select
                          value={order.status}
                          onChange={(e) =>
                            handleOrderUpdate(order, e.target.value as OrderStatus)
                          }
                          className={`${INPUT} uppercase tracking-wider sm:w-auto`}
                        >
                          <option value="AWAITING_PAYMENT">Awaiting Payment</option>
                          <option value="UNDER_REVIEW">Under Review</option>
                          <option value="PAID">Paid</option>
                          <option value="SHIPPED">Shipped</option>
                          <option value="REFUNDED">Refunded</option>
                          <option value="EXPIRED">Expired</option>
                        </select>
                      </div>

                      <div className="min-w-0 sm:min-w-[200px] sm:flex-1">
                        <label className={LABEL}>
                          Tracking Number
                        </label>
                        <input
                          type="text"
                          value={trackingDrafts[order.id] ?? order.trackingNumber ?? ""}
                          onChange={(e) =>
                            setTrackingDrafts({
                              ...trackingDrafts,
                              [order.id]: e.target.value,
                            })
                          }
                          placeholder="e.g. FedEx 7946 1234 5678"
                          className={INPUT}
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          handleOrderUpdate(
                            order,
                            order.status,
                            trackingDrafts[order.id] ?? order.trackingNumber ?? ""
                          )
                        }
                        className={BTN_GOLD}
                      >
                        Save Tracking
                      </button>

                      <button
                        type="button"
                        disabled={busyOrderId === order.id}
                        onClick={() => handleResendEmail(order)}
                        className={BTN_OUTLINE}
                      >
                        <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                        Resend Invoice Email
                      </button>
                    </div>

                    {order.emailLog && order.emailLog.length > 0 && (
                      <details className="mt-3 text-xs text-ivory-soft">
                        <summary className="inline-flex min-h-[36px] cursor-pointer select-none items-center uppercase tracking-[0.14em] hover:text-gold">
                          Email log ({order.emailLog.length})
                        </summary>
                        <ul className="mt-2 space-y-1">
                          {order.emailLog.map((entry, i) => (
                            <li key={`${entry.at}-${i}`} className="break-words">
                              {entry.at.slice(0, 16).replace("T", " ")} UTC · {entry.type} ·{" "}
                              {entry.to} ·{" "}
                              <span
                                className={
                                  entry.status === "sent"
                                    ? "text-emerald-700"
                                    : entry.status === "failed"
                                    ? "text-red-700"
                                    : "text-amber-800"
                                }
                              >
                                {entry.status}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </details>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* INQUIRIES TAB */}
        {tab === "inquiries" && (
          <section className="mt-8">
            <SectionTitle eyebrow="Concierge" title="Client Inquiries" />
            {inquiries.length === 0 ? (
              <EmptyState icon={MessageSquare}>No inquiries received yet.</EmptyState>
            ) : (
              <div className="mt-6 space-y-3">
                {inquiries.map((inq) => (
                  <div
                    key={inq.id}
                    className={`relative border p-4 transition-colors sm:p-5 ${
                      inq.read
                        ? "border-black/10 bg-obsidian-light/60"
                        : "border-gold/40 border-l-2 border-l-gold bg-obsidian-light shadow-gold-soft"
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="break-words text-sm font-semibold text-ivory">
                          {!inq.read && (
                            <span className="mr-2 inline-block bg-gold px-1.5 py-0.5 align-middle text-[9px] font-bold uppercase tracking-[0.14em] text-obsidian">
                              New
                            </span>
                          )}
                          <span className="mr-2 inline-block border border-black/20 px-1.5 py-0.5 align-middle text-[9px] font-semibold uppercase tracking-[0.14em] text-ivory-soft">
                            {INQUIRY_TYPE_LABEL[inq.type ?? "GENERAL"]}
                          </span>
                          {inq.name}{" "}
                          <span className="font-normal text-ivory-soft">
                            · {inq.email}
                            {inq.phone ? ` · ${inq.phone}` : ""}
                          </span>
                        </p>
                        {inq.watchTitle && (
                          <p className="mt-1 text-xs uppercase tracking-wider text-gold">
                            Regarding: {inq.watchTitle}
                            {inq.watchReference ? ` (Ref. ${inq.watchReference})` : ""}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-ivory-soft">
                          {inq.createdAt.slice(0, 16).replace("T", " ")}
                        </span>
                        {!inq.read && (
                          <button
                            type="button"
                            onClick={() => handleMarkRead(inq.id)}
                            className="inline-flex min-h-[40px] items-center gap-1 border border-gold/50 px-3 py-1 text-[11px] uppercase tracking-[0.14em] text-gold transition-colors hover:bg-gold hover:text-obsidian"
                          >
                            <Check className="h-3 w-3" aria-hidden="true" />
                            Mark Read
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="mt-3 whitespace-pre-wrap break-words border-t border-black/5 pt-3 text-sm leading-relaxed text-ivory-soft">
                      {inq.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* SETTINGS TAB */}
        {tab === "settings" && (
          <section className="mt-8 max-w-3xl">
            <SectionTitle eyebrow="Configuration" title="Store & Legal Settings" />
            <p className="mt-3 text-sm leading-relaxed text-ivory-soft">
              Update official contact channels, Northcrest Trading LLC details, insured shipping,
              and Florida sales tax once validated with your CPA.
            </p>

            <form
              onSubmit={handleSaveSettings}
              className="relative mt-6 space-y-6 border border-black/10 bg-obsidian-light p-4 shadow-boutique sm:p-7"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL}>Store Name</label>
                  <input
                    value={settings.storeName}
                    onChange={(e) => setSettings({ ...settings, storeName: e.target.value })}
                    className={INPUT}
                  />
                </div>
                <div>
                  <label className={LABEL}>
                    Legal Entity (Invoice)
                  </label>
                  <input
                    value={settings.legalEntity}
                    onChange={(e) => setSettings({ ...settings, legalEntity: e.target.value })}
                    className={INPUT}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={LABEL}>
                    LLC Address (Florida)
                  </label>
                  <input
                    value={settings.legalAddress}
                    onChange={(e) => setSettings({ ...settings, legalAddress: e.target.value })}
                    className={INPUT}
                  />
                </div>
              </div>

              <div className="border-t border-black/10 pt-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
                  Official Contact Channels (Contact Us &amp; Footer)
                </p>
                <div className="mt-3 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className={LABEL}>Email</label>
                    <input
                      type="email"
                      value={settings.email}
                      onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                      placeholder="concierge@northcrestwatches.com"
                      className={INPUT}
                    />
                  </div>
                  <div>
                    <label className={LABEL}>
                      Phone (U.S.)
                    </label>
                    <input
                      value={settings.phone}
                      onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                      placeholder="+1 (305) 555-0100"
                      className={INPUT}
                    />
                  </div>
                  <div>
                    <label className={LABEL}>
                      WhatsApp (with country code)
                    </label>
                    <input
                      value={settings.whatsapp}
                      onChange={(e) => setSettings({ ...settings, whatsapp: e.target.value })}
                      placeholder="13055550100"
                      className={INPUT}
                    />
                  </div>
                  <div>
                    <label className={LABEL}>
                      Instagram Handle
                    </label>
                    <input
                      value={settings.instagramHandle}
                      onChange={(e) =>
                        setSettings({ ...settings, instagramHandle: e.target.value })
                      }
                      placeholder="@northcrestwatches"
                      className={INPUT}
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-black/10 pt-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
                  Tax, Shipping &amp; Wire Transfer
                </p>
                <div className="mt-3 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="settings-fl-rate"
                      className={LABEL}
                    >
                      Florida Sales Tax — FL (%)
                    </label>
                    <input
                      id="settings-fl-rate"
                      type="number"
                      min="0"
                      max="20"
                      step="0.01"
                      value={floridaRate}
                      onChange={(e) => setFloridaRate(e.target.value)}
                      placeholder="Pending CPA (e.g. 6)"
                      className={INPUT}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="settings-max-card"
                      className={LABEL}
                    >
                      Max Card Ticket (USD)
                    </label>
                    <input
                      id="settings-max-card"
                      type="number"
                      min="0"
                      step="100"
                      value={settings.maxCardOrderUsd}
                      onChange={(e) =>
                        setSettings({ ...settings, maxCardOrderUsd: Number(e.target.value) || 0 })
                      }
                      className={INPUT}
                    />
                    <p className="mt-1.5 text-[11px] text-ivory-soft/80">
                      Watches priced above this are bank wire only.
                    </p>
                  </div>
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="settings-state-rates"
                      className={LABEL}
                    >
                      Other State Tax Rates (%)
                    </label>
                    <input
                      id="settings-state-rates"
                      value={otherStateRates}
                      onChange={(e) => setOtherStateRates(e.target.value)}
                      placeholder="NY:4, CA:7.25 (only states where the LLC has nexus)"
                      className={INPUT}
                    />
                    <p className="mt-1.5 text-[11px] text-ivory-soft/80">
                      States not listed are charged no sales tax unless the default below applies.
                    </p>
                  </div>
                  <div>
                    <label
                      htmlFor="settings-default-rate"
                      className={LABEL}
                    >
                      Default Rate for Other States (%)
                    </label>
                    <input
                      id="settings-default-rate"
                      type="number"
                      min="0"
                      max="20"
                      step="0.01"
                      value={settings.salesTaxRatePercent}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          salesTaxRatePercent: Number(e.target.value) || 0,
                        })
                      }
                      className={INPUT}
                    />
                  </div>
                  <label className="flex min-h-[44px] items-center gap-3 self-end border border-black/10 bg-obsidian-deep/50 px-3.5 text-xs text-ivory-soft">
                    <input
                      type="checkbox"
                      checked={settings.taxAppliesToAllStates === true}
                      onChange={(e) =>
                        setSettings({ ...settings, taxAppliesToAllStates: e.target.checked })
                      }
                      className="h-4 w-4 accent-[#dfba83]"
                    />
                    Apply default rate to all other states
                  </label>
                  <div>
                    <label className={LABEL}>
                      Insured Shipping (USD)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={settings.insuredShippingUsd}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          insuredShippingUsd: Number(e.target.value) || 0,
                        })
                      }
                      className={INPUT}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={LABEL}>
                      Sales Tax Note (shown on Invoice PDF)
                    </label>
                    <input
                      value={settings.salesTaxNote}
                      onChange={(e) => setSettings({ ...settings, salesTaxNote: e.target.value })}
                      className={INPUT}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="settings-checkout-mode"
                      className={LABEL}
                    >
                      Checkout Mode
                    </label>
                    <select
                      id="settings-checkout-mode"
                      value={settings.checkoutMode}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          checkoutMode: e.target.value as StoreSettings["checkoutMode"],
                        })
                      }
                      className={INPUT}
                    >
                      <option value="PREVIEW_AND_WIRE">Card Preview + Bank Wire (demo)</option>
                      <option value="WIRE_ONLY">Bank Wire only (public launch)</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className={LABEL}>
                      Wire Transfer Instructions Note
                    </label>
                    <textarea
                      rows={2}
                      value={settings.wireInstructionsNote}
                      onChange={(e) =>
                        setSettings({ ...settings, wireInstructionsNote: e.target.value })
                      }
                      className={INPUT}
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className={`${BTN_GOLD} w-full sm:w-auto`}
              >
                {saving ? "Saving..." : "Save Settings"}
              </button>
            </form>
          </section>
        )}
      </main>
    </div>
  );
}
