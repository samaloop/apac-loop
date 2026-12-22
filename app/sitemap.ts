import type { MetadataRoute } from "next";
import { SITE_URL } from "./data/seo";
import { speakersWithProfiles } from "./data/speakers";

// /sitemap.xml: every public page, so search engines find new pages (such as a
// new speaker profile) quickly. Add new pages here.
export default function sitemap(): MetadataRoute.Sitemap {
  const pages: [string, number, MetadataRoute.Sitemap[number]["changeFrequency"]][] = [
    ["/", 1, "weekly"],
    ["/register", 0.9, "weekly"],
    ["/agenda", 0.8, "monthly"],
    ["/venue", 0.7, "monthly"],
    ["/about", 0.6, "monthly"],
    ["/faq", 0.6, "monthly"],
    ["/sponsors", 0.5, "monthly"],
    ["/terms", 0.3, "yearly"],
  ];
  return [
    ...pages.map(([path, priority, changeFrequency]) => ({ url: `${SITE_URL}${path === "/" ? "" : path}`, priority, changeFrequency })),
    ...speakersWithProfiles.map((speaker) => ({
      url: `${SITE_URL}/speakers/${speaker.slug}`,
      priority: 0.7,
      changeFrequency: "monthly" as const,
    })),
  ];
}
