import type { MetadataRoute } from "next";
import { SITE_URL } from "./data/seo";

// /robots.txt: everything public may be crawled; admin, API and the
// post-payment page are kept out.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/register/success", "/templates/"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
