"use client";

import dynamic from "next/dynamic";
import { playgroundLoading } from "../_components/PlaygroundLoading";

// Client-only: the playground restores its workspace from OPFS/localStorage,
// so there is nothing useful to server-render, and a static import would put
// the whole <Playground> graph into the deployed Worker.
const TypeScriptPlayground = dynamic(() => import("./client"), {
  ssr: false,
  loading: playgroundLoading("typescript"),
});

export default function TypeScriptPage() {
  return <TypeScriptPlayground />;
}
