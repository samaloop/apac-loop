import type { Metadata } from "next";
import { pageMetadata } from "@/app/data/seo";
import PageHero from "../components/PageHero";
import RegisterLink from "@/app/components/RegisterLink";

export const metadata: Metadata = pageMetadata({
  path: "/agenda",
  title: "Agenda",
  description:
    "Two days of keynotes, parallel breakout sessions, experiential learning and the APAC Cultural Dinner at Bintang Bali Resort, 22–23 September 2027.",
});

// Programme preview from the editorial master (section 03). Session titles,
// speakers and exact timings are still subject to confirmation.
const days = [
  {
    label: "Day 01",
    date: "Wednesday · 22 September 2027",
    theme: "Gather. Expand. Connect.",
    sessions: [
      "Arrival and registration",
      "Opening and welcome",
      "Keynote presentation",
      "Networking and refreshment break",
      "Parallel breakout sessions",
      "Lunch and networking",
      "Parallel breakout sessions",
      "Thematic roundtable conversations",
      "Keynote presentation and Day 1 reflections",
      "APAC Cultural Dinner",
    ],
  },
  {
    label: "Day 02",
    date: "Thursday · 23 September 2027",
    theme: "Explore. Integrate. Act.",
    sessions: [
      "Welcome and reconnection",
      "Keynote presentation",
      "Networking and refreshment break",
      "Parallel breakout sessions",
      "Lunch and networking",
      "Parallel breakout sessions",
      "Keynote presentation",
      "Integration, reflections and closing",
    ],
  },
];

const experiences = [
  {
    title: "Choose your learning journey",
    body: "Explore parallel breakout topics aligned with your interests and professional development. Session selection arrangements will be shared closer to the conference.",
    color: "bg-(--brand-teal)",
  },
  {
    title: "Thematic conversations",
    body: "Connect with fellow delegates around topics that matter to your practice, from coaching in organisations and team coaching to supervision, inclusion and community impact.",
    color: "bg-(--brand-yellow)",
  },
  {
    title: "APAC Cultural Dinner · Day 1",
    body: "An evening of cultural discovery, dining and connection. Delegates from participating countries will be invited to showcase their heritage alongside Indonesian cultural experiences.",
    color: "bg-(--brand-coral)",
  },
];

export default function AgendaPage() {
  return (
    <div className="flex flex-col bg-(--brand-cream) text-(--brand-ink)">
      <PageHero
        eyebrow="Programme"
        title="Two days of"
        highlight="discovery."
        description="A dynamic programme of keynote presentations, parallel breakout sessions, experiential learning and meaningful dialogue. All sessions take place onsite and are delivered in English."
      />

      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-14">
        <div className="flex flex-col gap-2 border-l-[15px] border-(--brand-coral) bg-(--brand-blue) px-6 py-6 text-white sm:flex-row sm:items-center sm:justify-between">
          <p className="text-lg font-bold">Programme preview</p>
          <p className="text-sm sm:text-base">An exciting programme is in the making! Stay tuned for more updates as we reveal our speakers, sessions and conference experiences.</p>
        </div>

        {days.map((day) => (
          <div key={day.label} className="grid md:grid-cols-[minmax(0,386px)_minmax(0,1fr)]">
            <div className="flex flex-col gap-1 bg-(--brand-blue) px-9 py-10 text-white">
              <p className="text-3xl font-bold text-(--brand-yellow)">{day.label}</p>
              <p className="text-base">{day.date}</p>
              {/* Non-breaking space before each dot so a line never starts with "·" */}
              <p className="mt-8 text-3xl font-bold leading-tight tracking-[-0.05em] sm:text-4xl">
                {day.theme.replaceAll(" · ", " · ")}
              </p>
            </div>
            <ol className="flex flex-col justify-center border border-black bg-white px-8 py-6 md:border-l-0">
              {day.sessions.map((session, i) => {
                const dinner = session === "APAC Cultural Dinner";
                return (
                  <li
                    key={`${i}-${session}`}
                    className={`flex items-center gap-8 border-b border-[#cfcfcf] py-3 last:border-b-0 ${dinner ? "-mx-8 bg-(--brand-coral) px-8 text-white" : ""}`}
                  >
                    <span className={`w-10 text-3xl font-bold ${dinner ? "text-white" : "text-(--brand-coral)"}`}>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="text-lg font-bold">{session}</span>
                  </li>
                );
              })}
            </ol>
          </div>
        ))}

        <div className="grid gap-5 md:grid-cols-3">
          {experiences.map((item) => (
            <div key={item.title} className="flex flex-col border-2 border-(--brand-blue) bg-white">
              <div className={`h-3 ${item.color}`} aria-hidden />
              <div className="flex flex-col gap-3 px-6 py-7">
                <h2 className="text-2xl font-bold">{item.title}</h2>
                <p className="text-base leading-7">{item.body}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-6 bg-(--brand-coral) px-8 py-9 text-white sm:flex-row sm:items-center sm:justify-between sm:px-12">
          <div>
            <p className="text-base font-bold uppercase text-(--brand-cream)">Ready to join us?</p>
            <p className="text-3xl font-bold sm:text-4xl">Save your place in Bali.</p>
            <p className="mt-2 text-base">
              Be part of the movement. Be part of the conversation. Be part of THE NEXT FRONTIER.
            </p>
          </div>
          <RegisterLink
            href="/register"
            className="btn-yellow flex h-12 w-fit items-center rounded-full bg-(--brand-yellow) px-7 text-sm font-bold uppercase text-(--brand-ink)"
          >
            Register now
          </RegisterLink>
        </div>
      </div>
    </div>
  );
}
