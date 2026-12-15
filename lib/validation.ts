import { currentTier, getPricingTier, GROUP_MAX_SIZE } from "@/app/data/pricing";

export type RegistrationFields = {
  name?: string;
  email?: string;
  phone?: string;
  country?: string;
  company?: string;
  ticketType?: string;
  isMember?: boolean;
  memberId?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  // Optional extras.
  jobTitle?: string;
  dietary?: string;
  accessibility?: string;
  additional?: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Group Pass maximum; larger groups contact the team.
export const MAX_TICKETS_PER_ORDER = GROUP_MAX_SIZE;

// Upper bounds on each free-text field. These stop a malicious/buggy client
// from sending megabyte-sized values that get stored in the DB and pasted
// into confirmation emails. Generous enough for any real attendee.
const MAX_LENGTHS = {
  name: 120,
  email: 160,
  phone: 40,
  country: 80,
  company: 160,
  memberId: 60,
  emergencyContactName: 120,
  emergencyContactPhone: 40,
  jobTitle: 120,
  // Ticked options plus up to 300 characters of details.
  dietary: 500,
  // "Yes: " plus up to 300 characters of details.
  accessibility: 320,
  additional: 500,
} as const;

// `anyTier` skips the "on sale today" check: used at PayPal capture, where the
// price was already agreed at create-order and a tier may have just ended.
export function validateRegistrationFields(fields: RegistrationFields, anyTier = false): string | null {
  const { name, email, phone, country, company, ticketType, isMember, memberId } = fields;
  if (!name?.trim()) return "Name is required";
  if (name.length > MAX_LENGTHS.name) return `Name must be ${MAX_LENGTHS.name} characters or fewer`;
  if (!email?.trim() || !EMAIL_PATTERN.test(email.trim())) return "A valid email is required";
  if (email.length > MAX_LENGTHS.email) return `Email must be ${MAX_LENGTHS.email} characters or fewer`;
  if (!phone?.trim()) return "Phone is required";
  if (phone.length > MAX_LENGTHS.phone) return `Phone must be ${MAX_LENGTHS.phone} characters or fewer`;
  if (!country?.trim()) return "Country is required";
  if (country.length > MAX_LENGTHS.country) return `Country must be ${MAX_LENGTHS.country} characters or fewer`;
  if (!company?.trim()) return "Organisation is required";
  if (company.length > MAX_LENGTHS.company) return `Organisation must be ${MAX_LENGTHS.company} characters or fewer`;
  const { emergencyContactName, emergencyContactPhone } = fields;
  if (!emergencyContactName?.trim()) return "Emergency contact name is required";
  if (emergencyContactName.length > MAX_LENGTHS.emergencyContactName) return `Emergency contact name must be ${MAX_LENGTHS.emergencyContactName} characters or fewer`;
  if (!emergencyContactPhone || emergencyContactPhone.replace(/\D/g, "").length < 7) return "Emergency contact phone is required";
  if (emergencyContactPhone.length > MAX_LENGTHS.emergencyContactPhone) return `Emergency contact phone must be ${MAX_LENGTHS.emergencyContactPhone} characters or fewer`;
  for (const key of ["jobTitle", "dietary", "accessibility", "additional"] as const) {
    const value = fields[key];
    if (value !== undefined && typeof value !== "string") return "Invalid optional details";
    if (value && value.length > MAX_LENGTHS[key]) return `Optional details must be ${MAX_LENGTHS[key]} characters or fewer`;
  }
  // Only the tier on sale today can be bought (no ended Early Bird prices).
  if (!ticketType?.trim() || (anyTier ? !getPricingTier(ticketType) : ticketType !== currentTier().id)) {
    return "This ticket period has changed. Please reload the page and try again.";
  }
  // Shape check only: the real membership check is server-side against the
  // APAC verification record (lib/apac.ts), which also supplies the stored ID.
  if (isMember && !memberId?.trim()) return "Member ID is required for member pricing";
  if (memberId && memberId.length > MAX_LENGTHS.memberId) {
    return `Member ID must be ${MAX_LENGTHS.memberId} characters or fewer`;
  }
  return null;
}

export function validateTickets(tickets: RegistrationFields[] | undefined, anyTier = false): string | null {
  if (!tickets || tickets.length === 0) return "At least one ticket is required";
  if (tickets.length > MAX_TICKETS_PER_ORDER) {
    return `A maximum of ${MAX_TICKETS_PER_ORDER} tickets is allowed per order`;
  }
  for (let i = 0; i < tickets.length; i++) {
    const error = validateRegistrationFields(tickets[i], anyTier);
    if (error) return `Attendee ${i + 1}: ${error}`;
  }
  return null;
}
