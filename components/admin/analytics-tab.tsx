"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Download,
  IndianRupee,
  Package,
  ShoppingCart,
  TrendingUp,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatMoney } from "@/lib/currency";

interface AdminStatsResponse {
  kpis: {
    totalRevenue: { value: number; changePct: number };
    orders: { value: number; changePct: number };
    customers: { value: number; newInPeriod: number; changePct: number };
    averageOrderValue: { value: number; changePct: number };
    conversionEstimate: { value: number; changePct: number };
  };
  revenueSeries: Array<{ period: string; revenue: number; orders: number }>;
  ordersByStatus: Array<{ status: string; count: number }>;
  salesByCategory: Array<{ category: string; revenue: number; units: number }>;
  topProducts: Array<{ productId: string; name: string; revenue: number; units: number }>;
  newCustomersSeries: Array<{ period: string; customers: number }>;
  lowStockProducts: Array<{
    id: string;
    name: string;
    stock: number;
    category: { name: string };
  }>;
}

const PIE_COLORS = ["#4f46e5", "#10b981", "#f59e0b", "#06b6d4", "#ef4444", "#8b5cf6"];

function DeltaBadge({ pct }: { pct: number }) {
  const positive = pct >= 0;
  return (
    <span
      className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-semibold ${
        positive
          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
          : "bg-rose-500/15 text-rose-700 dark:text-rose-400"
      }`}
    >
      {positive ? (
        <ArrowUpRight className="h-3.5 w-3.5" />
      ) : (
        <ArrowDownRight className="h-3.5 w-3.5" />
      )}
      {Math.abs(pct)}%
    </span>
  );
}

export function AnalyticsTab() {
  const todayStr = React.useMemo(() => new Date().toISOString().slice(0, 10), []);
  const yearAgoStr = React.useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 365);
    return d.toISOString().slice(0, 10);
  }, []);

  const [fromDate, setFromDate] = React.useState(yearAgoStr);
  const [toDate, setToDate] = React.useState(todayStr);
  const [granularity, setGranularity] = React.useState<"daily" | "weekly" | "monthly">(
    "monthly"
  );

  const { data, isLoading } = useQuery({
    queryKey: ["admin-stats", fromDate, toDate, granularity],
    queryFn: async () => {
      const res = await fetch(
        `/api/admin/stats?from=${fromDate}&to=${toDate}&granularity=${granularity}`
      );
      if (!res.ok) throw new Error("Failed to load stats");
      const json = await res.json();
      return json.data as AdminStatsResponse;
    },
  });

  function setPresetDays(days: number) {
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - days);
    setFromDate(start.toISOString().slice(0, 10));
    setToDate(end.toISOString().slice(0, 10));
  }

  return (
    <div className="space-y-6">
      {/* Date Range Filter & Export */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-card p-4">
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setPresetDays(30)}>
            30D
          </Button>
          <Button variant="outline" size="sm" onClick={() => setPresetDays(90)}>
            90D
          </Button>
          <Button variant="outline" size="sm" onClick={() => setPresetDays(365)}>
            12M
          </Button>
          <div className="flex items-center gap-2 pl-2">
            <Input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="h-9 w-36 text-xs"
            />
            <span className="text-xs text-muted-foreground">to</span>
            <Input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="h-9 w-36 text-xs"
            />
          </div>
        </div>

        <Button asChild variant="gradient" size="sm">
          <a href={`/api/admin/reports/export?from=${fromDate}&to=${toDate}`}>
            <Download className="h-4 w-4 mr-1.5" />
            Export CSV Report
          </a>
        </Button>
      </div>

      {/* 5 KPI Cards */}
      {isLoading || !data ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <Card>
            <CardContent className="p-5 space-y-2">
              <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                <span>Total Revenue</span>
                <IndianRupee className="h-4 w-4 text-primary" />
              </div>
              <p className="text-2xl font-bold">{formatMoney(data.kpis.totalRevenue.value)}</p>
              <DeltaBadge pct={data.kpis.totalRevenue.changePct} />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5 space-y-2">
              <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                <span>Total Orders</span>
                <ShoppingCart className="h-4 w-4 text-emerald-500" />
              </div>
              <p className="text-2xl font-bold">{data.kpis.orders.value}</p>
              <DeltaBadge pct={data.kpis.orders.changePct} />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5 space-y-2">
              <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                <span>Customers</span>
                <Users className="h-4 w-4 text-violet-500" />
              </div>
              <p className="text-2xl font-bold">{data.kpis.customers.value}</p>
              <div className="flex items-center gap-2">
                <DeltaBadge pct={data.kpis.customers.changePct} />
                <span className="text-xs text-muted-foreground">
                  +{data.kpis.customers.newInPeriod} in range
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5 space-y-2">
              <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                <span>Avg. Order Value</span>
                <Package className="h-4 w-4 text-amber-500" />
              </div>
              <p className="text-2xl font-bold">
                {formatMoney(data.kpis.averageOrderValue.value)}
              </p>
              <DeltaBadge pct={data.kpis.averageOrderValue.changePct} />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5 space-y-2">
              <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                <span>Conversion Est.</span>
                <TrendingUp className="h-4 w-4 text-cyan-500" />
              </div>
              <p className="text-2xl font-bold">{data.kpis.conversionEstimate.value}%</p>
              <DeltaBadge pct={data.kpis.conversionEstimate.changePct} />
            </CardContent>
          </Card>
        </div>
      )}

      {/* Charts Row 1 */}
      {data && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-8">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Revenue Over Time</CardTitle>
                <CardDescription>Gross non-cancelled sales in INR</CardDescription>
              </div>
              <div className="inline-flex rounded-xl bg-muted p-1">
                {(["daily", "weekly", "monthly"] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGranularity(g)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-medium capitalize cursor-pointer ${
                      granularity === g
                        ? "bg-card text-foreground shadow-xs"
                        : "text-muted-foreground"
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </CardHeader>
            <CardContent className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.revenueSeries}>
                  <defs>
                    <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                  <XAxis dataKey="period" fontSize={11} />
                  <YAxis fontSize={11} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#4f46e5"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#revGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="lg:col-span-4">
            <CardHeader>
              <CardTitle>Orders by Status</CardTitle>
              <CardDescription>Distribution across fulfillment stages</CardDescription>
            </CardHeader>
            <CardContent className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.ordersByStatus}
                    dataKey="count"
                    nameKey="status"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={86}
                    paddingAngle={3}
                  >
                    {data.ordersByStatus.map((entry, idx) => (
                      <Cell
                        key={entry.status}
                        fill={PIE_COLORS[idx % PIE_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Charts Row 2 */}
      {data && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-6">
            <CardHeader>
              <CardTitle>Sales by Category</CardTitle>
              <CardDescription>Revenue across departments (INR)</CardDescription>
            </CardHeader>
            <CardContent className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.salesByCategory}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                  <XAxis dataKey="category" fontSize={11} />
                  <YAxis fontSize={11} />
                  <Tooltip />
                  <Bar dataKey="revenue" fill="#6366f1" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="lg:col-span-6">
            <CardHeader>
              <CardTitle>New Customers Trend</CardTitle>
              <CardDescription>Customer signups over selected period</CardDescription>
            </CardHeader>
            <CardContent className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.newCustomersSeries}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                  <XAxis dataKey="period" fontSize={11} />
                  <YAxis fontSize={11} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="customers" fill="#10b981" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Top 5 Products + Low Stock Alerts */}
      {data && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle>Top 5 Bestselling Products</CardTitle>
              <CardDescription>Ranked by revenue in selected date range</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {data.topProducts.map((prod, idx) => (
                <div
                  key={prod.productId}
                  className="flex items-center justify-between rounded-xl border border-border p-3 text-sm"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 font-bold text-primary text-xs">
                      #{idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{prod.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {prod.units} units sold
                      </p>
                    </div>
                  </div>
                  <span className="font-bold">
                    {formatMoney(prod.revenue * 100)}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-amber-500" />
                Low-Stock Alerts
              </CardTitle>
              <CardDescription>Products with 5 or fewer units left</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {data.lowStockProducts.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  All products have healthy inventory levels.
                </p>
              ) : (
                data.lowStockProducts.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-xl border border-amber-200/60 bg-amber-50/50 p-3 text-sm dark:border-amber-900/40 dark:bg-amber-950/20"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{item.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {item.category.name}
                      </p>
                    </div>
                    <Badge variant={item.stock === 0 ? "destructive" : "warning"}>
                      {item.stock} left
                    </Badge>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

