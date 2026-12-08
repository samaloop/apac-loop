// Registration Terms & Conditions, from the Website Editorial Master
// (section 09), word for word except where a decision since then changed the
// facts (marked with the same notes as app/data/faq.ts):
// - "info@....." → info@apacconference2027.com (with an email link).
// - 3. Payment: PayPal charges SGD; Xendit (Indonesian methods) charges IDR.
// - 7. Group Pass is exactly 3 people; larger groups contact the team.
// The document's checklist still asks for a legal review of these terms.

export type TermsClause = {
  title: string;
  paragraphs: string[];
  contact?: boolean;
};

export type TermsPart = {
  id: string;
  title: string;
  clauses: TermsClause[];
};

export const termsIntro =
  "We look forward to welcoming you to the APAC Coaching Conference Bali 2027. To ensure a smooth and enjoyable experience for everyone, please review the following terms and conditions.";

export const termsParts: TermsPart[] = [
  {
    id: "registration",
    title: "Registration terms",
    clauses: [
      {
        title: "Registration and Eligibility",
        paragraphs: [
          "Registration is subject to availability and successful payment. Please ensure that your registration details are accurate and complete. APAC Member tickets are subject to applicable membership eligibility requirements.",
        ],
      },
      {
        title: "Ticket Pricing and Inclusions",
        paragraphs: [
          "All ticket prices are quoted in Singapore Dollars (SGD) and include applicable Indonesian taxes. Every conference pass includes access to the two-day onsite conference, Conference Kit and APAC Cultural Dinner on 22 September 2027.",
          "Travel, accommodation and personal expenses are not included.",
        ],
      },
      {
        title: "Payment and Currency Conversion",
        paragraphs: [
          "Payments made with PayPal are charged in Singapore Dollars (SGD). Payments made with Indonesian payment methods through Xendit are charged in Indonesian Rupiah (IDR) based on the applicable exchange rate on the date of transaction. Any additional bank, international transaction or currency conversion charges imposed by your bank or payment provider will be your responsibility.",
        ],
      },
      {
        title: "Participant Cancellations",
        paragraphs: [
          "We understand that personal circumstances and travel plans may change. However, conference tickets are non-refundable once payment is completed.",
          "If you are unable to attend, you may transfer your ticket in accordance with our ticket transfer policy, subject to applicable law and the organiser cancellation provisions.",
        ],
      },
      {
        title: "Ticket Transfers",
        paragraphs: [
          "You may transfer your ticket to another eligible participant by notifying the Organising Committee in writing no later than 15 September 2027, seven calendar days before the conference.",
          "Please provide the replacement participant's full name, email address, contact number and required registration details. All transfers are subject to verification and confirmation.",
        ],
        contact: true,
      },
      {
        title: "Transfer of APAC Member Tickets",
        paragraphs: [
          "To maintain the benefits of APAC membership, a replacement non-member must either become an eligible APAC member or pay the applicable difference between the Member and Non-Member ticket rates before the transfer is confirmed.",
        ],
      },
      {
        title: "Group Registration",
        paragraphs: [
          "We encourage shared learning through our special Group Pass rate, available for three participants.",
          "For larger groups, please contact us at info@apacconference2027.com. We will be happy to assist with your group or corporate registration arrangements.",
        ],
        contact: true,
      },
      {
        title: "Programme Changes",
        paragraphs: [
          "We are committed to delivering a meaningful and enriching conference experience. Where necessary, the Organising Committee reserves the right to make reasonable changes to speakers, programme, session formats, timings or venue.",
          "Significant changes will be communicated in a timely manner and do not automatically entitle participants to a refund, subject to applicable law.",
        ],
      },
    ],
  },
  {
    id: "event-changes",
    title: "Event changes and force majeure",
    clauses: [
      {
        title: "Force Majeure",
        paragraphs: [
          "While we are committed to delivering the conference as planned, the Organising Committee reserves the right to postpone, reschedule, relocate or cancel the event due to circumstances beyond its reasonable control.",
          "These may include natural disasters, extreme weather, earthquakes, volcanic activity, public health emergencies, government restrictions, security threats, civil disturbances or major transport disruptions that make the conference unsafe, impracticable or impossible to deliver.",
        ],
      },
      {
        title: "Rescheduling",
        paragraphs: [
          "If the conference is postponed or rescheduled due to force majeure, your registration will remain valid for the new dates at no additional registration cost.",
          "If you are unable to attend on the new dates, you may transfer your ticket to another eligible participant, subject to the revised transfer deadline and applicable terms. Any additional arrangements will be communicated directly.",
        ],
      },
      {
        title: "Permanent Cancellation Due to Force Majeure",
        paragraphs: [
          "If the conference cannot reasonably be rescheduled, we will do our best to ensure fair and reasonable arrangements regarding refunds, registration credits or alternative options, taking into account applicable law, contractual commitments, recoverable event costs and the circumstances of cancellation.",
        ],
      },
      {
        title: "Cancellation by the Organiser",
        paragraphs: [
          "In the unlikely event that the conference is permanently cancelled by the organiser for reasons other than force majeure, you will be entitled to a refund of the conference registration fee paid.",
        ],
      },
      {
        title: "Travel and Accommodation Expenses",
        paragraphs: [
          "We strongly encourage you to arrange flexible travel and accommodation bookings and suitable travel insurance.",
          "The organiser is not responsible for personal expenses, including flights, accommodation, visas, transportation or insurance, arising from event changes, postponement or cancellation, except where required by applicable law.",
        ],
      },
      {
        title: "Communication",
        paragraphs: [
          "We are committed to keeping you informed. Any significant changes will be communicated through the official conference website and/or the email address provided during registration.",
        ],
      },
      {
        title: "Photography and Privacy",
        paragraphs: [
          "Photography and videography may take place throughout the conference to capture and share our collective experience for event documentation and communication purposes.",
          "Your personal information will be handled in accordance with our published Privacy Notice and applicable law. If you have specific concerns, please contact our conference team.",
        ],
        contact: true,
      },
      {
        title: "Acceptance and Enquiries",
        paragraphs: [
          "By completing your registration and payment, you acknowledge that you have read, understood and agreed to these Terms & Conditions.",
          "Should you have any questions or require assistance, our conference team will be happy to help.",
          "Email: info@apacconference2027.com",
        ],
        contact: true,
      },
    ],
  },
];

export const termsClosing =
  "We look forward to welcoming you to Bali for an inspiring and memorable conference experience.";
