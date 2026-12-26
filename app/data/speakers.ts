// Confirmed speakers. "main" = keynote speakers (the large top row of the home
// page lineup); "featured" = breakout speakers and facilitators (the smaller grid below it). Speakers with a
// `profile` get their own page at /speakers/<slug>, and their card links to it.
//
// Bio text is the speaker's approved copy, used word for word unless a
// comment on the speaker says it was shortened.

export type SpeakerTier = "main" | "featured";

export type SpeakerProfile = {
  // Credentials line under the name, e.g. "ICF Master Certified Coach".
  headline: string;
  // One short line for the hero, taken from the approved bio.
  intro: string;
  bio: string[];
  // Quick facts shown as tiles; only facts stated in the bio.
  facts: { value: string; label: string }[];
  // Areas of practice named in the bio.
  focus: string[];
  // The personal side, when the bio mentions it.
  beyond?: string;
  photo: { src: string; width: number; height: number };
  // Slugs of speakers this one works with (shown as a link on the page).
  related?: string[];
  // External links the speaker gave us (opened in a new tab).
  links?: { label: string; href: string }[];
};

export type Speaker = {
  slug: string;
  name: string;
  // What the page calls them ("About Brian"); defaults to the first word of
  // the name, so set it when the name starts with a title such as "Dr".
  firstName?: string;
  // ICF credential shown after the name on the home page card ("MCC", "PCC").
  credential?: string;
  // Short role for the home page card.
  role: string;
  tier: SpeakerTier;
  // Head-and-shoulders crop for the home page card.
  cardPhoto: string;
  profile?: SpeakerProfile;
};

