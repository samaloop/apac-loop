import { createOrder } from "@/lib/paypal";
import { registrationOpen } from "@/app/data/registration";
import { getPaymentMethod } from "@/app/data/fees";
import { orderSubtotalSGD, salesPeriod } from "@/app/data/pricing";
import { validateTickets, type RegistrationFields } from "@/lib/validation";
import { enforceRateLimit } from "@/lib/rate-limit";
import { checkMemberOrder } from "@/lib/apac";

export async function POST(request: Request) {
  const limited = enforceRateLimit(request, "paypal-create", 10, 60_000);
  if (limited) return limited;

  const sales = salesPeriod();
  if (!registrationOpen || sales !== "open") {
    const error = sales === "after" ? "Registration has closed" : "Registration is not open yet";
    return Response.json({ error }, { status: 403 });
  }

  const body = (await request.json()) as {
    method?: string;
    tickets?: RegistrationFields[];
    acceptedTerms?: boolean;
  };

  if (body.acceptedTerms !== true) {
    return Response.json({ error: "Please accept the Registration Terms & Conditions to continue." }, { status: 400 });
  }

  const ticketsError = validateTickets(body.tickets);
  if (ticketsError) {
    return Response.json({ error: ticketsError }, { status: 400 });
  }
  const tickets = body.tickets as Required<RegistrationFields>[];

  // The member price needs a confirmed APAC membership (see lib/apac.ts).
  const memberCheck = await checkMemberOrder(request, tickets);
  if ("error" in memberCheck) {
    return Response.json({ error: memberCheck.error }, { status: 403 });
  }

  const method = getPaymentMethod(body.method ?? "");
  if (!method || method.provider !== "paypal") {
    return Response.json({ error: "Invalid payment method" }, { status: 400 });
  }

  // Ticket type is validated (against pricingTiers) by validateTickets above.
  // Member orders were checked against a confirmed APAC membership above.
  const basePrice = orderSubtotalSGD(tickets);

  // PayPal is charged in SGD (the base currency), so the subtotal is charged as is.
  const total = basePrice.toFixed(2);

  try {
    const orderId = await createOrder(total, "SGD");
    return Response.json({ id: orderId });
  } catch (error) {
    console.error("Failed to create PayPal order", error);
    return Response.json({ error: "Failed to create order" }, { status: 502 });
  }
}
