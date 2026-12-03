export type PaymentMethodId =
  | "xendit-va"
  | "xendit-qris"
  | "xendit-ewallet"
  | "xendit-card"
  | "paypal-account";

export type PaymentMethod = {
  id: PaymentMethodId;
  provider: "xendit" | "paypal";
  label: string;
  description: string;
  currency: "IDR" | "SGD";
  // Text badges (bank/wallet short names, "QRIS") — no official logo source
  // for these Indonesia-specific brands, so styled text stands in for them.
  badges?: string[];
  // Real network logos (public/images/cards/*.svg) for methods that go
  // through Visa/Mastercard/JCB.
  cardNetworks?: boolean;
};

// Prices are fixed: buyers pay the ticket price whichever method they pick,
// and the organizer absorbs the Xendit/PayPal transaction fees.
export const paymentMethods: PaymentMethod[] = [
  {
    id: "xendit-va",
    provider: "xendit",
    label: "Virtual Account / Bank Transfer",
    description: "BCA, BNI, Mandiri, and more",
    currency: "IDR",
    badges: ["BCA", "BNI", "Mandiri", "Permata"],
  },
  {
    id: "xendit-qris",
    provider: "xendit",
    label: "QRIS",
    description: "Scan with any e-wallet or mobile banking app",
    currency: "IDR",
    badges: ["QRIS"],
  },
  {
    id: "xendit-ewallet",
    provider: "xendit",
    label: "E-Wallet",
    description: "OVO, DANA, ShopeePay, LinkAja (rate varies by wallet)",
    currency: "IDR",
    badges: ["OVO", "DANA", "ShopeePay", "LinkAja"],
  },
  {
    id: "xendit-card",
    provider: "xendit",
    label: "Credit/Debit Card",
    description: "Visa, Mastercard, JCB via Xendit",
    currency: "IDR",
    cardNetworks: true,
  },
  {
    id: "paypal-account",
    provider: "paypal",
    label: "PayPal",
    description: "Pay with a card or your PayPal balance",
    currency: "SGD",
    cardNetworks: true,
  },
];

export function getPaymentMethod(id: string): PaymentMethod | undefined {
  return paymentMethods.find((method) => method.id === id);
}