export const speakers: Speaker[] = [
  {
    slug: "brian-underhill",
    name: "Dr Brian Underhill",
    credential: "PCC",
    firstName: "Brian",
    role: "Founder and CEO of CoachSource",
    tier: "main",
    cardPhoto: "/images/design/speaker-brian-underhill-headshot-2.webp",
    // Bio shortened from his full version, as requested.
    profile: {
      headline: "Ph.D. · PCC",
      intro: "Founder and CEO of CoachSource, the world's largest executive coaching provider.",
      bio: [
        "Brian O. Underhill, Ph.D., PCC, is a globally recognized authority on the strategy, design and implementation of enterprise-wide executive coaching initiatives. He is the Founder and CEO of CoachSource, the world's largest executive coaching provider, with a network of more than 1,100 coaches in over 100 countries. Earlier in his career, Brian led executive coaching operations for Marshall Goldsmith.",
        "His practice focuses on creating meaningful, measurable and sustainable improvements in leadership effectiveness and behavior. A pioneer of mini-surveys as a practical measurement tool, he has helped organizations assess, track and reinforce leadership behavior change over time.",
        "Brian is the author of Executive Coaching for Results (Berrett-Koehler, 2007) and co-editor of Mastering Executive Coaching (Routledge, 2019) and Coach Me! Your Personal Board of Directors (Wiley, 2022). He has spoken at The Conference Board, the ICF, the EMCC and coaching events worldwide, and was named to the Thinkers50 Coaches50 in 2024 and 2026.",
      ],
      facts: [
        { value: "1,100+", label: "coaches in the CoachSource network" },
        { value: "100+", label: "countries reached by CoachSource" },
        { value: "Coaches50", label: "Thinkers50, named in 2024 and 2026" },
      ],
      focus: [
        "Enterprise-wide executive coaching",
        "Coaching program design",
        "Measuring leadership behavior change",
        "Mini-surveys",
      ],
      beyond:
        "Based in Silicon Valley, California, Brian enjoys cycling, racquetball, playing music as a worship musician, and spending quality time with his wife, Julie.",
      photo: { src: "/images/speakers/brian-underhill-2.webp", width: 400, height: 400 },
    },
  },
  {
    slug: "jean-francois-cousin",
    name: "Jean-François Cousin",
    credential: "MCC",
    role: "Former ICF Global Board Chair",
    tier: "main",
    cardPhoto: "/images/design/speaker-jean-francois-cousin.webp",
    profile: {
      headline: "Master Certified Coach · Former ICF Global Board Chair",
      intro: "Coaches executives and leadership teams around the world, particularly in Asia-Pacific, where he is based.",
      bio: [
        "A Master Certified Coach with well over 20,000 hours of coaching experience, Jean-François Cousin coaches executives and leadership teams around the world, particularly in Asia-Pacific, where he is based. A recognized expert in global leadership development, he was previously an executive in Europe and Asia for a multinational company.",
        "Jean-François questions what coaching stands for and what it could become. Convinced that coaching can transform systems and shape society for the better, he has championed that vision at conferences on five continents, challenging audiences of professionals and coaches to think differently and equipping them to act differently.",
        "Jean-François co-organized the 2017 APAC Conference in Bangkok and served as the Global Board Chair of the International Coaching Federation in 2019.",
      ],
      facts: [
        { value: "20,000+", label: "hours of coaching experience" },
        { value: "ICF", label: "Global Board Chair of the International Coaching Federation, 2019" },
        { value: "5", label: "continents where he has spoken at conferences" },
      ],
      focus: [
        "Executive coaching",
        "Leadership team coaching",
        "Global leadership development",
        "The future of coaching",
      ],
      photo: { src: "/images/design/speaker-jean-francois-cousin.webp", width: 1024, height: 1024 },
      links: [{ label: "Watch Jean-François in action", href: "https://www.greatness.coach/speaking/" }],
    },
  },
  {
    slug: "saba-hasanie",
    name: "Dr Saba Hasanie",
    credential: "MCC",
    firstName: "Saba",
    role: "Founder & MD, OSC Leadership Development",
    tier: "main",
    cardPhoto: "/images/design/speaker-saba-hasanie-headshot-2.webp",
    // Bio from her keynote proposal (APCC 2027 RFP, section 8); the last
    // paragraph is shown as "beyond". High-resolution photo to follow.
    profile: {
      headline: "Doctorate in Coaching Psychology · ICF Master Certified Coach · EMCC Master Practitioner",
      intro: "Coaching psychologist, practitioner-scholar and founder and managing director of OSC Leadership Development.",
      bio: [
        "Dr. Saba Hasanie is a coaching psychologist, practitioner-scholar and founder and managing director of OSC Leadership Development. An ICF Master Certified Coach and EMCC Master Practitioner, she has spent more than two decades working with senior leaders and teams in some of the world’s largest and most progressive organizations.",
        "Saba holds a doctorate in coaching psychology. Her research examines how formative experiences shape leaders’ judgment and how they lead under pressure. She created the Origins Map™ to help leaders recognize these influences in their own lives. Her commitment to the coaching community extends to supervising coaches and developing her own practitioner certification programs, where coaches learn to bring biographical inquiry into their work with clients.",
        "Saba is the author of two books. Her first, Unfolding: How Biographical Inquiry Informs Meaning Making in Coaching Psychology, explores the role of personal history in coaching. Her most recent book, The Blueprint to Leadership: How Your Origins Shape Leadership in a Complex World, was published by Routledge in 2026.",
      ],
      facts: [
        { value: "25", label: "years across commercial leadership, consulting and leadership development" },
        { value: "250+", label: "organizations worked with, and tens of thousands of leaders" },
        { value: "MCC", label: "ICF Master Certified Coach and EMCC Master Practitioner" },
      ],
      focus: [
        "Coaching psychology",
        "Biographical inquiry",
        "Leadership development",
        "Coaching supervision",
        "Origins Map™",
      ],
      beyond: "Originally from Canada, Saba has called Asia home for the past 17 years and lives in Singapore.",
      photo: { src: "/images/speakers/saba-hasanie-2.webp", width: 300, height: 300 },
      links: [{ label: "Visit OSC Leadership Development", href: "https://www.globalosc.com" }],
    },
  },
  {
    slug: "budi-isman",
    name: "Budi S. Isman",
    firstName: "Budi",
    role: "CEO of Mikro Investindo and Biznis.id · Executive Coach",
    tier: "main",
    cardPhoto: "/images/design/speaker-budi-isman-headshot-3.webp",
    profile: {
      headline: "CEO, Mikro Investindo and Biznis.id · Executive Coach · Social Entrepreneur",
      intro: "Business leader, executive coach and social entrepreneur with more than 35 years across multinational companies.",
      bio: [
        "Budi S. Isman is an accomplished business leader, executive coach and social entrepreneur with more than 35 years of professional experience across multinational companies, including ExxonMobil, Shell, Coca-Cola, Danone and Sarihusada. He previously served as CEO of Danone Baby Nutrition Division, CEO of PT Sarihusada Tbk, and Group Director of Coca-Cola Amatil Indonesia.",
        "Driven by his passion for developing people and unlocking human potential, Budi has extended his leadership journey beyond the corporate world to empowering entrepreneurs, strengthening small and medium-sized businesses, and fostering economic opportunities across Indonesia. Between 2011 and 2026, his online and in-person development programmes reached approximately 27,300 participants across 30 cities in Indonesia.",
        "Through his work in coaching, mentoring and entrepreneurship development, Budi is committed to building human capabilities, empowering communities and creating sustainable societal impact.",
        "He is the author of 7 Steps to Reach Your Dream and holds a Master's degree in Organization Management from The George Washington University and a Bachelor's degree in Business Administration in Finance from American University, Washington, D.C.",
        "His journey from corporate leadership to societal contribution reflects his belief that meaningful success extends beyond individual and organisational achievements to creating opportunities for others to grow and thrive.",
      ],
      facts: [
        { value: "35+", label: "years across multinational companies" },
        { value: "27,300", label: "participants in his development programmes, 2011–2026" },
        { value: "30", label: "cities in Indonesia reached" },
      ],
      focus: [
        "Executive coaching",
        "Mentoring",
        "Entrepreneurship development",
        "Strengthening small and medium-sized businesses",
        "Building human capabilities",
        "Community empowerment",
      ],
      photo: { src: "/images/speakers/budi-isman-3.webp", width: 1024, height: 1368 },
    },
  },
  {
    slug: "fernando-hettiyadura",
    name: "Fernando Hettiyadura",
    credential: "MCC",
    role: "Trauma-Informed Coaching Pioneer",
    tier: "featured",
    cardPhoto: "/images/design/speaker-fernando-hettiyadura-headshot.webp",
    profile: {
      headline: "Registered Eclectic Psychotherapist · ICF Master Certified Coach",
      intro: "Founder of Ignite Global 360 and co-founder of Ignite Relationships Studio in Bangkok.",
      bio: [
        "Fernando Hettiyadura is an ICF Master Certified Coach and a registered eclectic psychotherapist, specializes in relational trauma and psychedelic integration, with 20 years of experience working with individuals, leaders and organizations. He is the founder of Ignite Global 360 and co-founded Ignite Relationships Studio in Bangkok with his sister, Lux.",
        "Fernando holds an MSc in Counselling Psychology and postgraduate qualifications in Clinical Psychology and Ayurveda Psychology. He is currently pursuing a PhD in Psychology.",
        "His contributions to professional coaching include research into and development of the Comprehensive Trauma-Informed Coaching Competencies (CTICC). He also pioneered the ICF-accredited Trauma-Informed Psychedelic Integration Advanced Practitioner Qualification for professional coaches. As Program Director at Ignite Global 360, Fernando supports coaches from their first professional qualification through to mastery, providing coach education, mentoring and supervision.",
      ],
      facts: [
        { value: "20", label: "years working with individuals, leaders and organizations" },
        { value: "MCC", label: "ICF Master Certified Coach" },
        { value: "Bangkok", label: "Originally from Sri Lanka, now based in Thailand" },
      ],
      focus: [
        "Relational trauma",
        "Psychedelic integration",
        "Trauma-informed coaching (CTICC)",
        "Coach education",
        "Mentoring and supervision",
      ],
      beyond:
        "Originally from Sri Lanka and now based in Bangkok, Thailand, Fernando explores reflective presence through two personal practices close to him: Vipassana meditation and salsa dancing.",
      photo: { src: "/images/speakers/fernando-hettiyadura.webp", width: 1023, height: 1279 },
      related: ["lux-hettiyadura"],
    },
  },
  {
    slug: "lux-hettiyadura",
    name: "Lux Hettiyadura",
    credential: "PCC",
    role: "Creator of the CADP Coaching Specialization",
    tier: "featured",
    cardPhoto: "/images/design/speaker-lux-hettiyadura-headshot.webp",
    profile: {
      headline: "Family Development and Relationship Specialist · ICF Professional Certified Coach",
      intro: "Co-founder of Ignite Relationships Studio in Bangkok, Thailand.",
      bio: [
        "Lux Hettiyadura is a family and relationship specialist and an ICF Professional Certified Coach with over 15 years of experience in parenting, education, relationships and family well-being. She works with individuals, families, educators and organizations and is the co-founder of Ignite Relationships Studio in Bangkok, Thailand, alongside her brother, Fernando.",
        "Lux holds a BA in Early Childhood Education and is currently pursuing a master’s degree in Counselling Psychology and further training includes Montessori education, Ayurvedic Psychology, children’s mental health, polyvagal-informed practice and trauma-informed yoga therapy.",
        "At Ignite Global 360, Lux created and continues to direct the ICF-accredited coaching specialization in Child and Adolescent Development and Parenting (CADP). Through education and mentoring, she helps aspiring CADP practitioners advance their professional practice.",
      ],
      facts: [
        { value: "15+", label: "years in parenting, education, relationships and family well-being" },
        { value: "PCC", label: "ICF Professional Certified Coach" },
        { value: "Bangkok", label: "Co-founder of Ignite Relationships Studio" },
      ],
      focus: [
        "Parenting",
        "Family well-being",
        "Relationships",
        "Child and adolescent development (CADP)",
        "Polyvagal-informed practice",
      ],
      beyond: "In her personal life, Lux values the sense of unity in yoga and the connection through Latin dance.",
      photo: { src: "/images/speakers/lux-hettiyadura.webp", width: 1023, height: 1020 },
      related: ["fernando-hettiyadura"],
    },
  },
  {
    slug: "tensei-yoshida",
    name: "Tensei Yoshida",
    credential: "MCC",
    role: "Founder, Mindfulness-based Coach Camp",
    tier: "featured",
    cardPhoto: "/images/design/speaker-tensei-yoshida-headshot-2.webp",
    profile: {
      headline: "MCC · EIA SP",
      intro: "Founder of the Mindfulness-based Coach Camp (MBCC) and CEO of MBCC LLC.",
      bio: [
        "Tensei Yoshida, MCC, EIA SP, is the founder of the Mindfulness-based Coach Camp (MBCC) and CEO of MBCC LLC. He also serves as a lecturer at BBT Graduate School and co-leads the Climate Coaching Alliance Japan.",
        "He specializes in coaching for leaders and entrepreneurs, as well as in organizational communication. He holds a BA in Sociology and Social Psychology from Kansai University and is the author of more than 30 books, including several bestsellers.",
      ],
      facts: [
        { value: "30+", label: "books written, including several bestsellers" },
        { value: "MCC", label: "Master Certified Coach" },
        { value: "MBCC", label: "Founder of the Mindfulness-based Coach Camp" },
      ],
      focus: [
        "Coaching leaders and entrepreneurs",
        "Organizational communication",
        "Mindfulness-based coaching",
        "Climate coaching",
      ],
      photo: { src: "/images/speakers/tensei-yoshida-2.webp", width: 400, height: 400 },
    },
  },
  {
    slug: "sandy-chen",
    name: "Dr Sandy Chen",
    firstName: "Sandy",
    role: "Creator of Archetype Integration Coaching®",
    tier: "featured",
    // Temporary 400x400 photo; a better one is coming.
    cardPhoto: "/images/design/speaker-sandy-chen-headshot.webp",
    profile: {
      headline: "Ph.D. · Co-founder & CPO, CrystalMind Transconsulting",
      intro: "Executive coach, leadership transformation expert and creator of Archetype Integration Coaching®.",
      bio: [
        "Dr. Sandy Chen is a seasoned executive coach, leadership transformation expert, and Co-founder & CPO of CrystalMind Transconsulting.",
        "She is the creator of Archetype Integration Coaching®, an innovative framework that integrates Jungian psychology, Eastern wisdom, and business coaching to support leaders through profound personal and professional transitions. Her work explores how understanding and integrating archetypal energies can foster self-awareness, expand leadership capacity, and enable more conscious and sustainable organizational transformation.",
        "With over 20 years of executive experience in multinational corporations, including Nike and IKEA, she brings a unique blend of global business insight, organizational development expertise, and transformative coaching.",
        "Dr. Chen holds a Ph.D. in Organizational Development and Change from Fielding Graduate University and a Global EMBA from CEIBS. Her recently published book, Eastern and Western Archetypes of Leadership in the Age of Artificial Intelligence, explores how archetypal wisdom across cultures can reshape leadership and unlock human potentials in the AI era. As a published author, international speaker, and leadership practitioner, she is passionate about empowering leaders to awaken their inner wisdom, embrace wholeness, and create meaningful impact in an increasingly complex world.",
      ],
      facts: [
        { value: "20+", label: "years of executive experience in multinational corporations, including Nike and IKEA" },
        { value: "Ph.D.", label: "Organizational Development and Change, Fielding Graduate University" },
        { value: "Author", label: "Eastern and Western Archetypes of Leadership in the Age of Artificial Intelligence" },
      ],
      focus: [
        "Executive coaching",
        "Leadership transformation",
        "Archetype Integration Coaching®",
        "Jungian psychology and Eastern wisdom",
        "Organizational development",
      ],
      photo: { src: "/images/speakers/sandy-chen.webp", width: 400, height: 400 },
    },
  },
  {
    slug: "leon-vanderpol",
    name: "Leon VanderPol",
    role: "Founder, Center for Transformational Coaching",
    tier: "featured",
    cardPhoto: "/images/design/speaker-leon-vanderpol-headshot-2.webp",
    profile: {
      headline: "Founder, Center for Transformational Coaching · Author of A Shift in Being",
      intro: "Internationally recognized leader, teacher and author in transformational coaching and conscious living.",
      bio: [
        "Leon VanderPol is an internationally recognized leader, teacher, and author in the field of transformational coaching and conscious living. As the Founder of the Center for Transformational Coaching at Uversa Institute, he has supported thousands of people around the world in awakening to their deepest potential. His bestselling book, A Shift in Being, is available in multiple languages and continues to expand his work to new audiences every day.",
        "With decades of experience in the realms of personal, interpersonal, and leadership transformation, Leon’s work centers on the evolution of human consciousness—on what becomes possible when we move beyond surface-level engagement with life, beyond the limits of our conditioning and the driving impulses of the ego-mind, and into a more expansive experience of our higher nature. In this state of awareness, we are invited to explore the edges of our existence and discover what becomes possible.",
        "Today, Leon helps individuals and leaders across the globe step into new paradigms of personal experience. To find out more, visit him at leonvanderpol.com and uversa.org.",
      ],
      facts: [
        { value: "Thousands", label: "of people supported around the world" },
        { value: "Bestseller", label: "A Shift in Being, available in multiple languages" },
        { value: "Decades", label: "of experience in personal, interpersonal and leadership transformation" },
      ],
      focus: [
        "Transformational coaching",
        "Conscious living",
        "Leadership transformation",
        "Evolution of human consciousness",
      ],
      photo: { src: "/images/speakers/leon-vanderpol.webp", width: 1024, height: 1280 },
      links: [
        { label: "Visit leonvanderpol.com", href: "https://leonvanderpol.com" },
        { label: "Visit uversa.org", href: "https://uversa.org" },
      ],
    },
  },
  {
    slug: "devi-novianti",
    name: "Devi Novianti",
    credential: "ACC",
    role: "Equality Advocate & Neurodiversity Coach",
    tier: "featured",
    cardPhoto: "/images/design/speaker-devi-novianti-headshot.webp",
    profile: {
      headline: "ACC (ICF) · Equality Advocate & Neurodiversity Coach",
      intro: "Hong Kong-based equality advocate, DISC behavioral guide, and coach specializing in neurodiversity and burnout.",
      bio: [
        "Devi Novianti, ACC (ICF), is a Hong Kong-based equality advocate, DISC behavioral guide, and coach specializing in neurodiversity and burnout. Through her work with a statutory body promoting diversity, equity and inclusion (DEI), she has gained first-hand insight into the challenges organisations face in translating policies into meaningful everyday practices, while navigating resistance, unconscious bias, and organisational blind spots. With a background in human rights and a passion for public speaking, Devi brings both depth of expertise and engaging facilitation skills to help individuals and organisations create lasting, inclusive change.",
      ],
      facts: [
        { value: "ACC", label: "ICF Associate Certified Coach" },
        { value: "Hong Kong", label: "Where she is based" },
        { value: "DEI", label: "First-hand experience with a statutory body promoting diversity, equity and inclusion" },
      ],
      focus: [
        "Neurodiversity",
        "Burnout",
        "Diversity, equity and inclusion",
        "DISC behavioral guidance",
        "Human rights",
      ],
      photo: { src: "/images/speakers/devi-novianti.webp", width: 908, height: 1135 },
    },
  },
];

export function getSpeaker(slug: string): Speaker | undefined {
  return speakers.find((speaker) => speaker.slug === slug);
}

export const mainSpeakers = speakers.filter((speaker) => speaker.tier === "main");
export const featuredSpeakers = speakers.filter((speaker) => speaker.tier === "featured");
export const speakersWithProfiles = speakers.filter((speaker) => speaker.profile);

// Link target for a card, or null when the speaker has no page yet.
export function speakerHref(speaker: Speaker): string | null {
  return speaker.profile ? `/speakers/${speaker.slug}` : null;
}
