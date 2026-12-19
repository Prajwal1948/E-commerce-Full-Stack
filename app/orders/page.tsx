import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { FileText, Package, ArrowRight } from "lucide-react";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatMoney } from "@/lib/currency";

function statusBadgeVariant(status: string) {
  switch (status) {
    case "DELIVERED":
    case "PAID":
      return "success" as const;
    case "SHIPPED":
    case "PENDING":
      return "warning" as const;
    case "CANCELLED":
    case "REFUNDED":
      return "destructive" as const;
    default:
      return "secondary" as const;
  }
}

export default async function OrdersPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callbackUrl=/orders");

  const orders = await prisma.order.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: { items: true },
  });

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Orders</h1>
          <p className="text-sm text-muted-foreground">
            Track deliveries, view status timelines, and download tax invoices.
          </p>
        </div>

        {orders.length === 0 ? (
          <Card className="p-12 text-center space-y-4">
            <Package className="mx-auto h-10 w-10 text-muted-foreground" />
            <h2 className="text-xl font-semibold">No orders yet</h2>
            <p className="text-sm text-muted-foreground">
              Once you place an order, it will appear right here.
            </p>
            <Button asChild variant="gradient">
              <Link href="/products">Start Shopping</Link>
            </Button>
          </Card>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <Card key={order.id} className="overflow-hidden">
                <CardContent className="p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-mono text-sm font-bold">
                        {order.orderNumber}
                      </span>
                      <Badge variant={statusBadgeVariant(order.status)}>
                        {order.status}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {new Date(order.createdAt).toLocaleDateString("en-IN", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </span>
                    </div>
                    <span className="text-base font-bold">
                      {formatMoney(order.total)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      {order.items.slice(0, 3).map((item) => (
                        <div
                          key={item.id}
                          className="relative h-14 w-14 overflow-hidden rounded-xl border border-border bg-muted"
                        >
                          <Image
                            src={item.productImage}
                            alt={item.productName}
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        </div>
                      ))}
                      <div className="text-sm">
                        <p className="font-medium">
                          {order.items[0]?.productName}
                          {order.items.length > 1
                            ? ` + ${order.items.length - 1} more`
                            : ""}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Payment: {order.paymentMethod} ({order.paymentStatus})
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/orders/${order.id}/invoice`}>
                          <FileText className="h-3.5 w-3.5 mr-1.5" />
                          Invoice
                        </Link>
                      </Button>
                      <Button asChild size="sm" variant="gradient">
                        <Link href={`/orders/${order.id}`}>
                          Details <ArrowRight className="h-3.5 w-3.5 ml-1" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}

