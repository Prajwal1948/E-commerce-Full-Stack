import { notFound } from "next/navigation";
import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { formatMoney } from "@/lib/currency";
import { PrintInvoiceButton } from "@/components/orders/print-invoice-button";

export default async function InvoicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user?.id) notFound();

  const order = await prisma.order.findFirst({
    where:
      session.user.role === "ADMIN"
        ? { id }
        : { id, userId: session.user.id },
    include: {
      items: true,
      user: { select: { name: true, email: true } },
    },
  });

  if (!order) notFound();

  const addr = JSON.parse(order.shippingAddress) as {
    fullName: string;
    phone: string;
    line1: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 px-4 py-8">
      <div className="mx-auto max-w-3xl space-y-8 rounded-2xl border border-slate-200 p-8 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">SHOPORA INVOICE</h1>
            <p className="text-sm text-slate-500">Tax Invoice & Order Receipt</p>
          </div>
          <div className="flex items-center gap-3 no-print">
            <Link
              href={`/orders/${order.id}`}
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium hover:bg-slate-50"
            >
              Back to Order
            </Link>
            <PrintInvoiceButton />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 text-sm">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase text-slate-400">Billed & Shipped To</p>
            <p className="font-semibold">{addr.fullName}</p>
            <p>{addr.line1}</p>
            <p>
              {addr.city}, {addr.state} {addr.postalCode}
            </p>
            <p>{addr.country}</p>
            <p className="text-slate-600">{addr.phone}</p>
          </div>
          <div className="space-y-1 sm:text-right">
            <p className="text-xs font-semibold uppercase text-slate-400">Invoice Details</p>
            <p>
              <span className="text-slate-500">Order #:</span>{" "}
              <span className="font-mono font-semibold">{order.orderNumber}</span>
            </p>
            <p>
              <span className="text-slate-500">Date:</span>{" "}
              {new Date(order.createdAt).toLocaleDateString("en-IN", {
                year: "numeric",
                month: "short",
                day: "numeric",
              })}
            </p>
            <p>
              <span className="text-slate-500">Payment:</span> {order.paymentMethod} (
              {order.paymentStatus})
            </p>
            <p>
              <span className="text-slate-500">Order Status:</span> {order.status}
            </p>
          </div>
        </div>

        <table className="w-full text-left text-sm border-collapse">
          <thead>
            <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
              <th className="py-3">Item</th>
              <th className="py-3 text-right">Qty</th>
              <th className="py-3 text-right">Unit Price</th>
              <th className="py-3 text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item) => (
              <tr key={item.id} className="border-b border-slate-100">
                <td className="py-3">
                  <p className="font-medium">{item.productName}</p>
                  {item.variantLabel && (
                    <p className="text-xs text-slate-500">{item.variantLabel}</p>
                  )}
                </td>
                <td className="py-3 text-right">{item.quantity}</td>
                <td className="py-3 text-right">{formatMoney(item.unitPrice)}</td>
                <td className="py-3 text-right font-semibold">
                  {formatMoney(item.totalPrice)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="ml-auto max-w-xs space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500">Subtotal</span>
            <span>{formatMoney(order.subtotal)}</span>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between text-emerald-700">
              <span>Discount ({order.couponCode})</span>
              <span>-{formatMoney(order.discount)}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-slate-500">Tax (18% GST)</span>
            <span>{formatMoney(order.tax)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Shipping</span>
            <span>
              {order.shippingCost === 0 ? "Free" : formatMoney(order.shippingCost)}
            </span>
          </div>
          <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold">
            <span>Total</span>
            <span>{formatMoney(order.total)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

