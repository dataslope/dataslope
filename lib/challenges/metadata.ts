/**
 * A challenge page's title and description for search results. The bare name
 * ("Moving Average") says nothing about what the page is, so the title adds
 * the language and that it is a challenge, and a short description adds the
 * difficulty.
 */
import type { Metadata } from "next";
import { pageMetadata, plainDescription } from "@/lib/pageMetadata";
import { INDEX_LANGUAGE_LABELS, type Challenge } from "./types";

export function challengeMetadata(challenge: Challenge): Metadata {
  const { langs } = challenge.catalog;
  const languages = new Intl.ListFormat("en").format(
    langs.map((lang) => INDEX_LANGUAGE_LABELS[lang]),
  );
  const kind = challenge.runtime.kind === "sql" ? "SQL" : languages;

  return pageMetadata({
    title: `${challenge.title}: ${kind} Challenge`,
    description: plainDescription(
      challenge.description,
      `Free ${challenge.difficulty.toLowerCase()} ${languages} challenge with instant feedback, in your browser.`,
    ),
    path: `/challenges/${challenge.slug}`,
  });
}
