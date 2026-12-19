import Link from "next/link";
import { CheckCircle2, FileText, Package } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatMoney } from "@/lib/currency";

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string }>;
}) {
  const { orderId } = await searchParams;
  const session = await auth();

  const order =
    orderId && session?.user?.id
      ? await prisma.order.findFirst({
          where: { id: orderId, userId: session.user.id },
          include: { items: true },
        })
      : null;

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto flex w-full max-w-2xl flex-1 items-center justify-center px-4 py-12">
        <Card className="w-full text-center shadow-xl">
          <CardContent className="p-8 sm:p-10 space-y-6">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-10 w-10" />
            </div>

            <div className="space-y-2">
              <h1 className="text-2xl font-bold sm:text-3xl">
                Order Confirmed!
              </h1>
              <p className="text-sm text-muted-foreground">
                Thank you for shopping with Shopora. We&apos;ve sent your confirmation receipt.
              </p>
            </div>

            {order && (
              <div className="rounded-2xl border border-border bg-muted/40 p-5 text-left text-sm space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Order Number</span>
                  <span className="font-mono font-bold">{order.orderNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Status</span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                    {order.status}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Amount</span>
                  <span className="font-bold">{formatMoney(order.total)}</span>
                </div>
              </div>
            )}

            <div className="flex flex-wrap justify-center gap-3 pt-2">
              {order && (
                <Button asChild variant="outline">
                  <Link href={`/orders/${order.id}/invoice`}>
                    <FileText className="h-4 w-4 mr-1.5" />
                    View Invoice
                  </Link>
                </Button>
              )}
              <Button asChild variant="gradient">
                <Link href="/orders">
                  <Package className="h-4 w-4 mr-1.5" />
                  Track Orders
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
}

