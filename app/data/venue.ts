export const venue = {
  name: "Bintang Bali Resort",
  address: "South Kuta, Bali, Indonesia",
  description:
    "Experience the warmth of Bali, lush tropical gardens, a beautiful beachfront and breathtaking sunsets — an inspiring setting that invites reflection, meaningful connections and new discoveries.",
  // Google Maps search for the venue.
  mapUrl: "https://www.google.com/maps/search/?api=1&query=Bintang+Bali+Resort+Kuta",
};

// Official travel partner. Hotels, tours and airport transfers are booked,
// invoiced and supported by them on their own microsite (rates there are
// still being updated), so the site links to it rather than copying prices.
const travelPartnerSite = "https://melalibalidmc.com/loop-apac-2027/en/";

export const travelPartner = {
  name: "Melali Bali DMC",
  url: travelPartnerSite,
  bookingUrl: `${travelPartnerSite}booking/`,
  hotelsUrl: `${travelPartnerSite}#hotels`,
  toursUrl: `${travelPartnerSite}#tours`,
  transfersUrl: `${travelPartnerSite}#transfers`,
  // Their WhatsApp, for holiday, hotel, tour and transfer questions.
  whatsappUrl: "https://wa.me/6281805305075",
  hotelCount: 9,
  tourCount: 10,
  // Tours run the days before and after the conference.
  tourDates: "21 and 24 September 2027",
};

export type Hotel = {
  id: string;
  name: string;
  distance: string;
  description: string;
};

export const hotels: Hotel[] = [
  {
    id: "hotel-1",
    name: "Partner Hotel 1",
    distance: "TBA",
    description: "Hotel details to be announced.",
  },
  {
    id: "hotel-2",
    name: "Partner Hotel 2",
    distance: "TBA",
    description: "Hotel details to be announced.",
  },
  {
    id: "hotel-3",
    name: "Partner Hotel 3",
    distance: "TBA",
    description: "Hotel details to be announced.",
  },
  {
    id: "hotel-4",
    name: "Partner Hotel 4",
    distance: "TBA",
    description: "Hotel details to be announced.",
  },
];

export type Attraction = {
  id: string;
  name: string;
  description: string;
};

export const attractions: Attraction[] = [
  {
    id: "attraction-1",
    name: "Local Attraction 1",
    description: "Attraction details to be announced.",
  },
  {
    id: "attraction-2",
    name: "Local Attraction 2",
    description: "Attraction details to be announced.",
  },
  {
    id: "attraction-3",
    name: "Local Attraction 3",
    description: "Attraction details to be announced.",
  },
  {
    id: "attraction-4",
    name: "Local Attraction 4",
    description: "Attraction details to be announced.",
  },
];

export type LocalEvent = {
  id: string;
  name: string;
  date: string;
  description: string;
};

export const nearbyEvents: LocalEvent[] = [
  {
    id: "local-event-1",
    name: "Local Event 1",
    date: "TBA",
    description: "Event details to be announced.",
  },
  {
    id: "local-event-2",
    name: "Local Event 2",
    date: "TBA",
    description: "Event details to be announced.",
  },
  {
    id: "local-event-3",
    name: "Local Event 3",
    date: "TBA",
    description: "Event details to be announced.",
  },
];
