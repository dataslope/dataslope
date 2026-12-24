"use client";

import dynamic from "next/dynamic";
import { playgroundLoading } from "../_components/PlaygroundLoading";

// Client-only, matching the other playground routes: the whole graph
// (just-bash worker client, panels) needs a browser, and a static import would
// put it into the deployed Worker.
const GitPlaygroundClient = dynamic(() => import("./client"), {
  ssr: false,
  loading: playgroundLoading("git"),
});

export default function GitPage() {
  return <GitPlaygroundClient />;
}
