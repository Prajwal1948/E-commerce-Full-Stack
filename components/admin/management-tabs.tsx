"use client";

import * as React from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ORDER_STATUSES } from "@/lib/constants";
import { formatMoney } from "@/lib/currency";

interface CategoryOption {
  id: string;
  name: string;
  slug: string;
}

export function AdminOrdersTab() {
  const queryClient = useQueryClient();
  const [q, setQ] = React.useState("");
  const [status, setStatus] = React.useState("ALL");
  const [page, setPage] = React.useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-orders", q, status, page],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
        ...(q ? { q } : {}),
        ...(status !== "ALL" ? { status } : {}),
      });
      const res = await fetch(`/api/admin/orders?${params.toString()}`);
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
  });

  async function updateOrderStatus(id: string, nextStatus: string) {
    const res = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: nextStatus }),
    });
    if (res.ok) {
      toast.success(`Order updated to ${nextStatus}`);
      queryClient.invalidateQueries({ queryKey: ["admin-orders"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
    } else {
      toast.error("Failed to update status");
    }
  }

  const orders = data?.data ?? [];
  const meta = data?.meta;

  return (
    <Card>
      <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <CardTitle>Orders Management</CardTitle>
        <div className="flex flex-wrap gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search order # or customer..."
              className="pl-9 w-56"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <Select
            value={status}
            onValueChange={(val) => {
              setStatus(val);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Statuses</SelectItem>
              {ORDER_STATUSES.map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 overflow-x-auto">
        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading orders...</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs uppercase text-muted-foreground">
                <th className="py-3 pr-4">Order #</th>
                <th className="py-3 pr-4">Customer</th>
                <th className="py-3 pr-4">Date</th>
                <th className="py-3 pr-4">Total</th>
                <th className="py-3 pr-4">Payment</th>
                <th className="py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(
                (o: {
                  id: string;
                  orderNumber: string;
                  createdAt: string;
                  total: number;
                  paymentMethod: string;
                  status: string;
                  user: { name: string | null; email: string };
                }) => (
                  <tr key={o.id} className="border-b border-border/50">
                    <td className="py-3 pr-4 font-mono font-semibold">{o.orderNumber}</td>
                    <td className="py-3 pr-4">
                      <p className="font-medium">{o.user.name}</p>
                      <p className="text-xs text-muted-foreground">{o.user.email}</p>
                    </td>
                    <td className="py-3 pr-4 text-xs text-muted-foreground">
                      {new Date(o.createdAt).toLocaleDateString("en-IN")}
                    </td>
                    <td className="py-3 pr-4 font-semibold">{formatMoney(o.total)}</td>
                    <td className="py-3 pr-4 text-xs">{o.paymentMethod}</td>
                    <td className="py-3">
                      <Select
                        value={o.status}
                        onValueChange={(val) => updateOrderStatus(o.id, val)}
                      >
                        <SelectTrigger className="h-8 w-36 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {ORDER_STATUSES.map((s) => (
                            <SelectItem key={s} value={s}>
                              {s}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>
        )}

        {meta && meta.totalPages > 1 && (
          <div className="flex items-center justify-between pt-2 text-xs text-muted-foreground">
            <span>
              Page {meta.page} of {meta.totalPages} ({meta.total} orders)
            </span>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Prev
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={page >= meta.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function AdminProductsTab({ categories }: { categories: CategoryOption[] }) {
  const queryClient = useQueryClient();
  const [q, setQ] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [dialogOpen, setDialogOpen] = React.useState(false);

  const [form, setForm] = React.useState({
    name: "",
    brand: "",
    categoryId: categories[0]?.id ?? "",
    priceInr: "1999",
    stock: "25",
    imageUrl:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
    description: "",
  });

  const { data, isLoading } = useQuery({
    queryKey: ["admin-products", q, page],
    queryFn: async () => {
      const params = new URLSearchParams({
        includeUnpublished: "true",
        page: String(page),
        limit: "10",
        sort: "newest",
        ...(q ? { q } : {}),
      });
      const res = await fetch(`/api/products?${params.toString()}`);
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
  });

  async function handleCreateProduct(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.name,
        brand: form.brand,
        categoryId: form.categoryId,
        price: Math.round(Number(form.priceInr) * 100),
        stock: Number(form.stock),
        description: form.description,
        images: [{ url: form.imageUrl, alt: form.name }],
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      toast.error(json?.error?.message ?? "Failed to create product");
      return;
    }
    toast.success("Product created!");
    setDialogOpen(false);
    setForm({
      ...form,
      name: "",
      brand: "",
      description: "",
    });
    queryClient.invalidateQueries({ queryKey: ["admin-products"] });
  }

  async function togglePublish(id: string, isPublished: boolean) {
    const res = await fetch(`/api/products/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublished }),
    });
    if (res.ok) {
      toast.success(isPublished ? "Product published" : "Product unpublished");
      queryClient.invalidateQueries({ queryKey: ["admin-products"] });
    }
  }

  async function deleteProduct(id: string) {
    const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Product deleted");
      queryClient.invalidateQueries({ queryKey: ["admin-products"] });
    }
  }

  const products = data?.data ?? [];
  const meta = data?.meta;

  return (
    <Card>
      <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <CardTitle>Products Catalog</CardTitle>
        <div className="flex flex-wrap gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search products..."
              className="pl-9 w-56"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="gradient">
                <Plus className="h-4 w-4 mr-1.5" />
                Add Product
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Product</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreateProduct} className="space-y-3">
                <div className="space-y-1">
                  <Label>Product Name</Label>
                  <Input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label>Brand</Label>
                    <Input
                      required
                      value={form.brand}
                      onChange={(e) => setForm({ ...form, brand: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Category</Label>
                    <Select
                      value={form.categoryId}
                      onValueChange={(val) => setForm({ ...form, categoryId: val })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((c) => (
                          <SelectItem key={c.id} value={c.id}>
                            {c.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label>Price (INR ₹)</Label>
                    <Input
                      type="number"
                      min="1"
                      required
                      value={form.priceInr}
                      onChange={(e) => setForm({ ...form, priceInr: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Stock</Label>
                    <Input
                      type="number"
                      min="0"
                      required
                      value={form.stock}
                      onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <Label>Image URL</Label>
                  <Input
                    type="url"
                    required
                    value={form.imageUrl}
                    onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <Label>Description</Label>
                  <Textarea
                    required
                    minLength={10}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                  />
                </div>
                <Button type="submit" variant="gradient" className="w-full">
                  Create Product
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>

      <CardContent className="space-y-4 overflow-x-auto">
        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading products...</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs uppercase text-muted-foreground">
                <th className="py-3 pr-4">Product</th>
                <th className="py-3 pr-4">Category</th>
                <th className="py-3 pr-4">Price</th>
                <th className="py-3 pr-4">Stock</th>
                <th className="py-3 pr-4">Published</th>
                <th className="py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map(
                (p: {
                  id: string;
                  name: string;
                  brand: string;
                  price: number;
                  stock: number;
                  isPublished: boolean;
                  category: { name: string };
                }) => (
                  <tr key={p.id} className="border-b border-border/50">
                    <td className="py-3 pr-4">
                      <p className="font-semibold">{p.name}</p>
                      <p className="text-xs text-muted-foreground">{p.brand}</p>
                    </td>
                    <td className="py-3 pr-4 text-xs">{p.category.name}</td>
                    <td className="py-3 pr-4 font-semibold">{formatMoney(p.price)}</td>
                    <td className="py-3 pr-4">
                      <Badge variant={p.stock <= 5 ? "warning" : "secondary"}>
                        {p.stock}
                      </Badge>
                    </td>
                    <td className="py-3 pr-4">
                      <Switch
                        checked={p.isPublished}
                        onCheckedChange={(checked) => togglePublish(p.id, checked)}
                      />
                    </td>
                    <td className="py-3">
                      <Button
                        size="icon"
                        variant="ghost"
                        className="text-destructive"
                        onClick={() => deleteProduct(p.id)}
                        aria-label={`Delete ${p.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>
        )}

        {meta && meta.totalPages > 1 && (
          <div className="flex items-center justify-between pt-2 text-xs text-muted-foreground">
            <span>
              Page {meta.page} of {meta.totalPages} ({meta.total} products)
            </span>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Prev
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={page >= meta.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function AdminCustomersTab() {
  const [q, setQ] = React.useState("");
  const [page, setPage] = React.useState(1);

  const { data } = useQuery({
    queryKey: ["admin-customers", q, page],
    queryFn: async () => {
      const res = await fetch(
        `/api/admin/customers?page=${page}&limit=10&q=${encodeURIComponent(q)}`
      );
      return res.json();
    },
  });

  const customers = data?.data ?? [];

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Customers</CardTitle>
        <Input
          placeholder="Search name or email..."
          className="w-60"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
        />
      </CardHeader>
      <CardContent className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border text-xs uppercase text-muted-foreground">
              <th className="py-3 pr-4">Name</th>
              <th className="py-3 pr-4">Email</th>
              <th className="py-3 pr-4">Orders</th>
              <th className="py-3">Lifetime Spend</th>
            </tr>
          </thead>
          <tbody>
            {customers.map(
              (c: {
                id: string;
                name: string | null;
                email: string;
                orderCount: number;
                totalSpent: number;
              }) => (
                <tr key={c.id} className="border-b border-border/50">
                  <td className="py-3 pr-4 font-medium">{c.name ?? "—"}</td>
                  <td className="py-3 pr-4 text-muted-foreground">{c.email}</td>
                  <td className="py-3 pr-4">{c.orderCount}</td>
                  <td className="py-3 font-semibold">{formatMoney(c.totalSpent)}</td>
                </tr>
              )
            )}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}

export function AdminReviewsTab() {
  const queryClient = useQueryClient();
  const [q, setQ] = React.useState("");

  const { data } = useQuery({
    queryKey: ["admin-reviews", q],
    queryFn: async () => {
      const res = await fetch(`/api/admin/reviews?q=${encodeURIComponent(q)}`);
      return res.json();
    },
  });

  async function deleteReview(id: string) {
    const res = await fetch(`/api/admin/reviews?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      toast.success("Review removed");
      queryClient.invalidateQueries({ queryKey: ["admin-reviews"] });
    }
  }

  const reviews = data?.data ?? [];

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Reviews Moderation</CardTitle>
        <Input
          placeholder="Search reviews..."
          className="w-60"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </CardHeader>
      <CardContent className="space-y-3">
        {reviews.map(
          (r: {
            id: string;
            rating: number;
            title: string;
            comment: string;
            user: { name: string | null };
            product: { name: string };
          }) => (
            <div
              key={r.id}
              className="flex items-start justify-between gap-4 rounded-xl border border-border p-4 text-sm"
            >
              <div className="space-y-1">
                <p className="font-semibold">
                  {r.title}{" "}
                  <span className="text-amber-500">({r.rating}★)</span>
                </p>
                <p className="text-xs text-muted-foreground">
                  {r.product.name} • by {r.user.name}
                </p>
                <p className="text-muted-foreground">{r.comment}</p>
              </div>
              <Button
                size="icon"
                variant="ghost"
                className="text-destructive shrink-0"
                onClick={() => deleteReview(r.id)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          )
        )}
      </CardContent>
    </Card>
  );
}

export function AdminCouponsTab() {
  const queryClient = useQueryClient();
  const [code, setCode] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [discountValue, setDiscountValue] = React.useState("15");

  const { data } = useQuery({
    queryKey: ["admin-coupons"],
    queryFn: async () => {
      const res = await fetch("/api/admin/coupons");
      return res.json();
    },
  });

  async function createCoupon(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code,
        description,
        discountType: "PERCENT",
        discountValue: Number(discountValue),
        minOrderAmount: 0,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      toast.error(json?.error?.message ?? "Failed to create coupon");
      return;
    }
    toast.success("Coupon created");
    setCode("");
    setDescription("");
    queryClient.invalidateQueries({ queryKey: ["admin-coupons"] });
  }

  async function toggleCoupon(id: string, isActive: boolean) {
    await fetch("/api/admin/coupons", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, isActive }),
    });
    queryClient.invalidateQueries({ queryKey: ["admin-coupons"] });
  }

  async function deleteCoupon(id: string) {
    await fetch(`/api/admin/coupons?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    toast.success("Coupon deleted");
    queryClient.invalidateQueries({ queryKey: ["admin-coupons"] });
  }

  const coupons = data?.data ?? [];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Coupons Management</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <form
          onSubmit={createCoupon}
          className="grid grid-cols-1 gap-3 rounded-2xl border border-border bg-muted/30 p-4 sm:grid-cols-4"
        >
          <Input
            required
            placeholder="Code (e.g. SAVE15)"
            className="uppercase"
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
          <Input
            required
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <Input
            type="number"
            min="1"
            max="90"
            required
            placeholder="Discount %"
            value={discountValue}
            onChange={(e) => setDiscountValue(e.target.value)}
          />
          <Button type="submit" variant="gradient">
            Create Coupon
          </Button>
        </form>

        <div className="space-y-2">
          {coupons.map(
            (c: {
              id: string;
              code: string;
              description: string;
              discountType: string;
              discountValue: number;
              usedCount: number;
              isActive: boolean;
            }) => (
              <div
                key={c.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-3 text-sm"
              >
                <div>
                  <p className="font-mono font-bold">{c.code}</p>
                  <p className="text-xs text-muted-foreground">
                    {c.description} • Used {c.usedCount} times
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Switch
                    checked={c.isActive}
                    onCheckedChange={(checked) => toggleCoupon(c.id, checked)}
                  />
                  <Button
                    size="icon"
                    variant="ghost"
                    className="text-destructive"
                    onClick={() => deleteCoupon(c.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )
          )}
        </div>
      </CardContent>
    </Card>
  );
}

