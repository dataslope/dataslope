/**
 * robots.txt: what crawlers should not fetch at all. API endpoints, and the
 * raw-Markdown copies of pages: `*.md` covers the lesson mirrors and `/llms/`
 * the fumadocs-dev handler.
 *
 * A page that only has to stay out of search results does not belong here. It
 * says so itself with `robots: { index: false }`, and a crawler told not to
 * fetch the page never sees that: sign-in is linked from every page, and a
 * blocked URL can still be listed without its text. So the auth, dashboard
 * and `/fumadocs-dev` routes are left open and carry the tag.
 */
import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          "/llms/",
          // Shared playgrounds are the exception, blocked and noindex: they
          // are people's own work behind unguessable links, so crawlers that
          // do not honor noindex are kept from fetching them too.
          "/s/",
          "/courses/*.md$",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
