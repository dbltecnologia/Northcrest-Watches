import { NextRequest, NextResponse } from "next/server";
import { getOrderById, getSettings } from "@/lib/store";
import { generateInvoicePdf, invoiceFileName } from "@/lib/invoice-pdf";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const order = await getOrderById(id);
  if (!order) {
    return NextResponse.json({ error: "Invoice not found." }, { status: 404 });
  }
  const settings = await getSettings();
  const pdfBytes = await generateInvoicePdf(order, settings);

  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${invoiceFileName(order)}"`,
      "Cache-Control": "no-store",
    },
  });
}
