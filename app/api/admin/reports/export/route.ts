import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-guards";
import { handleApiError } from "@/lib/api-response";

function escapeCsv(value: string | number | null | undefined): string {
  const str = String(value ?? "");
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function GET(request: NextRequest) {
  try {
    await requireAdmin();
    const sp = request.nextUrl.searchParams;
    const from = sp.get("from") ? new Date(sp.get("from")!) : undefined;
    const to = sp.get("to") ? new Date(sp.get("to")!) : undefined;
    if (to) to.setHours(23, 59, 59, 999);

    const orders = await prisma.order.findMany({
      where: {
        ...(from || to
          ? {
              createdAt: {
                ...(from ? { gte: from } : {}),
                ...(to ? { lte: to } : {}),
              },
            }
          : {}),
      },
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { name: true, email: true } },
        items: { select: { quantity: true } },
      },
    });

    const header = [
      "Order Number",
      "Date",
      "Customer Name",
      "Customer Email",
      "Status",
      "Payment Method",
      "Payment Status",
      "Items Count",
      "Subtotal (INR)",
      "Discount (INR)",
      "Tax (INR)",
      "Shipping (INR)",
      "Total (INR)",
    ].join(",");

    const rows = orders.map((o) =>
      [
        escapeCsv(o.orderNumber),
        escapeCsv(o.createdAt.toISOString()),
        escapeCsv(o.user.name),
        escapeCsv(o.user.email),
        escapeCsv(o.status),
        escapeCsv(o.paymentMethod),
        escapeCsv(o.paymentStatus),
        escapeCsv(o.items.reduce((s, i) => s + i.quantity, 0)),
        escapeCsv((o.subtotal / 100).toFixed(2)),
        escapeCsv((o.discount / 100).toFixed(2)),
        escapeCsv((o.tax / 100).toFixed(2)),
        escapeCsv((o.shippingCost / 100).toFixed(2)),
        escapeCsv((o.total / 100).toFixed(2)),
      ].join(",")
    );

    const csv = [header, ...rows].join("\n");

    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="shopora-sales-report-${new Date()
          .toISOString()
          .slice(0, 10)}.csv"`,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}

