import Stripe from "stripe";
import type {
  CheckoutSessionResult,
  CreateCheckoutSessionParams,
  PaymentProvider,
  WebhookEventResult,
} from "./provider";

function isRealStripeKey(key?: string): key is string {
  return Boolean(
    key &&
      (key.startsWith("sk_test_") || key.startsWith("sk_live_")) &&
      !key.includes("mock") &&
      !key.includes("replace")
  );
}

export class StripePaymentProvider implements PaymentProvider {
  readonly name = "STRIPE" as const;
  private client: Stripe | null;

  constructor() {
    const key = process.env.STRIPE_SECRET_KEY;
    this.client = isRealStripeKey(key) ? new Stripe(key) : null;
  }

  async createCheckoutSession(
    params: CreateCheckoutSessionParams
  ): Promise<CheckoutSessionResult> {
    if (!this.client) {
      const mockSessionId = `cs_mock_${params.orderId}`;
      const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
      return {
        sessionId: mockSessionId,
        redirectUrl: `${appUrl}/checkout/mock-stripe?sessionId=${encodeURIComponent(
          mockSessionId
        )}&orderId=${encodeURIComponent(params.orderId)}`,
        isMock: true,
      };
    }

    const session = await this.client.checkout.sessions.create({
      mode: "payment",
      customer_email: params.customerEmail,
      line_items: [
        {
          price_data: {
            currency: params.currency.toLowerCase(),
            product_data: {
              name: `Shopora Order ${params.orderNumber}`,
              description: `${params.lineItems.length} item(s) including tax & shipping`,
            },
            unit_amount: params.totalMinor,
          },
          quantity: 1,
        },
      ],
      metadata: {
        orderId: params.orderId,
        orderNumber: params.orderNumber,
      },
      success_url: params.successUrl,
      cancel_url: params.cancelUrl,
    });

    return {
      sessionId: session.id,
      redirectUrl: session.url ?? params.successUrl,
      isMock: false,
    };
  }

  async parseWebhookEvent(
    rawBody: string,
    signature: string | null
  ): Promise<WebhookEventResult> {
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    if (this.client && webhookSecret && !webhookSecret.includes("mock")) {
      if (!signature) {
        throw new Error("Missing stripe-signature header");
      }
      const event = this.client.webhooks.constructEvent(
        rawBody,
        signature,
        webhookSecret
      );
      return this.mapStripeEvent(event);
    }

    // Local dev / test mode JSON fallback
    const parsed = JSON.parse(rawBody) as Stripe.Event;
    return this.mapStripeEvent(parsed);
  }

  private mapStripeEvent(event: Stripe.Event): WebhookEventResult {
    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      return {
        type: "PAYMENT_SUCCEEDED",
        orderId: session.metadata?.orderId,
        sessionId: session.id,
        paymentIntentId:
          typeof session.payment_intent === "string"
            ? session.payment_intent
            : session.payment_intent?.id,
        rawType: event.type,
      };
    }

    if (event.type === "checkout.session.expired") {
      const session = event.data.object as Stripe.Checkout.Session;
      return {
        type: "PAYMENT_FAILED",
        orderId: session.metadata?.orderId,
        sessionId: session.id,
        rawType: event.type,
      };
    }

    if (event.type === "charge.refunded") {
      const charge = event.data.object as Stripe.Charge;
      return {
        type: "REFUNDED",
        paymentIntentId:
          typeof charge.payment_intent === "string"
            ? charge.payment_intent
            : undefined,
        rawType: event.type,
      };
    }

    return { type: "IGNORED", rawType: event.type };
  }
}
