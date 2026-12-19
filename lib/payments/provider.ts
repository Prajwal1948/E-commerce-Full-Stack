export interface CheckoutLineItem {
  name: string;
  description?: string;
  image?: string;
  unitAmountMinor: number;
  quantity: number;
}

export interface CreateCheckoutSessionParams {
  orderId: string;
  orderNumber: string;
  customerEmail: string;
  currency: "INR" | "USD";
  lineItems: CheckoutLineItem[];
  discountMinor: number;
  taxMinor: number;
  shippingMinor: number;
  totalMinor: number;
  successUrl: string;
  cancelUrl: string;
}

export interface CheckoutSessionResult {
  sessionId: string;
  redirectUrl: string;
  isMock: boolean;
}

export interface WebhookEventResult {
  type: "PAYMENT_SUCCEEDED" | "PAYMENT_FAILED" | "REFUNDED" | "IGNORED";
  orderId?: string;
  sessionId?: string;
  paymentIntentId?: string;
  rawType: string;
}

export interface PaymentProvider {
  readonly name: "STRIPE" | "RAZORPAY";
  createCheckoutSession(
    params: CreateCheckoutSessionParams
  ): Promise<CheckoutSessionResult>;
  parseWebhookEvent(
    rawBody: string,
    signature: string | null
  ): Promise<WebhookEventResult>;
}

