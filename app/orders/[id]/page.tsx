"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  ArrowLeft,
  CheckCircle2,
  FileText,
  Package,
  Truck,
  XCircle,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { formatMoney } from "@/lib/currency";

interface OrderDetailData {
  id: string;
  orderNumber: string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  subtotal: number;
  discount: number;
  tax: number;
  shippingCost: number;
  total: number;
  couponCode: string | null;
  shippingMethod: string;
  shippingAddress: string;
  trackingNumber: string | null;
  createdAt: string;
  items: Array<{
    id: string;
    productName: string;
    productSlug: string;
    productImage: string;
    variantLabel: string | null;
    unitPrice: number;
    quantity: number;
    totalPrice: number;
  }>;
}

const TIMELINE = ["PENDING", "PAID", "SHIPPED", "DELIVERED"];

export default function OrderDetailPage() {
  const params = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const [cancelling, setCancelling] = React.useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["order", params.id],
    queryFn: async () => {
      const res = await fetch(`/api/orders/${params.id}`);
      if (!res.ok) throw new Error("Failed to load order");
      const json = await res.json();
      return json.data as OrderDetailData;
    },
  });

  async function handleCancelOrder() {
    if (!data) return;
    setCancelling(true);
    try {
      const res = await fetch(`/api/orders/${data.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "CANCEL" }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json?.error?.message ?? "Could not cancel order");
        return;
      }
      toast.success("Order cancelled");
      await queryClient.invalidateQueries({ queryKey: ["order", params.id] });
    } finally {
      setCancelling(false);
    }
  }

  const addr = React.useMemo(() => {
    if (!data?.shippingAddress) return null;
    try {
      return JSON.parse(data.shippingAddress) as {
        fullName: string;
        phone: string;
        line1: string;
        city: string;
        state: string;
        postalCode: string;
        country: string;
      };
    } catch {
      return null;
    }
  }, [data?.shippingAddress]);

  const timelineIdx = data ? TIMELINE.indexOf(data.status) : -1;
  const canCancel = data?.status === "PENDING" || data?.status === "PAID";

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <Link
              href="/orders"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Orders
            </Link>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {data ? `Order ${data.orderNumber}` : "Order Details"}
            </h1>
          </div>

          {data && (
            <div className="flex items-center gap-2">
              <Button asChild variant="outline">
                <Link href={`/orders/${data.id}/invoice`}>
                  <FileText className="h-4 w-4 mr-1.5" />
                  Printable Invoice
                </Link>
              </Button>
              {canCancel && (
                <Button
                  variant="destructive"
                  disabled={cancelling}
                  onClick={handleCancelOrder}
                >
                  {cancelling ? "Cancelling..." : "Cancel Order"}
                </Button>
              )}
            </div>
          )}
        </div>

        {isLoading || !data ? (
          <p className="text-sm text-muted-foreground">Loading order details...</p>
        ) : (
          <div className="space-y-6">
            {/* Status Timeline */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Order Status</CardTitle>
                <Badge
                  variant={
                    data.status === "CANCELLED" || data.status === "REFUNDED"
                      ? "destructive"
                      : "success"
                  }
                >
                  {data.status}
                </Badge>
              </CardHeader>
              <CardContent>
                {data.status === "CANCELLED" || data.status === "REFUNDED" ? (
                  <div className="flex items-center gap-3 rounded-xl bg-destructive/10 p-4 text-sm text-destructive">
                    <XCircle className="h-5 w-5" />
                    <span>This order was {data.status.toLowerCase()}.</span>
                  </div>
                ) : (
                  <div className="grid grid-cols-4 gap-2 pt-2">
                    {TIMELINE.map((stage, idx) => {
                      const reached = timelineIdx >= idx;
                      return (
                        <div key={stage} className="space-y-2 text-center">
                          <div
                            className={`mx-auto flex h-9 w-9 items-center justify-center rounded-full ${
                              reached
                                ? "bg-emerald-500 text-white"
                                : "bg-muted text-muted-foreground"
                            }`}
                          >
                            {stage === "SHIPPED" ? (
                              <Truck className="h-4 w-4" />
                            ) : stage === "DELIVERED" ? (
                              <CheckCircle2 className="h-4 w-4" />
                            ) : (
                              <Package className="h-4 w-4" />
                            )}
                          </div>
                          <p
                            className={`text-xs font-semibold ${
                              reached ? "text-foreground" : "text-muted-foreground"
                            }`}
                          >
                            {stage}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
                {data.trackingNumber && (
                  <p className="mt-4 text-xs text-muted-foreground">
                    Tracking Number:{" "}
                    <span className="font-mono font-semibold text-foreground">
                      {data.trackingNumber}
                    </span>
                  </p>
                )}
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <Card className="lg:col-span-8">
                <CardHeader>
                  <CardTitle>Items ({data.items.length})</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {data.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-4 rounded-xl border border-border p-3"
                    >
                      <div className="flex items-center gap-3">
                        <div className="relative h-16 w-16 overflow-hidden rounded-lg bg-muted">
                          <Image
                            src={item.productImage}
                            alt={item.productName}
                            fill
                            sizes="64px"
                            className="object-cover"
                          />
                        </div>
                        <div>
                          <Link
                            href={`/products/${item.productSlug}`}
                            className="font-semibold text-sm hover:text-primary"
                          >
                            {item.productName}
                          </Link>
                          {item.variantLabel && (
                            <p className="text-xs text-muted-foreground">
                              {item.variantLabel}
                            </p>
                          )}
                          <p className="text-xs text-muted-foreground">
                            {formatMoney(item.unitPrice)} × {item.quantity}
                          </p>
                        </div>
                      </div>
                      <span className="font-bold text-sm">
                        {formatMoney(item.totalPrice)}
                      </span>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <div className="space-y-6 lg:col-span-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Summary</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span>{formatMoney(data.subtotal)}</span>
                    </div>
                    {data.discount > 0 && (
                      <div className="flex justify-between text-emerald-600">
                        <span>Discount</span>
                        <span>-{formatMoney(data.discount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Tax</span>
                      <span>{formatMoney(data.tax)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Shipping</span>
                      <span>
                        {data.shippingCost === 0
                          ? "Free"
                          : formatMoney(data.shippingCost)}
                      </span>
                    </div>
                    <Separator />
                    <div className="flex justify-between font-bold text-base">
                      <span>Total</span>
                      <span className="text-primary">{formatMoney(data.total)}</span>
                    </div>
                  </CardContent>
                </Card>

                {addr && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Shipping Address</CardTitle>
                    </CardHeader>
                    <CardContent className="text-sm text-muted-foreground space-y-1">
                      <p className="font-semibold text-foreground">{addr.fullName}</p>
                      <p>{addr.line1}</p>
                      <p>
                        {addr.city}, {addr.state} {addr.postalCode}
                      </p>
                      <p>{addr.phone}</p>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}

