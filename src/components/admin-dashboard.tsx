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
  Inquiry,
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
};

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
    setEditingWatch({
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
        }),
      });
      const data = (await res.json()) as { watch?: Watch; error?: string };
      if (!res.ok || !data.watch) {
        setError(data.error || "Unable to save watch.");
        return;
      }
      const listRes = await fetch("/api/admin/watches");
      const listData = (await listRes.json()) as { watches: Watch[] };
      setWatches(listData.watches);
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

  return (
    <div className="min-h-screen bg-obsidian text-ivory">
      {/* Top Bar */}
      <header className="border-b border-white/15 bg-[#081014]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:gap-4 sm:px-8 sm:py-4">
          <div className="min-w-0">
            <Link href="/" className="font-serif text-base tracking-[0.18em] text-ivory">
              NORTHCREST <span className="text-gold">ADMIN</span>
            </Link>
            <p className="truncate text-xs text-ivory-soft">{adminEmail}</p>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/"
              target="_blank"
              className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap border border-white/20 px-3 py-1.5 text-xs uppercase tracking-wider text-ivory-soft hover:border-gold hover:text-gold"
            >
              View Store <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap border border-white/20 px-3 py-1.5 text-xs uppercase tracking-wider text-ivory-soft hover:border-red-400 hover:text-red-300"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-8 sm:py-8">
        {/* Tabs */}
        <div
          className="-mx-4 flex gap-2 overflow-x-auto whitespace-nowrap border-b border-white/15 px-4 pb-4 sm:mx-0 sm:flex-wrap sm:px-0"
        >
          <button
            type="button"
            onClick={() => setTab("watches")}
            className={`inline-flex min-h-[40px] shrink-0 items-center gap-2 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] ${
              tab === "watches"
                ? "bg-gold text-obsidian"
                : "border border-white/15 bg-obsidian-light text-ivory-soft hover:text-ivory"
            }`}
          >
            <WatchIcon className="h-4 w-4" aria-hidden="true" />
            Watches ({watches.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("orders")}
            className={`inline-flex min-h-[40px] shrink-0 items-center gap-2 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] ${
              tab === "orders"
                ? "bg-gold text-obsidian"
                : "border border-white/15 bg-obsidian-light text-ivory-soft hover:text-ivory"
            }`}
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            Orders &amp; Invoices ({orders.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("inquiries")}
            className={`inline-flex min-h-[40px] shrink-0 items-center gap-2 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] ${
              tab === "inquiries"
                ? "bg-gold text-obsidian"
                : "border border-white/15 bg-obsidian-light text-ivory-soft hover:text-ivory"
            }`}
          >
            <MessageSquare className="h-4 w-4" aria-hidden="true" />
            Inquiries ({inquiries.length}
            {unreadCount > 0 ? ` · ${unreadCount} new` : ""})
          </button>
          <button
            type="button"
            onClick={() => setTab("settings")}
            className={`inline-flex min-h-[40px] shrink-0 items-center gap-2 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] ${
              tab === "settings"
                ? "bg-gold text-obsidian"
                : "border border-white/15 bg-obsidian-light text-ivory-soft hover:text-ivory"
            }`}
          >
            <Settings className="h-4 w-4" aria-hidden="true" />
            Store Settings
          </button>
        </div>

        {notice && (
          <div
            role="status"
            aria-live="polite"
            className="mt-5 border border-emerald-400/40 bg-emerald-950/40 px-4 py-3 text-sm text-emerald-200"
          >
            {notice}
          </div>
        )}
        {error && (
          <div
            role="alert"
            aria-live="polite"
            className="mt-5 border border-red-400/50 bg-red-950/40 px-4 py-3 text-sm text-red-200"
          >
            {error}
          </div>
        )}

        {/* WATCHES TAB */}
        {tab === "watches" && (
          <section className="mt-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h1 className="font-serif text-2xl text-ivory sm:text-3xl">Inventory Management</h1>
              <button
                type="button"
                onClick={startNewWatch}
                className="inline-flex items-center gap-2 bg-gold px-4 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-obsidian hover:bg-gold-bright"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add Watch
              </button>
            </div>

            {editingWatch && (
              <form
                onSubmit={handleSaveWatch}
                className="mt-6 space-y-5 border border-gold/40 bg-obsidian-light p-4 sm:p-6"
              >
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-serif text-xl text-ivory sm:text-2xl">
                    {editingWatch.id ? "Edit Timepiece" : "Add New Timepiece"}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setEditingWatch(null)}
                    className="text-xs uppercase tracking-wider text-ivory-soft hover:text-ivory"
                  >
                    Cancel
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs uppercase text-ivory-soft">Brand *</label>
                    <input
                      required
                      value={editingWatch.brand}
                      onChange={(e) => setEditingWatch({ ...editingWatch, brand: e.target.value })}
                      className="w-full border border-white/20 bg-obsidian px-3 py-2 text-sm text-ivory"
                      placeholder="Rolex"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs uppercase text-ivory-soft">Model *</label>
                    <input
                      required
                      value={editingWatch.model}
                      onChange={(e) => setEditingWatch({ ...editingWatch, model: e.target.value })}
                      className="w-full border border-white/20 bg-obsidian px-3 py-2 text-sm text-ivory"
                      placeholder="GMT-Master II"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs uppercase text-ivory-soft">Nickname</label>
                    <input
                      value={editingWatch.nickname}
                      onChange={(e) =>
                        setEditingWatch({ ...editingWatch, nickname: e.target.value })
                      }
                      className="w-full border border-white/20 bg-obsidian px-3 py-2 text-sm text-ivory"
                      placeholder="Batgirl"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs uppercase text-ivory-soft">
                      Reference *
                    </label>
                    <input
                      required
                      value={editingWatch.reference}
                      onChange={(e) =>
                        setEditingWatch({ ...editingWatch, reference: e.target.value })
                      }
                      className="w-full border border-white/20 bg-obsidian px-3 py-2 text-sm text-ivory"
                      placeholder="126710BLNR"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs uppercase text-ivory-soft">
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
                      className="w-full border border-white/20 bg-obsidian px-3 py-2 text-sm text-ivory"
                      placeholder="19000"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs uppercase text-ivory-soft">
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
                      className="w-full border border-white/20 bg-obsidian px-3 py-2 text-sm text-ivory"
                    >
                      <option value="AVAILABLE">Available</option>
                      <option value="RESERVED">Reserved</option>
                      <option value="SOLD">Sold</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs uppercase text-ivory-soft">Case</label>
                    <input
                      value={editingWatch.caseMaterial}
                      onChange={(e) =>
                        setEditingWatch({ ...editingWatch, caseMaterial: e.target.value })
                      }
                      className="w-full border border-white/20 bg-obsidian px-3 py-2 text-sm text-ivory"
                      placeholder="40 mm Oystersteel"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs uppercase text-ivory-soft">Bezel</label>
                    <input
                      value={editingWatch.bezel}
                      onChange={(e) => setEditingWatch({ ...editingWatch, bezel: e.target.value })}
                      className="w-full border border-white/20 bg-obsidian px-3 py-2 text-sm text-ivory"
                      placeholder="Black and blue ceramic"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs uppercase text-ivory-soft">Bracelet</label>
                    <input
                      value={editingWatch.bracelet}
                      onChange={(e) =>
                        setEditingWatch({ ...editingWatch, bracelet: e.target.value })
                      }
                      className="w-full border border-white/20 bg-obsidian px-3 py-2 text-sm text-ivory"
                      placeholder="Jubilee"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs uppercase text-ivory-soft">Condition</label>
                    <input
                      value={editingWatch.condition}
                      onChange={(e) =>
                        setEditingWatch({ ...editingWatch, condition: e.target.value })
                      }
                      className="w-full border border-white/20 bg-obsidian px-3 py-2 text-sm text-ivory"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs uppercase text-ivory-soft">
                      Card Date
                    </label>
                    <input
                      value={editingWatch.cardDate}
                      onChange={(e) =>
                        setEditingWatch({ ...editingWatch, cardDate: e.target.value })
                      }
                      className="w-full border border-white/20 bg-obsidian px-3 py-2 text-sm text-ivory"
                      placeholder="July 28, 2025"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs uppercase text-ivory-soft">
                      Box &amp; Papers
                    </label>
                    <input
                      value={editingWatch.accessories}
                      onChange={(e) =>
                        setEditingWatch({ ...editingWatch, accessories: e.target.value })
                      }
                      className="w-full border border-white/20 bg-obsidian px-3 py-2 text-sm text-ivory"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs uppercase text-ivory-soft">
                    Short Headline Description
                  </label>
                  <input
                    value={editingWatch.shortDescription}
                    onChange={(e) =>
                      setEditingWatch({ ...editingWatch, shortDescription: e.target.value })
                    }
                    className="w-full border border-white/20 bg-obsidian px-3 py-2 text-sm text-ivory"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs uppercase text-ivory-soft">
                    Full Description
                  </label>
                  <textarea
                    rows={3}
                    value={editingWatch.description}
                    onChange={(e) =>
                      setEditingWatch({ ...editingWatch, description: e.target.value })
                    }
                    className="w-full border border-white/20 bg-obsidian px-3 py-2 text-sm text-ivory"
                  />
                </div>

                <label className="flex items-center gap-2 text-sm text-ivory">
                  <input
                    type="checkbox"
                    checked={editingWatch.featured}
                    onChange={(e) =>
                      setEditingWatch({ ...editingWatch, featured: e.target.checked })
                    }
                    className="accent-[#dfba83]"
                  />
                  Feature this timepiece on the homepage hero
                </label>

                {/* Photos */}
                <div className="border-t border-white/15 pt-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-gold">
                    Photos ({editingWatch.images.length})
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <input
                      type="text"
                      value={newPhotoCaption}
                      onChange={(e) => setNewPhotoCaption(e.target.value)}
                      placeholder="Optional photo caption..."
                      className="w-full border border-white/20 bg-obsidian px-3 py-2 text-xs text-ivory sm:w-64"
                    />
                    <label className="inline-flex min-h-[40px] w-full cursor-pointer items-center justify-center gap-2 border border-gold/50 px-4 py-2 text-xs sm:w-auto font-semibold uppercase tracking-wider text-gold hover:bg-gold hover:text-obsidian">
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
                          className="border border-white/15 bg-obsidian p-2"
                        >
                          <img
                            src={img.url}
                            alt={img.caption}
                            className="aspect-square w-full object-cover"
                          />
                          <input
                            value={img.caption}
                            onChange={(e) => {
                              const next = [...editingWatch.images];
                              next[idx] = { ...next[idx], caption: e.target.value };
                              setEditingWatch({ ...editingWatch, images: next });
                            }}
                            className="mt-2 w-full border border-white/15 bg-obsidian-light px-2 py-1 text-xs text-ivory"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setEditingWatch({
                                ...editingWatch,
                                images: editingWatch.images.filter((_, i) => i !== idx),
                              })
                            }
                            className="mt-1.5 text-[11px] uppercase tracking-wider text-red-300 hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                  <button
                    type="submit"
                    disabled={saving}
                    className="min-h-[44px] bg-gold px-6 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-obsidian hover:bg-gold-bright disabled:opacity-60"
                  >
                    {saving ? "Saving..." : "Save Timepiece"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingWatch(null)}
                    className="min-h-[44px] border border-white/20 px-5 py-2.5 text-xs uppercase tracking-wider text-ivory-soft hover:text-ivory"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="mt-6 grid gap-4">
              {watches.map((w) => (
                <div
                  key={w.id}
                  className="flex flex-col gap-4 border border-white/15 bg-obsidian-light p-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    {w.images[0] ? (
                      <img
                        src={w.images[0].url}
                        alt={watchDisplayName(w)}
                        className="h-16 w-16 shrink-0 border border-white/15 object-cover"
                      />
                    ) : (
                      <div
                        aria-hidden="true"
                        className="flex h-16 w-16 shrink-0 items-center justify-center border border-white/15 bg-[#111c22] text-center text-[9px] uppercase tracking-wider text-ivory-soft"
                      >
                        No photo
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="break-words font-serif text-lg text-ivory sm:text-xl">{watchDisplayName(w)}</h3>
                        {w.featured && (
                          <span className="border border-gold/40 px-2 py-0.5 text-[10px] uppercase tracking-wider text-gold">
                            Featured
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-ivory-soft">
                        Ref. {w.reference} · {formatUsd(w.priceUsd)} USD · {w.images.length} photos
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      aria-label={`Availability for ${watchDisplayName(w)}`}
                      value={w.status}
                      onChange={(e) => handleQuickStatus(w.id, e.target.value as WatchStatus)}
                      className="min-h-[40px] min-w-0 flex-1 border border-white/20 bg-obsidian px-3 py-1.5 text-xs uppercase tracking-wider text-ivory sm:flex-none"
                    >
                      <option value="AVAILABLE">Available</option>
                      <option value="RESERVED">Reserved</option>
                      <option value="SOLD">Sold</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => startEditWatch(w)}
                      className="inline-flex min-h-[40px] items-center gap-1 border border-white/20 px-3 py-1.5 text-xs uppercase tracking-wider text-ivory hover:border-gold hover:text-gold"
                    >
                      <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteWatch(w.id)}
                      aria-label={`Remove ${watchDisplayName(w)}`}
                      className="inline-flex min-h-[40px] items-center gap-1 border border-white/15 px-3 py-1.5 text-xs uppercase tracking-wider text-red-300 hover:border-red-400"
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
          <section className="mt-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h1 className="font-serif text-2xl text-ivory sm:text-3xl">Orders &amp; Invoices</h1>
              <a
                href="/api/admin/reports/sales-csv"
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 border border-gold/50 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-gold hover:bg-gold hover:text-obsidian"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Export Sales &amp; Tax CSV
              </a>
            </div>
            <p className="mt-1 text-sm text-ivory-soft">
              Marking an order as Paid marks the watch as Sold and issues the invoice number;
              Shipped requires Paid first. Refunded or Expired releases the watch back to
              Available. Unpaid reservations expire automatically (48 h wire, 24 h card preview).
            </p>

            {orders.length === 0 ? (
              <div className="mt-6 border border-white/15 bg-obsidian-light p-8 text-center text-sm text-ivory-soft">
                No orders yet. Test the checkout flow from any watch page to generate a reservation
                and PDF invoice.
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="border border-white/15 bg-obsidian-light p-4 sm:p-5"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between">
                      <div className="min-w-0">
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
                              <strong className="text-amber-200">{order.resaleCertificate}</strong>{" "}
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
                        <p className="font-serif text-xl text-ivory sm:text-2xl">
                          {formatUsd(order.totalUsd, true)} USD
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
                          className="mt-2 inline-flex min-h-[40px] items-center gap-1.5 border border-gold/50 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-gold hover:bg-gold hover:text-obsidian"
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
                      <div className="mt-4 flex flex-col gap-2 border border-gold/30 bg-obsidian p-3 sm:flex-row sm:items-center">
                        <p className="text-xs text-ivory-soft sm:flex-1">
                          Card authorized and on hold. Review the buyer, then capture or release
                          before the authorization expires (~7 days).
                        </p>
                        <button
                          type="button"
                          disabled={busyOrderId === order.id}
                          onClick={() => handleStripeAction(order, "capture")}
                          className="min-h-[40px] bg-gold px-4 py-2 text-xs font-bold uppercase tracking-wider text-obsidian hover:bg-gold-bright disabled:opacity-60"
                        >
                          Capture Card Payment
                        </button>
                        <button
                          type="button"
                          disabled={busyOrderId === order.id}
                          onClick={() => handleStripeAction(order, "cancel")}
                          className="min-h-[40px] border border-red-400/60 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-red-200 hover:bg-red-950/50 disabled:opacity-60"
                        >
                          Release Hold / Cancel
                        </button>
                      </div>
                    )}

                    <div className="mt-4 flex flex-col gap-3 border-t border-white/10 pt-4 sm:flex-row sm:flex-wrap sm:items-end">
                      <div>
                        <label className="mb-1 block text-[11px] uppercase tracking-wider text-ivory-soft">
                          Order Status
                        </label>
                        <select
                          value={order.status}
                          onChange={(e) =>
                            handleOrderUpdate(order, e.target.value as OrderStatus)
                          }
                          className="min-h-[40px] w-full border border-white/20 bg-obsidian px-3 py-2 text-xs uppercase tracking-wider text-ivory sm:w-auto"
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
                        <label className="mb-1 block text-[11px] uppercase tracking-wider text-ivory-soft">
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
                          className="min-h-[40px] w-full border border-white/20 bg-obsidian px-3 py-2 text-xs text-ivory"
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
                        className="min-h-[40px] bg-gold px-4 py-2 text-xs font-bold uppercase tracking-wider text-obsidian hover:bg-gold-bright"
                      >
                        Save Tracking
                      </button>

                      <button
                        type="button"
                        disabled={busyOrderId === order.id}
                        onClick={() => handleResendEmail(order)}
                        className="inline-flex min-h-[40px] items-center justify-center gap-1.5 border border-white/25 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-ivory hover:border-gold hover:text-gold disabled:opacity-60"
                      >
                        <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                        Resend Invoice Email
                      </button>
                    </div>

                    {order.emailLog && order.emailLog.length > 0 && (
                      <details className="mt-3 text-xs text-ivory-soft">
                        <summary className="cursor-pointer select-none">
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
                                    ? "text-emerald-300"
                                    : entry.status === "failed"
                                    ? "text-red-300"
                                    : "text-amber-200"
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
          <section className="mt-6">
            <h1 className="font-serif text-2xl text-ivory sm:text-3xl">Client Inquiries</h1>
            {inquiries.length === 0 ? (
              <div className="mt-6 border border-white/15 bg-obsidian-light p-8 text-center text-sm text-ivory-soft">
                No inquiries received yet.
              </div>
            ) : (
              <div className="mt-6 space-y-3">
                {inquiries.map((inq) => (
                  <div
                    key={inq.id}
                    className={`border p-4 sm:p-5 ${
                      inq.read
                        ? "border-white/10 bg-obsidian-light/70"
                        : "border-gold/50 bg-obsidian-light"
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="break-words text-sm font-semibold text-ivory">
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
                            className="inline-flex items-center gap-1 border border-gold/50 px-2.5 py-1 text-[11px] uppercase tracking-wider text-gold hover:bg-gold hover:text-obsidian"
                          >
                            <Check className="h-3 w-3" aria-hidden="true" />
                            Mark Read
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="mt-3 whitespace-pre-wrap break-words text-sm text-ivory-soft">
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
          <section className="mt-6 max-w-3xl">
            <h1 className="font-serif text-2xl text-ivory sm:text-3xl">Store &amp; Legal Settings</h1>
            <p className="mt-1 text-sm text-ivory-soft">
              Update official contact channels, Northcrest Trading LLC details, insured shipping,
              and Florida sales tax once validated with your CPA.
            </p>

            <form
              onSubmit={handleSaveSettings}
              className="mt-6 space-y-5 border border-white/15 bg-obsidian-light p-4 sm:p-6"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs uppercase text-ivory-soft">Store Name</label>
                  <input
                    value={settings.storeName}
                    onChange={(e) => setSettings({ ...settings, storeName: e.target.value })}
                    className="w-full border border-white/20 bg-obsidian px-3 py-2 text-sm text-ivory"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs uppercase text-ivory-soft">
                    Legal Entity (Invoice)
                  </label>
                  <input
                    value={settings.legalEntity}
                    onChange={(e) => setSettings({ ...settings, legalEntity: e.target.value })}
                    className="w-full border border-white/20 bg-obsidian px-3 py-2 text-sm text-ivory"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs uppercase text-ivory-soft">
                    LLC Address (Florida)
                  </label>
                  <input
                    value={settings.legalAddress}
                    onChange={(e) => setSettings({ ...settings, legalAddress: e.target.value })}
                    className="w-full border border-white/20 bg-obsidian px-3 py-2 text-sm text-ivory"
                  />
                </div>
              </div>

              <div className="border-t border-white/15 pt-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-gold">
                  Official Contact Channels (Contact Us &amp; Footer)
                </p>
                <div className="mt-3 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs uppercase text-ivory-soft">Email</label>
                    <input
                      type="email"
                      value={settings.email}
                      onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                      placeholder="concierge@northcrestwatches.com"
                      className="w-full border border-white/20 bg-obsidian px-3 py-2 text-sm text-ivory"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs uppercase text-ivory-soft">
                      Phone (U.S.)
                    </label>
                    <input
                      value={settings.phone}
                      onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                      placeholder="+1 (305) 555-0100"
                      className="w-full border border-white/20 bg-obsidian px-3 py-2 text-sm text-ivory"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs uppercase text-ivory-soft">
                      WhatsApp (with country code)
                    </label>
                    <input
                      value={settings.whatsapp}
                      onChange={(e) => setSettings({ ...settings, whatsapp: e.target.value })}
                      placeholder="13055550100"
                      className="w-full border border-white/20 bg-obsidian px-3 py-2 text-sm text-ivory"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs uppercase text-ivory-soft">
                      Instagram Handle
                    </label>
                    <input
                      value={settings.instagramHandle}
                      onChange={(e) =>
                        setSettings({ ...settings, instagramHandle: e.target.value })
                      }
                      placeholder="@northcrestwatches"
                      className="w-full border border-white/20 bg-obsidian px-3 py-2 text-sm text-ivory"
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-white/15 pt-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-gold">
                  Tax, Shipping &amp; Wire Transfer
                </p>
                <div className="mt-3 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="settings-fl-rate"
                      className="mb-1 block text-xs uppercase text-ivory-soft"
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
                      className="w-full border border-white/20 bg-obsidian px-3 py-2 text-sm text-ivory"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="settings-max-card"
                      className="mb-1 block text-xs uppercase text-ivory-soft"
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
                      className="w-full border border-white/20 bg-obsidian px-3 py-2 text-sm text-ivory"
                    />
                    <p className="mt-1 text-[11px] text-ivory-soft/80">
                      Watches priced above this are bank wire only.
                    </p>
                  </div>
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="settings-state-rates"
                      className="mb-1 block text-xs uppercase text-ivory-soft"
                    >
                      Other State Tax Rates (%)
                    </label>
                    <input
                      id="settings-state-rates"
                      value={otherStateRates}
                      onChange={(e) => setOtherStateRates(e.target.value)}
                      placeholder="NY:4, CA:7.25 (only states where the LLC has nexus)"
                      className="w-full border border-white/20 bg-obsidian px-3 py-2 text-sm text-ivory"
                    />
                    <p className="mt-1 text-[11px] text-ivory-soft/80">
                      States not listed are charged no sales tax unless the default below applies.
                    </p>
                  </div>
                  <div>
                    <label
                      htmlFor="settings-default-rate"
                      className="mb-1 block text-xs uppercase text-ivory-soft"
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
                      className="w-full border border-white/20 bg-obsidian px-3 py-2 text-sm text-ivory"
                    />
                  </div>
                  <label className="flex min-h-[40px] items-center gap-2 self-end text-xs text-ivory-soft">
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
                    <label className="mb-1 block text-xs uppercase text-ivory-soft">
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
                      className="w-full border border-white/20 bg-obsidian px-3 py-2 text-sm text-ivory"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs uppercase text-ivory-soft">
                      Sales Tax Note (shown on Invoice PDF)
                    </label>
                    <input
                      value={settings.salesTaxNote}
                      onChange={(e) => setSettings({ ...settings, salesTaxNote: e.target.value })}
                      className="w-full border border-white/20 bg-obsidian px-3 py-2 text-sm text-ivory"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="settings-checkout-mode"
                      className="mb-1 block text-xs uppercase text-ivory-soft"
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
                      className="min-h-[40px] w-full border border-white/20 bg-obsidian px-3 py-2 text-sm text-ivory"
                    >
                      <option value="PREVIEW_AND_WIRE">Card Preview + Bank Wire (demo)</option>
                      <option value="WIRE_ONLY">Bank Wire only (public launch)</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs uppercase text-ivory-soft">
                      Wire Transfer Instructions Note
                    </label>
                    <textarea
                      rows={2}
                      value={settings.wireInstructionsNote}
                      onChange={(e) =>
                        setSettings({ ...settings, wireInstructionsNote: e.target.value })
                      }
                      className="w-full border border-white/20 bg-obsidian px-3 py-2 text-sm text-ivory"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="min-h-[44px] w-full bg-gold px-6 py-3 text-xs font-bold uppercase tracking-[0.14em] text-obsidian hover:bg-gold-bright disabled:opacity-60 sm:w-auto"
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
