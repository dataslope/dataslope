"use client";

import dynamic from "next/dynamic";
import { playgroundLoading } from "../_components/PlaygroundLoading";

// Client-only: the playground reads persisted state from localStorage and
// generates per-session tab ids in render-time initializers, so an SSR pass
// would always hydrate against different markup.
const PostgresPlayground = dynamic(
  () => import("../../_components/postgres/PostgresPlayground"),
  { ssr: false, loading: playgroundLoading("postgres") },
);

export default function PostgresPage() {
  return <PostgresPlayground />;
}
