import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AnalyticsTab } from "@/components/admin/analytics-tab";
import {
  AdminCouponsTab,
  AdminCustomersTab,
  AdminOrdersTab,
  AdminProductsTab,
  AdminReviewsTab,
} from "@/components/admin/management-tabs";

export default async function AdminPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login?callbackUrl=/admin");
  }
  if (session.user.role !== "ADMIN") {
    redirect("/?error=forbidden");
  }

  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true, slug: true },
  });

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Admin Command Center</h1>
          <p className="text-sm text-muted-foreground">
            Monitor store performance, manage orders & catalog inventory, and export financial reports.
          </p>
        </div>

        <Tabs defaultValue="analytics" className="space-y-6">
          <TabsList className="flex-wrap h-auto">
            <TabsTrigger value="analytics">Analytics & Reports</TabsTrigger>
            <TabsTrigger value="orders">Orders</TabsTrigger>
            <TabsTrigger value="products">Products</TabsTrigger>
            <TabsTrigger value="customers">Customers</TabsTrigger>
            <TabsTrigger value="reviews">Reviews</TabsTrigger>
            <TabsTrigger value="coupons">Coupons</TabsTrigger>
          </TabsList>

          <TabsContent value="analytics">
            <AnalyticsTab />
          </TabsContent>
          <TabsContent value="orders">
            <AdminOrdersTab />
          </TabsContent>
          <TabsContent value="products">
            <AdminProductsTab categories={categories} />
          </TabsContent>
          <TabsContent value="customers">
            <AdminCustomersTab />
          </TabsContent>
          <TabsContent value="reviews">
            <AdminReviewsTab />
          </TabsContent>
          <TabsContent value="coupons">
            <AdminCouponsTab />
          </TabsContent>
        </Tabs>
      </main>
      <Footer />
    </div>
  );
}

