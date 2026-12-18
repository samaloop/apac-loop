// Dietary options, in the order of APAC_Bali_2027_Dietary_Registration.docx.
// Shared by the registration form and the manual registration page.
// "No Dietary Restrictions" can't be combined with any other option.
export const NO_DIETARY = "No Dietary Restrictions";
export const DIETARY_OPTIONS = [
  NO_DIETARY,
  "Halal",
  "Vegetarian",
  "Vegan",
  "Jain Vegetarian",
  "Gluten-Free",
  "Dairy-Free",
  "Kosher",
  "Food Allergies / Intolerances",
  "Other",
] as const;
export type DietaryOption = (typeof DIETARY_OPTIONS)[number];
// Ticking either of these asks for details.
export const DIETARY_NEEDS_DETAILS: DietaryOption[] = ["Food Allergies / Intolerances", "Other"];

// Picks an option, keeping "No Dietary Restrictions" exclusive.
export function toggleDietaryOption(selected: DietaryOption[], option: DietaryOption): DietaryOption[] {
  const next = selected.includes(option)
    ? selected.filter((o) => o !== option)
    : option === NO_DIETARY
      ? [NO_DIETARY]
      : [...selected.filter((o) => o !== NO_DIETARY), option];
  return DIETARY_OPTIONS.filter((o) => next.includes(o));
}

// Stored as one line in tickets.dietary_requirements, e.g.
// "Halal, Food Allergies / Intolerances. Details: severe peanut allergy".
export function dietaryText(options: DietaryOption[], details: string): string {
  const needsDetails = options.some((option) => DIETARY_NEEDS_DETAILS.includes(option));
  const text = options.join(", ");
  return needsDetails && details.trim() ? `${text}. Details: ${details.trim()}` : text;
}
