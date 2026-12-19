import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-16 text-center space-y-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <ShoppingBag className="h-8 w-8" />
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight">404 — Page Not Found</h1>
        <p className="max-w-md text-sm text-muted-foreground">
          The page or product you&apos;re looking for might have moved or been archived.
        </p>
        <div className="flex gap-3 pt-2">
          <Button asChild variant="outline">
            <Link href="/">Back Home</Link>
          </Button>
          <Button asChild variant="gradient">
            <Link href="/products">Browse Catalog</Link>
          </Button>
        </div>
      </main>
      <Footer />
    </div>
  );
}

