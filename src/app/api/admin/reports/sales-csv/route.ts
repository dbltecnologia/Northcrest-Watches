import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { readStore } from "@/lib/store";
import type { OrderStatus } from "@/lib/types";

const REPORTED_STATUSES: OrderStatus[] = ["PAID", "SHIPPED", "REFUNDED"];

/** Quotes a CSV cell and neutralizes spreadsheet formulas (=, +, -, @, tab, CR). */
function csvCell(value: string | number | undefined): string {
  let text = value === undefined ? "" : String(value);
  if (typeof value === "string" && /^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const store = await readStore();
  const header = [
    "Order #",
    "Invoice #",
    "Date (paid)",
    "State",
    "Subtotal USD",
    "Shipping USD",
    "Sales Tax USD",
    "Total USD",
    "Status",
    "Resale Certificate",
  ];
  const rows = store.orders
    .filter((o) => REPORTED_STATUSES.includes(o.status))
    .map((o) =>
      [
        o.orderNumber,
        o.invoiceNumber ?? "",
        (o.statusHistory?.find((e) => e.status === "PAID")?.at ?? o.createdAt).slice(0, 10),
        o.shippingState,
        o.subtotalUsd.toFixed(2),
        o.shippingUsd.toFixed(2),
        o.taxUsd.toFixed(2),
        o.totalUsd.toFixed(2),
        o.status,
        o.resaleCertificate ?? "",
      ]
        .map(csvCell)
        .join(",")
    );

  const csv = [header.map(csvCell).join(","), ...rows].join("\r\n") + "\r\n";
  const date = new Date().toISOString().slice(0, 10);
  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="northcrest-sales-tax-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
