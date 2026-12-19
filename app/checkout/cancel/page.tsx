import Link from "next/link";
import { XCircle } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function CheckoutCancelPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto flex w-full max-w-lg flex-1 items-center justify-center px-4 py-12">
        <Card className="w-full text-center shadow-lg">
          <CardContent className="p-8 space-y-5">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-rose-500/15 text-rose-600">
              <XCircle className="h-10 w-10" />
            </div>
            <h1 className="text-2xl font-bold">Payment Cancelled</h1>
            <p className="text-sm text-muted-foreground">
              No worries—your cart items are still saved so you can complete checkout anytime.
            </p>
            <div className="flex justify-center gap-3 pt-2">
              <Button asChild variant="outline">
                <Link href="/cart">Return to Cart</Link>
              </Button>
              <Button asChild variant="gradient">
                <Link href="/checkout">Try Again</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
}

