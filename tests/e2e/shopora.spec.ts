import path from "node:path";
import { test, expect } from "@playwright/test";

const screenshotDir =
  process.env.SCREENSHOT_DIR ?? path.resolve(process.cwd(), "test-results", "screenshots");

test.describe("Shopora Full E-Commerce Journey", () => {
  test("register, add to cart, coupon, Stripe test checkout, logout, and admin dashboard", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    const uniqueEmail = `e2e_${Date.now()}@shopora.com`;

    // 1. Landing Page loads
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await expect(page.getByText("Shopora").first()).toBeVisible();
    await expect(page.getByText("Featured Categories")).toBeVisible();
    await page.waitForLoadState("networkidle");
    await page.screenshot({
      path: path.join(screenshotDir, "landing.png"),
      fullPage: true,
    });

    // 2. Register new customer
    await page.goto("/register");
    await page.getByLabel("Full Name").fill("E2E Test Shopper");
    await page.getByLabel("Email").fill(uniqueEmail);
    await page.getByLabel("Password").fill("TestPass@123");
    await page.getByRole("button", { name: "Create Account" }).click();
    await page.waitForURL("**/");

    // 3. Browse product & capture product detail screenshot
    await page.goto("/products");
    await page.locator("article a").first().click();
    await page.waitForURL("**/products/**");
    await expect(page.getByRole("button", { name: "Add to Cart" })).toBeVisible();
    await page.waitForLoadState("networkidle");
    await page.screenshot({
      path: path.join(screenshotDir, "product.png"),
      fullPage: true,
    });

    // 4. Add to cart, view /cart, apply WELCOME10, capture cart screenshot
    await page.getByRole("button", { name: "Add to Cart" }).click();
    await expect(page.getByRole("dialog", { name: "Shopping Cart" })).toBeVisible();
    await page.getByRole("link", { name: "View Cart" }).click();
    await page.waitForURL("**/cart");
    await page.getByPlaceholder(/WELCOME10/i).fill("WELCOME10");
    await page.getByRole("button", { name: "Apply" }).click();
    await expect(page.getByText(/WELCOME10 applied/i).first()).toBeVisible();
    await page.screenshot({
      path: path.join(screenshotDir, "cart.png"),
      fullPage: true,
    });

    // 5. Proceed to checkout & add address
    await page.getByRole("link", { name: "Proceed to Checkout" }).click();
    await page.waitForURL("**/checkout**");

    await page.getByLabel("Full Name").fill("E2E Test Shopper");
    await page.getByLabel("Phone").fill("+91 9812345678");
    await page.getByLabel("Postal Code").fill("560001");
    await page.getByLabel("Address Line 1").fill("100 MG Road");
    await page.getByLabel("City").fill("Bengaluru");
    await page.getByLabel("State").fill("Karnataka");
    await page.getByRole("button", { name: "Save Address" }).click();
    await page.getByRole("button", { name: "Continue to Shipping" }).click();
    await page.getByRole("button", { name: "Continue to Payment" }).click();
    await page.getByRole("button", { name: "Review Order" }).click();

    // 6. Place order via Stripe test mode (4242 4242 4242 4242)
    await page.getByRole("button", { name: /with Stripe/i }).click();
    await page.waitForURL("**/checkout/mock-stripe**");
    await expect(page.getByLabel("Card Number")).toHaveValue("4242 4242 4242 4242");
    await page.getByRole("button", { name: "Pay Now" }).click();
    await page.waitForURL("**/checkout/success**");
    await expect(page.getByText("Order Confirmed!")).toBeVisible();
    await page.screenshot({
      path: path.join(screenshotDir, "checkout-success.png"),
      fullPage: true,
    });

    // 7. Logout
    await page.getByRole("button", { name: /E2E Test Shopper/i }).click();
    await page.getByText("Sign Out").click();
    await page.waitForURL("**/");

    // 8. Admin login & dashboard verification
    await page.goto("/login");
    await page.getByLabel("Email", { exact: true }).fill("admin@shopora.com");
    await page.locator("#password").fill("Admin@123");
    await page.getByRole("button", { name: "Sign In" }).click();
    await page.waitForURL("**/");

    await page.goto("/admin");
    await expect(page.getByText("Admin Command Center")).toBeVisible();
    await expect(page.getByText("Total Revenue")).toBeVisible();
    await page.waitForTimeout(1000); // let Recharts SVG render smoothly
    await page.screenshot({
      path: path.join(screenshotDir, "admin-dashboard.png"),
      fullPage: true,
    });

    expect(pageErrors).toEqual([]);
  });
});
