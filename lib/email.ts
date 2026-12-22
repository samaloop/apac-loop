import "server-only";
import { Resend } from "resend";
import QRCode from "qrcode";
import { event } from "@/app/data/event";
import { venue } from "@/app/data/venue";

function getResendClient() {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error("Missing RESEND_API_KEY");
  }
  return new Resend(apiKey);
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Brand palette, mirrored from app/globals.css (email clients can't read CSS vars).
const C = {
  night: "#00112c",
  blue: "#003f85",
  tint: "#ecf5ff",
  cream: "#fffaef",
  yellow: "#ffcc00",
  yellowText: "#ffd400",
  coral: "#ff5b5b",
  teal: "#59dbd1",
  text: "#24324a",
  muted: "#717171",
  rule: "#c5c5c5",
};

const FONT = "'Poppins', Arial, Helvetica, sans-serif";
const MONO = "'Courier New', Courier, monospace";
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://apacconference2027.com").replace(/\/$/, "");

// Shared document shell: viewport meta plus a small mobile stylesheet. Inline
// styles carry the design in every client; the media query only tightens the
// spacing and stacks columns on narrow screens.
function emailDocument({ title, preheader, body }: { title: string; preheader: string; body: string }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="color-scheme" content="light" />
<meta name="supported-color-schemes" content="light" />
<title>${escapeHtml(title)}</title>
<link href="https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,400;0,600;0,700;1,700&display=swap" rel="stylesheet" />
<style>
  body { margin:0; padding:0; -webkit-text-size-adjust:100%; }
  @media only screen and (max-width:620px) {
    .outer { padding:0 !important; }
    .px { padding-left:20px !important; padding-right:20px !important; }
    .hero-title { font-size:36px !important; }
    .stack { display:block !important; width:100% !important; box-sizing:border-box; }
    .stack-gap { padding:0 20px 20px 22px !important; }
    .btn a { display:block !important; }
  }
</style>
</head>
<body style="margin:0; padding:0; background-color:${C.cream};">
<div style="display:none; max-height:0; overflow:hidden; opacity:0; color:transparent;">${escapeHtml(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:${C.cream};">
  <tr>
    <td class="outer" align="center" style="padding:32px 12px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px; background-color:#ffffff; font-family:${FONT}; color:${C.text};">
${body}
      </table>
    </td>
  </tr>
</table>
</body>
</html>`;
}

// Blue hero like the site's PageHero: yellow eyebrow, uppercase title whose
// last word is the yellow italic highlight, then the teal accent bar.
function heroRows(eyebrow: string, fontSize = 48) {
  const words = event.name.split(" ");
  const highlight = words.pop() ?? "";
  const lead = words.join(" ");
  return `
        <tr>
          <td class="px" style="background-color:${C.blue}; padding:36px 40px 40px 40px;">
            <p style="margin:0 0 14px 0; font-size:13px; font-weight:700; letter-spacing:1px; text-transform:uppercase; color:${C.yellow};">${escapeHtml(eyebrow)}</p>
            <p style="margin:0 0 8px 0; font-size:14px; color:#ffffff;">${escapeHtml(event.tagline)}</p>
            <h1 class="hero-title" style="margin:0; font-size:${fontSize}px; line-height:1.02; font-weight:700; letter-spacing:-1.5px; text-transform:uppercase; color:#ffffff;">${escapeHtml(lead)}<br /><em style="font-style:italic; color:${C.yellowText};">${escapeHtml(highlight)}.</em></h1>
          </td>
        </tr>
        <tr>
          <td style="height:8px; line-height:8px; font-size:0; background-color:${C.teal};">&nbsp;</td>
        </tr>`;
}

function footerRows() {
  const siteLabel = SITE_URL.replace(/^https?:\/\//, "");
  return `
        <tr>
          <td class="px" style="background-color:${C.night}; padding:24px 40px;">
            <p style="margin:0 0 4px 0; font-size:13px; font-weight:700; color:#ffffff;">${escapeHtml(event.tagline)}</p>
            <p style="margin:0; font-size:12px; line-height:1.6; color:#c9d3e3;">Organized by ${escapeHtml(event.organizer)} · <a href="${SITE_URL}" style="color:${C.yellow}; text-decoration:underline;">${escapeHtml(siteLabel)}</a></p>
          </td>
        </tr>`;
}

// Order-level details shown in the receipt block of every attendee's email.
export type TicketEmailReceipt = {
  receiptNumber: string;
  // ISO timestamp of the payment.
  paidAt: string;
  // null: price not entered yet (Excel upload), so the amount line is left out.
  amount: string | number | null;
  currency: string;
  // SGD → IDR rate, to show the total in both currencies (IDR via Xendit is
  // the SGD price converted at this rate; PayPal's SGD gets an IDR estimate).
  fxRate?: number | null;
  quantity: number;
  // Everyone on the order, so each attendee of a group sees the full group.
  participants: string[];
};

export type TicketEmailArgs = {
  to: string;
  name: string;
  ticketCode: string;
  // e.g. "Super Early Bird · APAC Member" (ticketCategoryLabel in app/data/pricing.ts).
  category: string;
  receipt: TicketEmailReceipt;
};

// Provisional receipt number from the order id, e.g. "APAC27-3F9A1C2B".
// TODO: replace with the official format once agreed with Loop's Finance team.
export function receiptNumberFor(orderId: string): string {
  return `APAC27-${orderId.replace(/-/g, "").slice(0, 8).toUpperCase()}`;
}

// 6127900 IDR → "IDR 6,127,900"; 595 SGD → "SGD 595.00".
function formatMoney(amount: string | number | null, currency: string): string {
  const value = Number(amount);
  if (!Number.isFinite(value)) return `${currency} ${amount}`;
  const decimals = currency === "IDR" ? 0 : 2;
  return `${currency} ${value.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`;
}

// The total in the other currency, under the amount charged:
// IDR paid → "SGD 595.00" (the ticket price); SGD paid → "≈ IDR 7,083,750".
function otherCurrencyLine(receipt: TicketEmailReceipt): string {
  if (receipt.amount === null) return "";
  const amount = Number(receipt.amount);
  const rate = Number(receipt.fxRate);
  if (!Number.isFinite(amount) || !Number.isFinite(rate) || rate <= 0) return "";
  const rateNote = `at S$ 1 = Rp ${rate.toLocaleString("en-US")}`;
  if (receipt.currency === "IDR") return `${formatMoney(amount / rate, "SGD")} ${rateNote}`;
  if (receipt.currency === "SGD") return `≈ ${formatMoney(Math.round(amount * rate), "IDR")} ${rateNote}`;
  return "";
}

// "10 December 2026", in Bali time.
function formatPaymentDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Makassar" });
}

// "Invite a friend" links: each opens a ready-to-send invitation with the
// registration link (emails can't open the phone's share sheet).
const INVITE_URL = `${SITE_URL}/register`;
const INVITE_TEXT = `I'm going to the ${event.tagline} – ${event.name}, ${event.date} in Bali. Join me!`;

function shareButtons() {
  const text = encodeURIComponent(INVITE_TEXT);
  const url = encodeURIComponent(INVITE_URL);
  const links = [
    { label: "WhatsApp", href: `https://wa.me/?text=${encodeURIComponent(`${INVITE_TEXT} ${INVITE_URL}`)}` },
    { label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${url}` },
    { label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${url}` },
    { label: "X", href: `https://twitter.com/intent/tweet?text=${text}&url=${url}` },
    {
      label: "Email",
      href: `mailto:?subject=${encodeURIComponent(`Join me at ${event.tagline}`)}&body=${encodeURIComponent(`${INVITE_TEXT}\n\nRegister here: ${INVITE_URL}`)}`,
    },
  ];
  const button = (link: { label: string; href: string }) =>
    `<a href="${escapeHtml(link.href)}" style="display:inline-block; margin:0 5px 8px 0; background-color:${C.yellow}; color:${C.night}; font-family:${FONT}; font-size:12px; font-weight:700; text-transform:uppercase; letter-spacing:0.5px; text-decoration:none; padding:10px 12px; border:2px solid ${C.night};">${escapeHtml(link.label)}</a>`;
  return `<div>${links.map(button).join("")}</div>`;
}

// Section heading: coral eyebrow over a short blue rule, as on the site.
function sectionHeading(text: string) {
  return `
            <p style="margin:0 0 6px 0; font-size:13px; font-weight:700; letter-spacing:1.5px; text-transform:uppercase; color:${C.blue};">${escapeHtml(text)}</p>
            <div style="width:48px; height:4px; background-color:${C.coral}; font-size:0; line-height:0;">&nbsp;</div>`;
}

// Label/value line inside a tinted box.
function infoRow(label: string, valueHtml: string, last = false) {
  return `
                <tr>
                  <td valign="top" width="40%" style="padding:9px 12px 9px 0; font-size:13px; color:${C.muted};${last ? "" : ` border-bottom:1px solid ${C.rule};`}">${escapeHtml(label)}</td>
                  <td valign="top" style="padding:9px 0; font-size:14px; font-weight:600; color:${C.blue}; word-break:break-word;${last ? "" : ` border-bottom:1px solid ${C.rule};`}">${valueHtml}</td>
                </tr>`;
}

export function buildTicketEmailHtml({ name, email, ticketCode, category, receipt }: Omit<TicketEmailArgs, "to"> & { email: string }) {
  const safeName = escapeHtml(name);
  const mono = (value: string) => `<span style="font-family:${MONO}; letter-spacing:0.5px;">${escapeHtml(value)}</span>`;
  const p = `margin:0 0 14px 0; font-size:15px; line-height:1.7; color:${C.text};`;
  const siteLabel = SITE_URL.replace(/^https?:\/\//, "");
  const isGroup = receipt.participants.length > 1;

  const body = `${heroRows("You're in!")}
        <tr>
          <td class="px" style="padding:32px 40px 8px 40px;">
            <p style="${p}">Dear <strong style="color:${C.blue};">${safeName}</strong>,</p>
            <p style="margin:0 0 14px 0; font-size:20px; line-height:1.35; font-weight:700; color:${C.blue};">Welcome to APAC Bali 2027 – <em style="color:${C.coral};">The Next Frontier!</em></p>
            <p style="${p}">We are delighted to confirm that your registration and payment have been successfully received. Your place at the ${escapeHtml(event.tagline)} is now secured!</p>
            <p style="${p}">Get ready for two inspiring days of learning, fresh perspectives, meaningful conversations and connections with coaches, leaders and professionals from across the Asia Pacific and beyond.</p>
          </td>
        </tr>
        <tr>
          <td class="px" style="padding:16px 40px 0 40px;">${sectionHeading("Your conference details")}
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:16px; background-color:${C.tint}; border-left:6px solid ${C.blue};">
              <tr>
                <td style="padding:8px 20px;">
                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                    ${infoRow("Event", escapeHtml(event.tagline))}
                    ${infoRow("Theme", escapeHtml(event.name))}
                    ${infoRow("Date", escapeHtml(event.date))}
                    ${infoRow("Venue", `${escapeHtml(venue.name)}, ${escapeHtml(event.location)}`, true)}
                  </table>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td class="px" style="padding:36px 40px 0 40px;">${sectionHeading("Your digital conference ticket")}</td>
        </tr>
        <tr>
          <td class="px" style="padding:16px 40px 0 40px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:2px solid ${C.blue};">
              <tr>
                <td class="stack" align="center" valign="middle" width="236" style="padding:18px; background-color:#ffffff;">
                  <img src="cid:ticket-qr" width="200" height="200" alt="Your check-in QR code" style="display:block; width:200px; height:200px; border:0;" />
                </td>
                <td class="stack" valign="middle" style="padding:18px 20px; background-color:${C.cream};">
                  <p style="margin:0 0 2px 0; font-size:12px; font-weight:700; letter-spacing:1px; text-transform:uppercase; color:${C.coral};">Participant</p>
                  <p style="margin:0 0 12px 0; font-size:17px; font-weight:700; color:${C.blue};">${safeName}</p>
                  <p style="margin:0 0 2px 0; font-size:12px; font-weight:700; letter-spacing:1px; text-transform:uppercase; color:${C.coral};">Registration ID</p>
                  <p style="margin:0 0 12px 0; font-size:15px; font-weight:700; color:${C.blue}; word-break:break-all;">${mono(ticketCode)}</p>
                  <p style="margin:0 0 2px 0; font-size:12px; font-weight:700; letter-spacing:1px; text-transform:uppercase; color:${C.coral};">Ticket category</p>
                  <p style="margin:0; font-size:15px; font-weight:600; color:${C.blue};">${escapeHtml(category)}</p>
                </td>
              </tr>
            </table>
            <p style="margin:16px 0 8px 0; font-size:14px; line-height:1.65; color:${C.text};">Please present this QR code at the conference registration desk for a smooth and convenient check-in. You may show it directly from your mobile device or bring a printed copy.</p>
            <p style="margin:0; font-size:13px; line-height:1.6; color:${C.muted};"><strong style="color:${C.coral};">Keep it safe:</strong> your QR code is unique to your registration. Please do not share it with others.</p>
          </td>
        </tr>
        <tr>
          <td class="px" style="padding:36px 40px 0 40px;">${sectionHeading("Registration & payment receipt")}
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:16px; background-color:${C.tint}; border-left:6px solid ${C.blue};">
              <tr>
                <td style="padding:8px 20px;">
                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                    ${infoRow("Receipt number", mono(receipt.receiptNumber))}
                    ${infoRow("Registration ID", mono(ticketCode))}
                    ${infoRow("Participant name", safeName)}
                    ${infoRow("Email address", escapeHtml(email))}
                    ${infoRow("Ticket category", escapeHtml(category))}
                    ${infoRow("Quantity", `${receipt.quantity} ticket${receipt.quantity > 1 ? "s" : ""}`)}
                    ${isGroup ? infoRow("Registered participants", receipt.participants.map(escapeHtml).join("<br />")) : ""}
                    ${infoRow("Payment date", escapeHtml(formatPaymentDate(receipt.paidAt)))}
                    ${receipt.amount === null ? "" : infoRow(
                      "Total amount paid",
                      Number(receipt.amount) === 0
                        ? `<span style="font-size:18px; font-weight:700;">Complimentary</span>`
                        : `<span style="font-size:18px; font-weight:700;">${escapeHtml(formatMoney(receipt.amount, receipt.currency))}</span>${
                        otherCurrencyLine(receipt)
                          ? `<br /><span style="font-size:13px; font-weight:600; color:${C.text};">${escapeHtml(otherCurrencyLine(receipt))}</span>`
                          : ""
                      }`,
                    )}
                    ${infoRow("Payment status", `<span style="display:inline-block; padding:3px 10px; background-color:${C.teal}; color:${C.night}; font-size:12px; font-weight:700; letter-spacing:1px;">PAID – CONFIRMED</span>`, true)}
                  </table>
                </td>
              </tr>
            </table>
            <p style="margin:12px 0 0 0; font-size:13px; color:${C.muted};">Your payment includes applicable Indonesian taxes.</p>
          </td>
        </tr>
        <tr>
          <td class="px" style="padding:36px 40px 0 40px;">${sectionHeading("What's next?")}
            <p style="margin:16px 0 0 0; font-size:15px; line-height:1.7; color:${C.text};">Stay tuned for exciting programme announcements, speaker highlights, accommodation information and everything you need to prepare for your Bali experience.</p>
          </td>
        </tr>
        <tr>
          <td class="px" style="padding:36px 40px 0 40px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:${C.coral};">
              <tr>
                <td style="padding:28px 28px 22px 28px;">
                  <p style="margin:0 0 10px 0; font-size:20px; line-height:1.3; font-weight:700; text-transform:uppercase; color:${C.night};">Great experiences are even better <em style="color:#ffffff;">when shared</em></p>
                  <p style="margin:0 0 20px 0; font-size:14px; line-height:1.65; color:${C.night};">Invite a friend, colleague or fellow coach to join you in Bali. Together, discover new perspectives, build meaningful connections and explore the next frontier of coaching, leadership and human development.</p>
                  <p style="margin:0 0 12px 0; font-size:12px; font-weight:700; letter-spacing:1px; text-transform:uppercase; color:#ffffff;">Invite a friend – share the conference</p>
                  ${shareButtons()}
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td class="px" style="padding:32px 40px 36px 40px;">
            <p style="margin:0 0 18px 0; font-size:16px; font-weight:700; color:${C.blue};">We look forward to welcoming you to Bali!</p>
            <p style="margin:0; font-size:15px; line-height:1.6; color:${C.text};">Warm regards,<br /><strong style="color:${C.blue};">APAC Bali 2027 Organising Committee</strong></p>
          </td>
        </tr>
        <tr>
          <td class="px" style="background-color:${C.night}; padding:24px 40px;">
            <p style="margin:0 0 4px 0; font-size:13px; font-weight:700; color:#ffffff;">${escapeHtml(event.organizer)} (APAC)</p>
            <p style="margin:0 0 10px 0; font-size:12px; color:#c9d3e3;">Official Local Strategic Partner: Loop Institute of Coaching</p>
            <p style="margin:0; font-size:12px; line-height:1.6; color:#c9d3e3;"><a href="${SITE_URL}" style="color:${C.yellow}; text-decoration:underline;">${escapeHtml(siteLabel)}</a> &nbsp;|&nbsp; <a href="mailto:${escapeHtml(event.email)}" style="color:${C.yellow}; text-decoration:underline;">${escapeHtml(event.email)}</a></p>
          </td>
        </tr>`;

  return emailDocument({
    title: "You're In! Registration & Payment Confirmation | APAC Bali 2027",
    preheader: `Your place at APAC Bali 2027 is secured. Your check-in QR code and receipt are inside.`,
    body,
  });
}

// First name for the subject line; the full name when the first word is an
// initial or title ("M. Kurnia Siregar", "Dr Sandy Chen").
function greetingName(fullName: string): string {
  const first = fullName.trim().split(/\s+/)[0] ?? "";
  return first.length < 3 || first.endsWith(".") ? fullName.trim() : first;
}

export async function sendTicketEmail({ to, ...details }: TicketEmailArgs) {
  const from = process.env.EMAIL_FROM;
  if (!from) {
    throw new Error("Missing EMAIL_FROM");
  }

  const qrBuffer = await QRCode.toBuffer(details.ticketCode, { width: 400, margin: 2 });
  const resend = getResendClient();

  // Resend reports API failures (unverified domain, test sender, bad key) in
  // `error` instead of throwing, so surface them — callers count rejections.
  const { error } = await resend.emails.send({
    from,
    to,
    subject: `You're In, ${greetingName(details.name)}! Registration & Payment Confirmation | APAC Bali 2027`,
    html: buildTicketEmailHtml({ ...details, email: to }),
    attachments: [
      {
        filename: "ticket-qr.png",
        content: qrBuffer,
        contentId: "ticket-qr",
      },
    ],
  });
  if (error) {
    console.error(`Resend rejected the ticket email to ${to}:`, error);
    throw new Error(`Resend: ${error.message}`);
  }
}

export type AdminNotificationOrder = {
  provider: "paypal" | "xendit" | "manual";
  // Team note, shown on manual registrations.
  note?: string | null;
  amount: string | number;
  currency: string;
  paymentReference: string;
  quantity: number;
};

export type AdminNotificationAttendee = {
  name: string;
  email: string;
  phone: string;
  country: string;
  company: string;
  emergencyContactName?: string | null;
  emergencyContactPhone?: string | null;
  jobTitle?: string | null;
  dietary?: string | null;
  accessibility?: string | null;
  additional?: string | null;
  ticketCode: string;
  isMember: boolean;
  memberId: string | null;
};

// 6127900 IDR → "6,127,900"; 425 SGD → "425.00". Falls back to the raw value.
function formatOrderAmount(order: AdminNotificationOrder): string {
  const amount = Number(order.amount);
  if (!Number.isFinite(amount)) return String(order.amount);
  const decimals = order.currency === "IDR" ? 0 : 2;
  return amount.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

// One label/value line; stays two columns even on phones (short labels).
function detailRow(label: string, valueHtml: string) {
  return `
                <tr>
                  <td valign="top" width="38%" style="padding:6px 12px 6px 0; font-size:13px; color:${C.muted};">${escapeHtml(label)}</td>
                  <td valign="top" style="padding:6px 0; font-size:14px; color:${C.text}; word-break:break-word;">${valueHtml}</td>
                </tr>`;
}

export function buildAdminNotificationHtml({
  order,
  attendees,
}: {
  order: AdminNotificationOrder;
  attendees: AdminNotificationAttendee[];
}) {
  const providerLabel = { paypal: "PayPal", xendit: "Xendit", manual: "manual" }[order.provider];
  const mono = (value: string) =>
    `<span style="font-family:${MONO}; font-size:13px;">${escapeHtml(value)}</span>`;

  // Each attendee is its own stacked card, so the email reads on a phone
  // instead of forcing a seven-column table sideways.
  const attendeeCards = attendees
    .map(
      (attendee, i) => `
        <tr>
          <td class="px" style="padding:0 40px 16px 40px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid ${C.rule}; border-top:4px solid ${C.teal};">
              <tr>
                <td style="padding:14px 16px;">
                  <p style="margin:0 0 8px 0; font-size:12px; font-weight:700; letter-spacing:1px; text-transform:uppercase; color:${C.coral};">Attendee ${i + 1}</p>
                  <p style="margin:0 0 8px 0; font-size:17px; font-weight:700; color:${C.blue};">${escapeHtml(attendee.name)}</p>
                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                    ${detailRow("Email", `<a href="mailto:${escapeHtml(attendee.email)}" style="color:${C.blue};">${escapeHtml(attendee.email)}</a>`)}
                    ${detailRow("Phone", escapeHtml(attendee.phone))}
                    ${detailRow("Country", escapeHtml(attendee.country))}
                    ${detailRow("Organisation", escapeHtml(attendee.company))}
                    ${attendee.emergencyContactName ? detailRow("Emergency contact", `${escapeHtml(attendee.emergencyContactName)}${attendee.emergencyContactPhone ? ` · ${escapeHtml(attendee.emergencyContactPhone)}` : ""}`) : ""}
                    ${attendee.jobTitle ? detailRow("Job title", escapeHtml(attendee.jobTitle)) : ""}
                    ${attendee.dietary ? detailRow("Dietary", escapeHtml(attendee.dietary)) : ""}
                    ${attendee.accessibility ? detailRow("Accessibility", escapeHtml(attendee.accessibility)) : ""}
                    ${attendee.additional ? detailRow("Other notes", escapeHtml(attendee.additional)) : ""}
                    ${detailRow("Member", attendee.isMember ? `Yes · ${escapeHtml(attendee.memberId ?? "")}` : "No")}
                    ${detailRow("Ticket code", mono(attendee.ticketCode))}
                  </table>
                </td>
              </tr>
            </table>
          </td>
        </tr>`
    )
    .join("");

  const body = `${heroRows(`New ${providerLabel} registration`, 30)}
        <tr>
          <td class="px" style="padding:28px 40px 8px 40px;">
            <p style="margin:0 0 4px 0; font-size:12px; font-weight:700; letter-spacing:1px; text-transform:uppercase; color:${C.coral};">Amount paid</p>
            <p style="margin:0 0 16px 0; font-size:28px; font-weight:700; color:${C.blue};">${escapeHtml(formatOrderAmount(order))} ${escapeHtml(order.currency)}</p>
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:${C.tint}; border-left:6px solid ${C.blue};">
              <tr>
                <td style="padding:12px 16px;">
                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                    ${detailRow("Tickets", `${order.quantity} ticket${order.quantity > 1 ? "s" : ""}`)}
                    ${detailRow("Provider", providerLabel)}
                    ${detailRow("Payment ref", mono(order.paymentReference))}
                    ${order.note ? detailRow("Note", escapeHtml(order.note)) : ""}
                  </table>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td class="px" style="padding:20px 40px 12px 40px;">
            <p style="margin:0; font-size:13px; font-weight:700; letter-spacing:1px; text-transform:uppercase; color:${C.blue};">Attendees</p>
          </td>
        </tr>${attendeeCards}
        <tr><td style="height:16px; line-height:16px; font-size:0;">&nbsp;</td></tr>${footerRows()}`;

  return emailDocument({
    title: `New ${providerLabel} registration`,
    preheader: `${order.quantity} ticket${order.quantity > 1 ? "s" : ""} · ${order.amount} ${order.currency} via ${providerLabel}`,
    body,
  });
}

// Internal record-keeping notification — sent to the team, not the buyer.
// Best-effort: never throws, so a misconfigured/failing admin email can
// never break the actual purchase flow. Call it after the buyer-facing
// ticket emails have already gone out.
export async function sendAdminNotification({
  order,
  attendees,
}: {
  order: AdminNotificationOrder;
  attendees: AdminNotificationAttendee[];
}) {
  const to = process.env.ADMIN_NOTIFICATION_EMAIL;
  const from = process.env.EMAIL_FROM;
  if (!to || !from) {
    console.error("Skipping admin notification: ADMIN_NOTIFICATION_EMAIL or EMAIL_FROM not configured");
    return;
  }

  try {
    const resend = getResendClient();
    const { error } = await resend.emails.send({
      from,
      to,
      subject: `[${order.provider}] New registration — ${order.quantity} ticket${order.quantity > 1 ? "s" : ""}, ${order.amount} ${order.currency}`,
      html: buildAdminNotificationHtml({ order, attendees }),
    });
    if (error) {
      console.error("Resend rejected the admin notification email:", error);
    }
  } catch (error) {
    console.error("Failed to send admin notification email", error);
  }
}
