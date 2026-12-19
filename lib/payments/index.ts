import type {
  CheckoutSessionResult,
  CreateCheckoutSessionParams,
  PaymentProvider,
  WebhookEventResult,
} from "./provider";
import { StripePaymentProvider } from "./stripe";

/**
 * Razorpay adapter stub demonstrating clean provider swappability.
 * Implement Razorpay Orders API + HMAC SHA256 webhook verification here when activating Razorpay.
 */
export class RazorpayPaymentProvider implements PaymentProvider {
  readonly name = "RAZORPAY" as const;

  async createCheckoutSession(
    params: CreateCheckoutSessionParams
  ): Promise<CheckoutSessionResult> {
    throw new Error(
      `Razorpay provider not configured for order ${params.orderNumber}. Switch provider to STRIPE or set RAZORPAY_KEY_ID.`
    );
  }

  async parseWebhookEvent(): Promise<WebhookEventResult> {
    throw new Error("Razorpay webhook verification not configured.");
  }
}

export function getPaymentProvider(
  provider: "STRIPE" | "RAZORPAY" = "STRIPE"
): PaymentProvider {
  if (provider === "RAZORPAY") {
    return new RazorpayPaymentProvider();
  }
  return new StripePaymentProvider();
}

