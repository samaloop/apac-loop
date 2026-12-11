import "server-only";

const XENDIT_API_BASE = "https://api.xendit.co";

// One switch (XENDIT_ENV = "demo" | "live") picks which Xendit credential
// set is used, like NEXT_PUBLIC_PAYPAL_ENV for PayPal. Xendit has one API
// URL; test vs live mode comes from the key itself. Server-only, so changing
// it on the host needs a restart, not a rebuild. The old unprefixed names
// (XENDIT_SECRET_KEY, ...) still work as a fallback.
export const XENDIT_IS_LIVE = process.env.XENDIT_ENV === "live";

function xenditEnv(name: "SECRET_KEY" | "WEBHOOK_TOKEN" | "OTHER_WEBHOOK_URL"): string | undefined {
  const prefixed = process.env[`${XENDIT_IS_LIVE ? "LIVE" : "DEMO"}_XENDIT_${name}`];
  return prefixed || process.env[`XENDIT_${name}`] || undefined;
}

export const xenditConfig = {
  secretKey: () => xenditEnv("SECRET_KEY"),
  webhookToken: () => xenditEnv("WEBHOOK_TOKEN"),
  // Set only when this site is the registered webhook URL and forwards the
  // other site's events (see app/api/xendit/webhook/route.ts).
  otherWebhookUrl: () => xenditEnv("OTHER_WEBHOOK_URL"),
};

function getAuthHeader(): string {
  const secretKey = xenditConfig.secretKey();
  if (!secretKey) {
    throw new Error(`Missing Xendit ${XENDIT_IS_LIVE ? "live" : "demo"} secret key`);
  }
  return `Basic ${Buffer.from(`${secretKey}:`).toString("base64")}`;
}

export type CreateInvoiceArgs = {
  externalId: string;
  amount: number;
  payerEmail: string;
  description: string;
  metadata?: Record<string, string>;
  successRedirectUrl: string;
  failureRedirectUrl: string;
  paymentMethods?: string[];
  // How long the invoice can be paid; Xendit's default (24 hours) when unset.
  durationSeconds?: number;
};

export type CreateInvoiceResult = {
  id: string;
  invoiceUrl: string;
};

export async function createInvoice({
  externalId,
  amount,
  payerEmail,
  description,
  metadata,
  successRedirectUrl,
  failureRedirectUrl,
  paymentMethods,
  durationSeconds,
}: CreateInvoiceArgs): Promise<CreateInvoiceResult> {
  const response = await fetch(`${XENDIT_API_BASE}/v2/invoices`, {
    method: "POST",
    headers: {
      Authorization: getAuthHeader(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      external_id: externalId,
      amount,
      currency: "IDR",
      payer_email: payerEmail,
      description,
      metadata,
      success_redirect_url: successRedirectUrl,
      failure_redirect_url: failureRedirectUrl,
      ...(paymentMethods ? { payment_methods: paymentMethods } : {}),
      ...(durationSeconds ? { invoice_duration: durationSeconds } : {}),
    }),
  });

  if (!response.ok) {
    throw new Error(`Xendit create invoice failed: ${response.status} ${await response.text()}`);
  }

  const data = (await response.json()) as { id: string; invoice_url: string };
  return { id: data.id, invoiceUrl: data.invoice_url };
}

// ---------------------------------------------------------------------------
// Payment details for reconciliation (paid time, amount, channel, fees).

type XenditInvoice = {
  id: string;
  external_id?: string;
  status?: string;
  amount?: number;
  paid_amount?: number;
  paid_at?: string;
  currency?: string;
  payment_method?: string;
  payment_channel?: string;
  payment_id?: string;
};

type XenditTransaction = {
  id?: string;
  product_id?: string;
  reference_id?: string;
  status?: string;
  settlement_status?: string;
  net_amount?: number;
  fee?: { xendit_fee?: number; value_added_tax?: number; status?: string };
};

async function xenditGet<T>(path: string): Promise<T> {
  const response = await fetch(`${XENDIT_API_BASE}${path}`, {
    headers: { Authorization: getAuthHeader() },
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(`Xendit GET ${path.split("?")[0]} failed: ${response.status} ${await response.text()}`);
  }
  return (await response.json()) as T;
}

export function getInvoice(invoiceId: string): Promise<XenditInvoice> {
  return xenditGet<XenditInvoice>(`/v2/invoices/${encodeURIComponent(invoiceId)}`);
}

// The Transactions API holds Xendit's fee, VAT and net amount. Which id links
// it to an invoice isn't clearly documented, so try each candidate in turn
// and log the one that matched (first real payment confirms it).
async function findInvoiceTransaction(invoice: XenditInvoice): Promise<XenditTransaction | null> {
  const candidates: [string, string | undefined][] = [
    ["product_id", invoice.id],
    ["product_id", invoice.payment_id],
    ["reference_id", invoice.external_id],
  ];
  for (const [param, value] of candidates) {
    if (!value) continue;
    const result = await xenditGet<{ data?: XenditTransaction[] }>(
      `/transactions?${param}=${encodeURIComponent(value)}&types=PAYMENT&limit=5`
    );
    const match = result.data?.find((tx) => tx.status !== "FAILED" && tx.status !== "VOIDED") ?? result.data?.[0];
    if (match) {
      console.info(`Xendit transaction for invoice ${invoice.id} found by ${param}`);
      return match;
    }
  }
  return null;
}

// Column values for `orders`, read back from Xendit (never from the webhook body).
// Fee fields stay null until Xendit has the transaction; re-run via the admin sync.
export async function xenditPaymentDetails(invoiceId: string) {
  const invoice = await getInvoice(invoiceId);
  let transaction: XenditTransaction | null = null;
  try {
    transaction = await findInvoiceTransaction(invoice);
  } catch (error) {
    console.error(`Xendit transaction lookup failed for invoice ${invoiceId}`, error);
  }
  return {
    invoiceStatus: invoice.status ?? null,
    invoiceAmount: invoice.amount ?? null,
    details: {
      provider_external_id: invoice.external_id ?? null,
      provider_payment_id: invoice.payment_id ?? null,
      paid_at: invoice.paid_at ?? null,
      paid_amount: invoice.paid_amount ?? invoice.amount ?? null,
      payment_method: invoice.payment_method ?? null,
      payment_channel: invoice.payment_channel ?? null,
      provider_fee: transaction?.fee?.xendit_fee ?? null,
      provider_tax: transaction?.fee?.value_added_tax ?? null,
      net_amount: transaction?.net_amount ?? null,
      settlement_status: transaction?.settlement_status ?? null,
    },
  };
}
