export const ROLES = {
  CUSTOMER: "CUSTOMER",
  ADMIN: "ADMIN",
} as const;

export type UserRole = (typeof ROLES)[keyof typeof ROLES];

export const ORDER_STATUSES = [
  "PENDING",
  "PAID",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REFUNDED",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_METHODS = ["STRIPE", "COD", "RAZORPAY"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const PAYMENT_STATUSES = ["PENDING", "PAID", "FAILED", "REFUNDED"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const SHIPPING_METHODS = {
  STANDARD: {
    id: "STANDARD",
    label: "Standard Delivery (4-6 business days)",
    costMinor: 9900, // ₹99
    freeThresholdMinor: 199900, // Free above ₹1,999
  },
  EXPRESS: {
    id: "EXPRESS",
    label: "Express Delivery (1-2 business days)",
    costMinor: 24900, // ₹249
    freeThresholdMinor: null,
  },
} as const;

export type ShippingMethodKey = keyof typeof SHIPPING_METHODS;

export const TAX_RATE = 0.18; // 18% GST

export const LOW_STOCK_THRESHOLD = 5;
