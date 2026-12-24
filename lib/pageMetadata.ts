/**
 * What a page tells search engines and link previews about itself: title,
 * description, canonical URL, and the OpenGraph/Twitter copies of them. One
 * builder, so a page cannot have a canonical and forget the share card, which
 * then showed the home page's.
 */
import type { Metadata } from "next";
import { OG_IMAGE, SITE_NAME } from "@/lib/site";

/** About where a search result cuts a title off. */
const TITLE_LIMIT = 60;
/** Below this a description leaves most of its two lines empty. */
const SHORT_DESCRIPTION = 90;

const BRAND_SUFFIX = ` · ${SITE_NAME}`;

/**
 * The `<title>`: branded while it fits, and without the brand when it would
 * push the page's own words out of a search result, which names the site on a
 * line of its own anyway.
 */
export function documentTitle(title: string): string {
  const branded = `${title}${BRAND_SUFFIX}`;
  return branded.length <= TITLE_LIMIT ? branded : title;
}

/**
 * A description as plain text. Frontmatter descriptions are inline Markdown
 * for the page's subtitle; in a search result their backticks and asterisks
 * show as typed. `context` is a sentence that says what kind of page this is,
 * added to a description too short to say much on its own.
 */
export function plainDescription(markdown: string, context?: string): string {
  const text = markdown
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/(\*\*|\*)(?=\S)(.+?)(?<=\S)\1/g, "$2")
    .replace(/\s+/g, " ")
    .trim();
  if (!context || text.length >= SHORT_DESCRIPTION) return text;
  return `${/[.!?…]$/.test(text) ? text : `${text}.`} ${context}`;
}

interface PageMetadataInput {
  title: string;
  description?: string;
  /** Site-relative; `metadataBase` in the root layout makes it absolute. */
  path: string;
  type?: "website" | "article";
}

export function pageMetadata({
  title,
  description,
  path,
  type = "website",
}: PageMetadataInput): Metadata {
  return {
    title: { absolute: documentTitle(title) },
    description,
    alternates: { canonical: path },
    openGraph: {
      type,
      url: path,
      siteName: SITE_NAME,
      title,
      description,
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [OG_IMAGE],
    },
  };
}
