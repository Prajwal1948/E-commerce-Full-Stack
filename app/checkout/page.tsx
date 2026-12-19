"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import {
  Banknote,
  Check,
  CreditCard,
  MapPin,
  Plus,
  ShieldCheck,
  Trash2,
  Truck,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useCart } from "@/components/cart/cart-context";
import { formatMoney } from "@/lib/currency";
import { calculateOrderTotals } from "@/lib/pricing";
import { SHIPPING_METHODS, type ShippingMethodKey } from "@/lib/constants";

interface AddressItem {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

const STEPS = [
  { id: 1, label: "Address" },
  { id: 2, label: "Shipping" },
  { id: 3, label: "Payment" },
  { id: 4, label: "Review" },
];

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const couponFromUrl = searchParams.get("coupon");

  const { activeItems, appliedCoupon, applyCoupon, refreshCart } = useCart();

  const [step, setStep] = React.useState(1);
  const [addresses, setAddresses] = React.useState<AddressItem[]>([]);
  const [selectedAddressId, setSelectedAddressId] = React.useState<string>("");
  const [showAddressForm, setShowAddressForm] = React.useState(false);
  const [shippingMethod, setShippingMethod] =
    React.useState<ShippingMethodKey>("STANDARD");
  const [paymentMethod, setPaymentMethod] = React.useState<"STRIPE" | "COD">("STRIPE");
  const [notes, setNotes] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);

  const [newAddress, setNewAddress] = React.useState({
    label: "Home",
    fullName: "",
    phone: "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    postalCode: "",
    country: "India",
    isDefault: true,
  });

  const loadAddresses = React.useCallback(async () => {
    const res = await fetch("/api/addresses");
    if (res.ok) {
      const json = await res.json();
      const list: AddressItem[] = json.data ?? [];
      setAddresses(list);
      if (list.length > 0 && !selectedAddressId) {
        setSelectedAddressId(list[0].id);
      }
      if (list.length === 0) {
        setShowAddressForm(true);
      }
    }
  }, [selectedAddressId]);

  React.useEffect(() => {
    loadAddresses();
  }, [loadAddresses]);

  React.useEffect(() => {
    if (couponFromUrl && !appliedCoupon) {
      applyCoupon(couponFromUrl);
    }
  }, [couponFromUrl, appliedCoupon, applyCoupon]);

  const pricing = React.useMemo(
    () =>
      calculateOrderTotals({
        items: activeItems.map((i) => ({
          unitPrice: i.product.price + (i.variant?.priceDelta ?? 0),
          quantity: i.quantity,
        })),
        coupon: appliedCoupon
          ? {
              code: appliedCoupon.code,
              discountType: appliedCoupon.discountType,
              discountValue: appliedCoupon.discountValue,
              minOrderAmount: 0,
              isActive: true,
            }
          : null,
        shippingMethod,
      }),
    [activeItems, appliedCoupon, shippingMethod]
  );

  async function handleSaveAddress(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newAddress),
    });
    const json = await res.json();
    if (!res.ok) {
      toast.error(json?.error?.message ?? "Failed to save address");
      return;
    }
    toast.success("Address saved");
    setShowAddressForm(false);
    setSelectedAddressId(json.data.id);
    setNewAddress({
      label: "Home",
      fullName: "",
      phone: "",
      line1: "",
      line2: "",
      city: "",
      state: "",
      postalCode: "",
      country: "India",
      isDefault: false,
    });
    await loadAddresses();
  }

  async function handleDeleteAddress(id: string) {
    const res = await fetch(`/api/addresses?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      toast.success("Address deleted");
      if (selectedAddressId === id) setSelectedAddressId("");
      await loadAddresses();
    }
  }

  async function handlePlaceOrder() {
    if (!selectedAddressId) {
      toast.error("Please select or add a delivery address");
      setStep(1);
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          addressId: selectedAddressId,
          shippingMethod,
          paymentMethod,
          couponCode: appliedCoupon?.code ?? null,
          notes: notes.trim() || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json?.error?.message ?? "Checkout failed");
        return;
      }

      await refreshCart();
      const redirectUrl = json.data?.redirectUrl;
      if (redirectUrl) {
        if (redirectUrl.startsWith("http")) {
          window.location.href = redirectUrl;
        } else {
          router.push(redirectUrl);
        }
      }
    } catch {
      toast.error("Something went wrong placing your order");
    } finally {
      setSubmitting(false);
    }
  }

  const selectedAddress = addresses.find((a) => a.id === selectedAddressId);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Checkout</h1>
          <p className="text-sm text-muted-foreground">
            Complete your order securely in four quick steps.
          </p>
        </div>

        {/* Stepper */}
        <ol className="flex items-center gap-2">
          {STEPS.map((s) => {
            const active = s.id === step;
            const done = s.id < step;
            return (
              <li key={s.id} className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => s.id < step && setStep(s.id)}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? "bg-primary text-primary-foreground"
                      : done
                        ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 cursor-pointer"
                        : "bg-muted text-muted-foreground"
                  }`}
                >
                  {done ? <Check className="h-3.5 w-3.5" /> : <span>{s.id}.</span>}
                  <span>{s.label}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      {activeItems.length === 0 ? (
        <Card className="p-12 text-center space-y-4">
          <h2 className="text-xl font-semibold">Your cart is empty</h2>
          <p className="text-sm text-muted-foreground">
            Add products to your cart before proceeding to checkout.
          </p>
          <Button asChild variant="gradient">
            <Link href="/products">Browse Products</Link>
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            {/* STEP 1: ADDRESS */}
            {step === 1 && (
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-primary" />
                    1. Shipping Address
                  </CardTitle>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowAddressForm((p) => !p)}
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    {showAddressForm ? "Cancel" : "Add Address"}
                  </Button>
                </CardHeader>
                <CardContent className="space-y-4">
                  {showAddressForm && (
                    <form
                      onSubmit={handleSaveAddress}
                      className="grid grid-cols-1 gap-4 rounded-2xl border border-border bg-muted/40 p-4 sm:grid-cols-2"
                    >
                      <div className="space-y-1.5">
                        <Label htmlFor="addr-label">Label</Label>
                        <Input
                          id="addr-label"
                          required
                          value={newAddress.label}
                          onChange={(e) =>
                            setNewAddress({ ...newAddress, label: e.target.value })
                          }
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="addr-name">Full Name</Label>
                        <Input
                          id="addr-name"
                          required
                          value={newAddress.fullName}
                          onChange={(e) =>
                            setNewAddress({ ...newAddress, fullName: e.target.value })
                          }
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="addr-phone">Phone</Label>
                        <Input
                          id="addr-phone"
                          required
                          value={newAddress.phone}
                          onChange={(e) =>
                            setNewAddress({ ...newAddress, phone: e.target.value })
                          }
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="addr-pin">Postal Code</Label>
                        <Input
                          id="addr-pin"
                          required
                          value={newAddress.postalCode}
                          onChange={(e) =>
                            setNewAddress({ ...newAddress, postalCode: e.target.value })
                          }
                        />
                      </div>
                      <div className="space-y-1.5 sm:col-span-2">
                        <Label htmlFor="addr-line1">Address Line 1</Label>
                        <Input
                          id="addr-line1"
                          required
                          value={newAddress.line1}
                          onChange={(e) =>
                            setNewAddress({ ...newAddress, line1: e.target.value })
                          }
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="addr-city">City</Label>
                        <Input
                          id="addr-city"
                          required
                          value={newAddress.city}
                          onChange={(e) =>
                            setNewAddress({ ...newAddress, city: e.target.value })
                          }
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="addr-state">State</Label>
                        <Input
                          id="addr-state"
                          required
                          value={newAddress.state}
                          onChange={(e) =>
                            setNewAddress({ ...newAddress, state: e.target.value })
                          }
                        />
                      </div>
                      <div className="sm:col-span-2 flex justify-end">
                        <Button type="submit" variant="gradient">
                          Save Address
                        </Button>
                      </div>
                    </form>
                  )}

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {addresses.map((addr) => {
                      const active = addr.id === selectedAddressId;
                      return (
                        <div
                          key={addr.id}
                          onClick={() => setSelectedAddressId(addr.id)}
                          className={`relative cursor-pointer rounded-2xl border p-4 transition-all ${
                            active
                              ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                              : "border-border hover:border-primary/40"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold">
                              {addr.label}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteAddress(addr.id);
                              }}
                              aria-label="Delete address"
                              className="text-muted-foreground hover:text-destructive cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                          <p className="mt-2 font-semibold text-sm">{addr.fullName}</p>
                          <p className="text-xs text-muted-foreground">{addr.line1}</p>
                          <p className="text-xs text-muted-foreground">
                            {addr.city}, {addr.state} {addr.postalCode}
                          </p>
                          <p className="mt-1 text-xs text-muted-foreground">{addr.phone}</p>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex justify-end pt-2">
                    <Button
                      variant="gradient"
                      disabled={!selectedAddressId}
                      onClick={() => setStep(2)}
                    >
                      Continue to Shipping
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* STEP 2: SHIPPING METHOD */}
            {step === 2 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Truck className="h-5 w-5 text-primary" />
                    2. Shipping Method
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {(Object.keys(SHIPPING_METHODS) as ShippingMethodKey[]).map((key) => {
                    const m = SHIPPING_METHODS[key];
                    const active = shippingMethod === key;
                    return (
                      <div
                        key={key}
                        onClick={() => setShippingMethod(key)}
                        className={`flex cursor-pointer items-center justify-between rounded-2xl border p-4 transition-all ${
                          active
                            ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                            : "border-border hover:border-primary/40"
                        }`}
                      >
                        <div>
                          <p className="font-semibold text-sm">{m.label}</p>
                          {m.freeThresholdMinor && (
                            <p className="text-xs text-muted-foreground">
                              Free on orders over {formatMoney(m.freeThresholdMinor)}
                            </p>
                          )}
                        </div>
                        <span className="font-bold text-sm">
                          {key === "STANDARD" &&
                          pricing.subtotal - pricing.discount >= (m.freeThresholdMinor ?? Infinity)
                            ? "Free"
                            : formatMoney(m.costMinor)}
                        </span>
                      </div>
                    );
                  })}

                  <div className="flex justify-between pt-2">
                    <Button variant="outline" onClick={() => setStep(1)}>
                      Back
                    </Button>
                    <Button variant="gradient" onClick={() => setStep(3)}>
                      Continue to Payment
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* STEP 3: PAYMENT METHOD */}
            {step === 3 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5 text-primary" />
                    3. Payment Method
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div
                    onClick={() => setPaymentMethod("STRIPE")}
                    className={`flex cursor-pointer items-center justify-between rounded-2xl border p-4 transition-all ${
                      paymentMethod === "STRIPE"
                        ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                        : "border-border hover:border-primary/40"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <CreditCard className="h-5 w-5 text-primary" />
                      <div>
                        <p className="font-semibold text-sm">
                          Card / Online Payment (Stripe Checkout)
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Pay securely via Stripe test mode (Visa, Mastercard, RuPay)
                        </p>
                      </div>
                    </div>
                  </div>

                  <div
                    onClick={() => setPaymentMethod("COD")}
                    className={`flex cursor-pointer items-center justify-between rounded-2xl border p-4 transition-all ${
                      paymentMethod === "COD"
                        ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                        : "border-border hover:border-primary/40"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Banknote className="h-5 w-5 text-emerald-600" />
                      <div>
                        <p className="font-semibold text-sm">Cash on Delivery (COD)</p>
                        <p className="text-xs text-muted-foreground">
                          Pay via cash or UPI at your doorstep upon delivery
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5 pt-2">
                    <Label htmlFor="order-notes">Delivery Notes (Optional)</Label>
                    <Input
                      id="order-notes"
                      placeholder="Gate code, preferred delivery hours..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                    />
                  </div>

                  <div className="flex justify-between pt-2">
                    <Button variant="outline" onClick={() => setStep(2)}>
                      Back
                    </Button>
                    <Button variant="gradient" onClick={() => setStep(4)}>
                      Review Order
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* STEP 4: REVIEW */}
            {step === 4 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <ShieldCheck className="h-5 w-5 text-emerald-500" />
                    4. Review & Place Order
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="rounded-xl border border-border p-4 text-sm">
                      <p className="text-xs font-semibold uppercase text-muted-foreground">
                        Deliver To
                      </p>
                      {selectedAddress && (
                        <>
                          <p className="mt-1 font-semibold">{selectedAddress.fullName}</p>
                          <p className="text-muted-foreground">{selectedAddress.line1}</p>
                          <p className="text-muted-foreground">
                            {selectedAddress.city}, {selectedAddress.state}{" "}
                            {selectedAddress.postalCode}
                          </p>
                        </>
                      )}
                    </div>
                    <div className="rounded-xl border border-border p-4 text-sm">
                      <p className="text-xs font-semibold uppercase text-muted-foreground">
                        Shipping & Payment
                      </p>
                      <p className="mt-1 font-semibold">
                        {SHIPPING_METHODS[shippingMethod].label}
                      </p>
                      <p className="text-muted-foreground">
                        Payment:{" "}
                        {paymentMethod === "STRIPE"
                          ? "Stripe Card Checkout"
                          : "Cash on Delivery"}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {activeItems.map((item) => {
                      const unit = item.product.price + (item.variant?.priceDelta ?? 0);
                      return (
                        <div
                          key={item.id}
                          className="flex items-center justify-between rounded-xl border border-border p-3 text-sm"
                        >
                          <div className="flex items-center gap-3">
                            <div className="relative h-12 w-12 overflow-hidden rounded-lg bg-muted">
                              <Image
                                src={
                                  item.product.images[0]?.url ??
                                  "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=200&q=80"
                                }
                                alt={item.product.name}
                                fill
                                sizes="48px"
                                className="object-cover"
                              />
                            </div>
                            <div>
                              <p className="font-semibold">{item.product.name}</p>
                              <p className="text-xs text-muted-foreground">
                                Qty: {item.quantity}
                                {item.variant ? ` • ${item.variant.name}` : ""}
                              </p>
                            </div>
                          </div>
                          <span className="font-semibold">
                            {formatMoney(unit * item.quantity)}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex justify-between pt-2">
                    <Button variant="outline" onClick={() => setStep(3)}>
                      Back
                    </Button>
                    <Button
                      variant="gradient"
                      size="lg"
                      disabled={submitting}
                      onClick={handlePlaceOrder}
                    >
                      {submitting
                        ? "Processing..."
                        : paymentMethod === "STRIPE"
                          ? `Pay ${formatMoney(pricing.total)} with Stripe`
                          : `Place Order (${formatMoney(pricing.total)})`}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right: Summary */}
          <div className="lg:col-span-4">
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle>Order Total</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">
                    Items ({activeItems.reduce((s, i) => s + i.quantity, 0)})
                  </span>
                  <span>{formatMoney(pricing.subtotal)}</span>
                </div>
                {pricing.discount > 0 && (
                  <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                    <span>Discount ({appliedCoupon?.code})</span>
                    <span>-{formatMoney(pricing.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tax (18% GST)</span>
                  <span>{formatMoney(pricing.tax)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Shipping</span>
                  <span>
                    {pricing.shippingCost === 0
                      ? "Free"
                      : formatMoney(pricing.shippingCost)}
                  </span>
                </div>
                <Separator />
                <div className="flex justify-between text-base font-bold">
                  <span>Total</span>
                  <span className="text-xl text-primary">
                    {formatMoney(pricing.total)}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <React.Suspense
          fallback={<div className="py-12 text-center">Loading checkout...</div>}
        >
          <CheckoutContent />
        </React.Suspense>
      </main>
      <Footer />
    </div>
  );
}

