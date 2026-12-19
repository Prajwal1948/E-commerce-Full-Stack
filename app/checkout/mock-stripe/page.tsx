"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { CreditCard, Lock, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

function MockStripeForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("sessionId") ?? "";
  const orderId = searchParams.get("orderId") ?? "";

  const [cardNumber, setCardNumber] = React.useState("4242 4242 4242 4242");
  const [expiry, setExpiry] = React.useState("12/28");
  const [cvc, setCvc] = React.useState("424");
  const [loading, setLoading] = React.useState(false);

  async function handlePay(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/checkout/confirm-mock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, sessionId }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json?.error?.message ?? "Payment failed");
        return;
      }
      toast.success("Test payment authorized!");
      router.push(`/checkout/success?orderId=${encodeURIComponent(orderId)}`);
    } catch {
      toast.error("Payment processing error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12 dark:bg-zinc-950">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="space-y-1">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              <ShieldCheck className="h-3.5 w-3.5" />
              Stripe Test Mode
            </span>
            <Lock className="h-4 w-4 text-muted-foreground" />
          </div>
          <CardTitle className="text-xl pt-2">Complete Card Payment</CardTitle>
          <CardDescription>
            Local Stripe Checkout simulator (use test card 4242 4242 4242 4242).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handlePay} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="card">Card Number</Label>
              <div className="relative">
                <CreditCard className="absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="card"
                  required
                  className="pl-10 font-mono"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="expiry">Expiry</Label>
                <Input
                  id="expiry"
                  required
                  className="font-mono"
                  value={expiry}
                  onChange={(e) => setExpiry(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cvc">CVC</Label>
                <Input
                  id="cvc"
                  required
                  className="font-mono"
                  value={cvc}
                  onChange={(e) => setCvc(e.target.value)}
                />
              </div>
            </div>

            <Button type="submit" variant="gradient" className="w-full" disabled={loading}>
              {loading ? "Authorizing Payment..." : "Pay Now"}
            </Button>

            <Button asChild variant="ghost" className="w-full">
              <Link href={`/checkout/cancel?orderId=${encodeURIComponent(orderId)}`}>
                Cancel & Return
              </Link>
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export default function MockStripePage() {
  return (
    <React.Suspense fallback={<div className="py-12 text-center">Loading Stripe...</div>}>
      <MockStripeForm />
    </React.Suspense>
  );
}

