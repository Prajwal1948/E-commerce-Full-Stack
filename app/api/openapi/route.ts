import { NextResponse } from "next/server";

const openApiSpec = {
  openapi: "3.1.0",
  info: {
    title: "Shopora E-Commerce REST API",
    version: "1.0.0",
    description:
      "Production REST API for Shopora storefront, cart, Stripe/COD checkout, verified reviews, and admin analytics.",
  },
  servers: [
    {
      url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
      description: "Active Shopora Server",
    },
  ],
  paths: {
    "/api/auth/register": {
      post: {
        tags: ["Auth"],
        summary: "Register a new customer account",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name", "email", "password"],
                properties: {
                  name: { type: "string" },
                  email: { type: "string", format: "email" },
                  password: { type: "string", minLength: 6 },
                },
              },
            },
          },
        },
        responses: { "201": { description: "User created" }, "409": { description: "Email exists" } },
      },
    },
    "/api/auth/forgot-password": {
      post: {
        tags: ["Auth"],
        summary: "Generate a password reset token",
        responses: { "200": { description: "Reset link generated" } },
      },
    },
    "/api/categories": {
      get: {
        tags: ["Catalog"],
        summary: "List all product categories with published product counts",
        responses: { "200": { description: "List of categories" } },
      },
    },
    "/api/products": {
      get: {
        tags: ["Catalog"],
        summary: "List products with filtering, sorting, and pagination",
        parameters: [
          { name: "q", in: "query", schema: { type: "string" } },
          { name: "category", in: "query", schema: { type: "string" } },
          { name: "brand", in: "query", schema: { type: "string" } },
          { name: "minPrice", in: "query", schema: { type: "integer" } },
          { name: "maxPrice", in: "query", schema: { type: "integer" } },
          { name: "rating", in: "query", schema: { type: "number" } },
          { name: "inStock", in: "query", schema: { type: "boolean" } },
          { name: "sort", in: "query", schema: { type: "string", enum: ["popularity", "newest", "price_asc", "price_desc", "rating"] } },
          { name: "page", in: "query", schema: { type: "integer", default: 1 } },
          { name: "limit", in: "query", schema: { type: "integer", default: 12 } },
        ],
        responses: { "200": { description: "Paginated product list" } },
      },
      post: {
        tags: ["Catalog (Admin)"],
        summary: "Create a new product (Admin only)",
        responses: { "201": { description: "Product created" }, "403": { description: "Forbidden" } },
      },
    },
    "/api/products/{id}": {
      get: {
        tags: ["Catalog"],
        summary: "Get product detail by ID or slug",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { "200": { description: "Product detail + related products" }, "404": { description: "Not found" } },
      },
      patch: {
        tags: ["Catalog (Admin)"],
        summary: "Update product (Admin only)",
        responses: { "200": { description: "Updated" } },
      },
      delete: {
        tags: ["Catalog (Admin)"],
        summary: "Delete product (Admin only)",
        responses: { "200": { description: "Deleted" } },
      },
    },
    "/api/cart": {
      get: { tags: ["Cart"], summary: "Get authenticated user cart", responses: { "200": { description: "Cart items" } } },
      post: { tags: ["Cart"], summary: "Add item to cart with server-side stock validation", responses: { "201": { description: "Updated cart" } } },
      patch: { tags: ["Cart"], summary: "Update item quantity or save for later", responses: { "200": { description: "Updated cart" } } },
      delete: { tags: ["Cart"], summary: "Remove cart item or clear active cart", responses: { "200": { description: "Updated cart" } } },
    },
    "/api/cart/merge": {
      post: { tags: ["Cart"], summary: "Merge guest localStorage cart into database cart on login", responses: { "200": { description: "Merged cart" } } },
    },
    "/api/wishlist": {
      get: { tags: ["Wishlist"], summary: "Get user wishlist", responses: { "200": { description: "Wishlist items" } } },
      post: { tags: ["Wishlist"], summary: "Toggle product in wishlist", responses: { "200": { description: "Toggled" } } },
    },
    "/api/coupons/validate": {
      post: { tags: ["Coupons"], summary: "Validate coupon code and compute discount", responses: { "200": { description: "Discount details" } } },
    },
    "/api/addresses": {
      get: { tags: ["Addresses"], summary: "List saved addresses", responses: { "200": { description: "Addresses" } } },
      post: { tags: ["Addresses"], summary: "Add shipping address", responses: { "201": { description: "Address created" } } },
      patch: { tags: ["Addresses"], summary: "Update address", responses: { "200": { description: "Updated" } } },
      delete: { tags: ["Addresses"], summary: "Delete address", responses: { "200": { description: "Deleted" } } },
    },
    "/api/checkout": {
      post: { tags: ["Checkout & Orders"], summary: "Verify prices/stock server-side, create Order, and initiate Stripe or COD", responses: { "201": { description: "Order + redirectUrl" } } },
    },
    "/api/webhooks/stripe": {
      post: { tags: ["Webhooks"], summary: "Stripe webhook handler marking orders PAID and decrementing stock atomically", responses: { "200": { description: "Event processed" } } },
    },
    "/api/orders": {
      get: { tags: ["Checkout & Orders"], summary: "List authenticated user orders", responses: { "200": { description: "Orders list" } } },
    },
    "/api/orders/{id}": {
      get: { tags: ["Checkout & Orders"], summary: "Get single order details", responses: { "200": { description: "Order detail" } } },
      patch: { tags: ["Checkout & Orders"], summary: "Cancel unshipped order and restore stock", responses: { "200": { description: "Order cancelled" } } },
    },
    "/api/reviews": {
      get: { tags: ["Reviews"], summary: "Get paginated product reviews & rating breakdown", responses: { "200": { description: "Reviews" } } },
      post: { tags: ["Reviews"], summary: "Post a verified-purchase review", responses: { "201": { description: "Created" } } },
      patch: { tags: ["Reviews"], summary: "Edit own review", responses: { "200": { description: "Updated" } } },
      delete: { tags: ["Reviews"], summary: "Delete own review", responses: { "200": { description: "Deleted" } } },
    },
    "/api/reviews/{id}/helpful": {
      post: { tags: ["Reviews"], summary: "Toggle helpful vote on a review", responses: { "200": { description: "Vote toggled" } } },
    },
    "/api/admin/stats": {
      get: { tags: ["Admin"], summary: "KPIs, period deltas, chart series, and low-stock alerts", responses: { "200": { description: "Analytics payload" } } },
    },
    "/api/admin/orders": {
      get: { tags: ["Admin"], summary: "List all orders with search & status filter", responses: { "200": { description: "Orders" } } },
      patch: { tags: ["Admin"], summary: "Update order status & tracking number", responses: { "200": { description: "Updated" } } },
    },
    "/api/admin/customers": {
      get: { tags: ["Admin"], summary: "List customers with order count & spend", responses: { "200": { description: "Customers" } } },
    },
    "/api/admin/reports/export": {
      get: { tags: ["Admin"], summary: "Export orders & sales report as CSV", responses: { "200": { description: "text/csv download" } } },
    },
  },
};

export async function GET() {
  return NextResponse.json(openApiSpec);
}

