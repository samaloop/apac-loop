// Help & FAQ, from the Website Editorial Master (section 08), word for word
// except where a decision since then changed the facts:
// - "info@....." → info@apacconference2027.com; `contact` adds an email link under the answer.
// - Currency: PayPal charges SGD, Xendit (Indonesian methods) charges IDR.
// - Group Pass is exactly 3 people; larger groups contact the team.
// - Hotels: special rates are with our travel partner, Melali Bali DMC.
// - Venue & travel answers follow APAC_Bali_2027_Travel_FAQ.docx (Dec 2026).

export type FaqItem = {
  question: string;
  // Paragraphs of the answer.
  answer: string[];
  // Optional bullet list shown after the first paragraph.
  list?: string[];
  // Show a "Contact our conference team" link under the answer.
  contact?: boolean;
  // Show a link to the travel partner's site under the answer.
  travelPartner?: boolean;
};

export type FaqGroup = {
  id: string;
  title: string;
  intro?: string;
  items: FaqItem[];
};

export const faqGroups: FaqGroup[] = [
  {
    id: "conference",
    title: "About the Conference & Learning Experience",
    items: [
      {
        question: "Who should attend the conference?",
        answer: [
          "The conference welcomes professional and aspiring coaches, executives, business leaders, HR and L&D professionals, educators, consultants and anyone passionate about human development, leadership and transformation.",
        ],
      },
      {
        question: "Do I need to be a certified coach to attend?",
        answer: [
          "Not at all! Anyone interested in coaching, leadership, organisational development and people development is welcome.",
        ],
      },
      {
        question: "I am a business leader, not a coach. How will I benefit?",
        answer: [
          "Discover fresh perspectives and practical insights for developing people, strengthening leadership capabilities, building coaching cultures and navigating organisational transformation.",
          "Take away meaningful insights that you can apply within your team and organisation.",
        ],
      },
      {
        question: "Do I need to be an APAC member to attend?",
        answer: [
          "No. Both APAC members and non-members are warmly welcome. Eligible APAC members enjoy exclusive preferential ticket rates.",
        ],
      },
      {
        question: "What is the official language of the conference?",
        answer: [
          "English is the official language of the conference. All keynote presentations, breakout sessions, facilitated discussions and learning content will be delivered in English.",
        ],
      },
      {
        question: "Will the conference be available online or in a hybrid format?",
        answer: [
          "No. The conference is exclusively an in-person experience, with all sessions conducted onsite at Bintang Bali Resort.",
          "We believe in the power of face-to-face interactions, immersive learning and authentic human connections.",
        ],
      },
      {
        question: "What can I expect over the two days?",
        answer: [
          "Expect an inspiring combination of keynote presentations, interactive parallel breakout sessions, experiential learning, thematic conversations and meaningful networking opportunities with coaches, leaders and professionals from across Asia Pacific and beyond.",
          "Come ready to learn, challenge your perspectives and discover new possibilities.",
        ],
      },
      {
        question: "Can I choose which breakout sessions to attend?",
        answer: [
          "Yes. You are welcome to choose breakout sessions that align with your interests and professional development priorities, subject to session capacity.",
          "Details regarding session selection and any advance registration requirements will be communicated closer to the conference date.",
        ],
      },
      {
        question: "Will I receive a Certificate of Attendance?",
        answer: [
          "Details regarding the Certificate of Attendance and applicable eligibility requirements will be communicated once confirmed.",
        ],
      },
      {
        question: "Will I earn ICF Continuing Coach Education (CCE) units?",
        answer: [
          "Details regarding ICF Continuing Coach Education (CCE) units, including the number and categories of eligible units, will be announced once confirmed.",
        ],
      },
      {
        question: "Will presentation slides or session recordings be available?",
        answer: [
          "The availability of presentation slides, session recordings and additional learning resources will be communicated separately, subject to speaker consent and intellectual property considerations.",
        ],
      },
      {
        question: "Will I have opportunities to network with speakers and fellow delegates?",
        answer: [
          "Absolutely! The conference is designed to encourage meaningful connections through interactive sessions, networking breaks, informal conversations and our special APAC Cultural Dinner.",
          "Beyond learning, this is an opportunity to exchange perspectives, build professional relationships and expand your international network.",
        ],
      },
    ],
  },
  {
    id: "tickets",
    title: "Registration, Tickets & Payment",
    items: [
      {
        question: "What is included in my conference ticket?",
        answer: ["Your conference ticket includes:"],
        list: [
          "Full access to the two-day onsite conference",
          "Keynote presentations and breakout sessions",
          "Experiential learning and thematic conversations",
          "Professional networking opportunities",
          "Conference Kit",
          "Lunches and refreshments",
          "APAC Cultural Dinner on 22 September 2027",
          "Applicable Indonesian taxes",
        ],
      },
      {
        question: "Are flights and accommodation included?",
        answer: [
          "No. Flights, accommodation, airport transfers, travel insurance and personal expenses are not included in the conference ticket price.",
        ],
      },
      {
        question: "Are taxes included in the ticket price?",
        answer: ["Yes. All conference ticket prices are inclusive of applicable Indonesian taxes."],
      },
      {
        question: "In which currency will I be charged?",
        answer: [
          "All ticket prices are quoted in Singapore Dollars (SGD). If you pay with PayPal, you are charged in SGD. If you pay with an Indonesian payment method through Xendit (bank transfer, QRIS, e-wallet or card), you are charged in Indonesian Rupiah (IDR), based on the applicable exchange rate on the date of transaction.",
        ],
      },
      {
        question: "Are there any additional payment charges?",
        answer: [
          "Any additional bank charges, international transaction fees or currency conversion fees imposed by your bank or payment service provider will be your responsibility.",
        ],
      },
      {
        question: "What payment methods are accepted?",
        answer: ["Available payment methods will be displayed during the registration and checkout process."],
      },
      {
        question: "Can my organisation pay for my registration or request an invoice?",
        answer: [
          "Yes. For corporate payment arrangements, invoices or payment receipts, please contact our conference team at info@apacconference2027.com. We will be happy to assist you.",
        ],
        contact: true,
      },
      {
        question: "Can I register with my team?",
        answer: [
          "Absolutely! Bring your colleagues, team members or fellow coaches and enjoy our special Group Pass rate for three participants.",
          "For larger groups, please contact us directly at info@apacconference2027.com for group and corporate registration arrangements.",
          "Learn together, share new perspectives and bring fresh insights back to your organisation.",
        ],
        contact: true,
      },
      {
        question: "Can I join APAC to enjoy the member rate?",
        answer: [
          "Absolutely! APAC welcomes anyone with an interest in coaching, whether you are a professional coach, a leader or simply passionate about human development.",
          "You are welcome to join APAC before purchasing your conference ticket to enjoy the exclusive APAC Member rate.",
          "To become a member, please visit www.apacoaches.org.",
        ],
      },
      {
        question: "Are conference tickets refundable?",
        answer: [
          "We understand that personal circumstances and travel plans may change. However, conference tickets are non-refundable in cases of participant cancellation.",
          "For greater flexibility, you may transfer your ticket to another eligible participant, subject to our Terms & Conditions.",
        ],
      },
      {
        question: "Can I transfer my ticket to someone else?",
        answer: [
          "Yes. If you are unable to join us in Bali, you may transfer your ticket to another eligible participant.",
          "Please submit your request in writing to info@apacconference2027.com no later than 15 September 2027, seven calendar days before the conference. All transfers are subject to verification and confirmation.",
        ],
        contact: true,
      },
      {
        question: "Can I transfer my APAC Member ticket to a non-member?",
        answer: [
          "Yes. However, as the APAC Member rate is an exclusive membership benefit, the replacement participant must either become an eligible APAC member or pay the applicable difference between the APAC Member and Non-Member ticket rates before the transfer can be confirmed.",
        ],
      },
      {
        question: "What if I have completed my payment but have not received my registration confirmation?",
        answer: [
          "Please check your spam or junk email folder first.",
          "If you are still unable to locate your confirmation, please contact our conference team at info@apacconference2027.com with your registration details and proof of payment. We will be happy to assist you.",
        ],
        contact: true,
      },
    ],
  },
  {
    id: "venue",
    title: "Venue, Accommodation, Travel & Comfort",
    items: [
      {
        question: "Where will the conference take place?",
        answer: [
          "The conference will be held at Bintang Bali Resort, South Kuta, Bali, Indonesia, on 22–23 September 2027.",
          "Surrounded by lush tropical gardens, a beautiful beachfront and breathtaking sunsets, the resort offers an inspiring setting for learning, connection and discovery.",
        ],
      },
      {
        question: "Which airport should I fly into?",
        answer: [
          "I Gusti Ngurah Rai International Airport (DPS), Bali, which serves both international and domestic flights.",
        ],
      },
      {
        question: "How do I get to the conference venue?",
        answer: [
          "Bintang Bali Resort is conveniently located approximately 15–20 minutes by car from I Gusti Ngurah Rai International Airport (DPS).",
          "You can easily reach the resort by airport taxi, hotel transfer or ride-hailing services such as Grab. We recommend allowing additional travel time during peak traffic hours.",
          "For added convenience, you may also arrange airport transfers directly with our recommended travel partner, Melali Bali DMC. All enquiries, bookings and payments must be made directly with the provider.",
        ],
        travelPartner: true,
      },
      {
        question: "Is there a recommended hotel?",
        answer: [
          "We recommend staying at Bintang Bali Resort, our official conference venue, for convenient access to conference activities and more opportunities to connect with fellow participants.",
          "You are welcome to book your accommodation directly with the hotel or through your preferred online hotel booking platform. Alternatively, our recommended travel partner, Melali Bali DMC, can assist you with accommodation options and hotel reservations.",
          "All enquiries, bookings and payments should be handled directly with your chosen service provider and are subject to their respective terms and conditions.",
        ],
        travelPartner: true,
      },
      {
        question: "Do I have to stay at the conference hotel?",
        answer: [
          "Not at all. You are welcome to arrange your own accommodation according to your preferences and budget. You may book independently or seek assistance from Melali Bali DMC.",
        ],
      },
      {
        question: "Do I need a visa to enter Indonesia?",
        answer: [
          "Visa and entry requirements vary depending on your nationality. We recommend checking the latest official Indonesian Immigration guidance before making your travel arrangements.",
        ],
      },
      {
        question: "Can I request a visa invitation letter?",
        answer: [
          "If you require an invitation letter to support your visa application, please contact our conference team at info@apacconference2027.com. We will be happy to assist you with the applicable arrangements.",
        ],
        contact: true,
      },
      {
        question: "Should I purchase travel insurance?",
        answer: [
          "For your peace of mind, we strongly recommend arranging appropriate travel and medical insurance, along with flexible flight and accommodation bookings wherever possible.",
        ],
      },
      {
        question: "Can I extend my stay in Bali?",
        answer: [
          "Absolutely! Take the opportunity to discover Bali's rich cultural heritage, beautiful beaches, breathtaking landscapes, local cuisine and warm hospitality before or after the conference. You may explore independently or arrange your experience through Melali Bali DMC.",
          "Come for the conference. Stay for the experience.",
        ],
        travelPartner: true,
      },
      {
        question: "Can I arrange tours and sightseeing experiences?",
        answer: [
          "Absolutely! Bali offers a wide range of tour operators to suit your interests and budget. As an option, you may also explore the services offered by our travel partner, Melali Bali DMC, for private or group tours, sightseeing and cultural experiences.",
          "All services are optional and not included in your conference ticket. Enquiries, bookings and payments must be handled directly with your chosen service provider, subject to their respective terms and conditions. APAC assumes no responsibility for these arrangements or transactions.",
        ],
        travelPartner: true,
      },
      {
        question: "Who is responsible for my travel bookings?",
        answer: [
          "You are free to make your own travel arrangements, whether through our travel partner, Melali Bali DMC, or any other service provider of your choice. All travel services are optional and separate from your conference registration.",
          "All enquiries, bookings, payments, amendments, cancellations and refund requests must be handled directly with your chosen service provider and are subject to their respective terms and conditions.",
          "Responsibility for all travel arrangements rests solely with the booking party and the respective service provider. APAC and the Conference Organising Committee are not responsible or liable for any transactions, service delivery, cancellations, refunds, losses or disputes arising from these arrangements.",
          "We encourage you to review the service provider's terms and conditions carefully before confirming any booking or payment.",
        ],
      },
      {
        question: "What should I wear to the conference?",
        answer: [
          "Smart casual attire is recommended. Choose lightweight, comfortable clothing and bring a light layer for air-conditioned conference rooms.",
          "We highly recommend wearing comfortable walking shoes, as you will be strolling through the resort's beautiful tropical gardens when moving between session rooms.",
        ],
      },
      {
        question: "How far apart are the conference session rooms?",
        answer: [
          "Moving between some conference session rooms may involve a short walk of approximately 4–7 minutes through the resort's lush tropical gardens.",
          "Enjoy these moments of fresh air, beautiful surroundings and informal connections with fellow participants.",
        ],
      },
      {
        question: "What if I have mobility or accessibility requirements?",
        answer: [
          "We are committed to creating a welcoming and inclusive conference experience.",
          "If you have specific mobility or accessibility requirements, please contact our conference team in advance at info@apacconference2027.com so we can explore suitable arrangements to support your participation.",
        ],
        contact: true,
      },
      {
        question: "Will prayer facilities be available?",
        answer: [
          "Yes. Prayer facilities are available at the conference venue. Please feel free to approach our conference team for directions and assistance.",
        ],
      },
    ],
  },
  {
    id: "dinner",
    title: "Comfort, Cultural Dinner & Changes",
    items: [
      {
        question: "Can dietary requirements be accommodated?",
        answer: [
          "Please indicate any dietary requirements, including halal, vegetarian, vegan or food allergies, during registration or contact our conference team. We will work with the venue to accommodate your needs wherever possible.",
        ],
      },
      {
        question: "Will Wi-Fi be available?",
        answer: ["Information regarding Wi-Fi access at the conference venue will be shared with registered participants."],
      },
      {
        question: "What should I bring?",
        answer: [
          "Bring your registration confirmation, a notebook or digital device, a reusable water bottle and comfortable walking shoes.",
          "Most importantly, bring an open mind, a curious spirit and a willingness to explore new perspectives, embrace possibilities and connect meaningfully with others.",
        ],
      },
      {
        question: "Will photographs and videos be taken?",
        answer: [
          "Photography and videography may take place throughout the conference to capture and share our collective experience, in accordance with our Privacy Notice.",
          "If you have any specific concerns, please contact our conference team.",
        ],
      },
      {
        question: "What is the APAC Cultural Dinner?",
        answer: [
          "The APAC Cultural Dinner is a special evening celebrating the warmth of Indonesian hospitality and the rich cultural diversity of our international community.",
          "Delegates from participating countries will be invited to share and showcase their cultural heritage, creating an evening of meaningful connections and cross-cultural appreciation.",
        ],
      },
      {
        question: "When is the Cultural Dinner?",
        answer: [
          "The Cultural Dinner will take place on Wednesday evening, 22 September 2027, following the first day of the conference.",
        ],
      },
      {
        question: "Is the Cultural Dinner included in my conference ticket?",
        answer: ["Yes! The APAC Cultural Dinner is included in all conference ticket categories at no additional cost."],
      },
      {
        question: "Can I participate in cultural sharing?",
        answer: [
          "Absolutely! We warmly encourage delegates from participating countries to share and showcase their cultural heritage. Further information on how to participate will be communicated closer to the conference date.",
        ],
      },
      {
        question: "What should I wear to the Cultural Dinner?",
        answer: [
          "We warmly encourage you to wear traditional or culturally inspired attire representing your own country or cultural heritage.",
          "Let us celebrate our diversity through the colours, traditions and stories that connect us.",
        ],
      },
      {
        question: "Can I bring an accompanying guest to the Cultural Dinner?",
        answer: [
          "Yes, accompanying guests are welcome, subject to availability and an additional charge.",
          "Please contact our conference team at info@apacconference2027.com for guest registration, pricing and further arrangements.",
        ],
        contact: true,
      },
      {
        question: "What if the conference is postponed?",
        answer: [
          "In the unlikely event that the conference is postponed or rescheduled due to circumstances beyond the Organising Committee's reasonable control, your ticket will remain valid for the new dates at no additional registration cost.",
          "If you are unable to attend on the new dates, you may transfer your ticket to another eligible participant in accordance with the revised ticket transfer policy.",
        ],
      },
      {
        question: "What if the conference is cancelled?",
        answer: [
          "While we sincerely hope to welcome everyone to Bali, we understand that unforeseen circumstances may arise.",
          "In the unlikely event that the conference is cancelled, we will communicate directly with all registered participants and do our best to ensure fair and reasonable arrangements in accordance with our Terms & Conditions.",
          "Your trust, safety and peace of mind are important to us.",
        ],
      },
    ],
  },
];
