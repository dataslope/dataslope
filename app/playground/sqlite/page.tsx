"use client";

import dynamic from "next/dynamic";
import { playgroundLoading } from "../_components/PlaygroundLoading";

// Client-only, matching the Postgres/DuckDB pages: the SQL playgrounds
// restore tabs from localStorage, so skipping SSR removes the whole class of
// hydration mismatches.
const SqlPlayground = dynamic(() => import("../../_components/SqlPlayground"), {
  ssr: false,
  loading: playgroundLoading("sqlite"),
});

export default function SqlitePage() {
  return <SqlPlayground />;
}
