// Full-page challenge workspace (/challenges/<slug>).
//
// A LeetCode-shaped problem screen with the Dataslope difference: a problem
// can be broken into gated steps, each with its own brief, editor and checks.
// Built from the Claude Design handoff; see
// `app/challenges/_components/ChallengeWorkspace.tsx` for the layout contract
// and `lib/challenges` for the content.
//
// Statically rendered: the catalog is a module, so every challenge prerenders
// and the route ships no server work. When challenges move to a database this
// grows a loader.
//
// Deliberately no HomeNav/HomeFooter: the workspace is a full-viewport tool
// with its own top bar, like the playground routes.

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getChallenge, getChallengeNeighbours, getChallengeSlugs } from "@/lib/challenges";
import { challengeMetadata } from "@/lib/challenges/metadata";
import { absUrl, breadcrumbLd } from "@/lib/structuredData";
import { JsonLd } from "@/app/_components/JsonLd";
import { ChallengeWorkspace } from "../_components/ChallengeWorkspace";

export function generateStaticParams() {
  return getChallengeSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const challenge = getChallenge(slug);
  return challenge ? challengeMetadata(challenge) : {};
}

export default async function ChallengePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const challenge = getChallenge(slug);
  if (!challenge) notFound();
  // Catalog order, resolved here: the workspace is client code, and asking it
  // to find its own neighbours would ship it the whole catalog.
  const { prev, next } = getChallengeNeighbours(slug);

  return (
    <main id="main">
      <JsonLd
        data={breadcrumbLd([
          { name: "Challenges", url: absUrl("/challenges") },
          { name: challenge.title, url: absUrl(`/challenges/${slug}`) },
        ])}
      />
      <ChallengeWorkspace challenge={challenge} prev={prev} next={next} />
    </main>
  );
}
