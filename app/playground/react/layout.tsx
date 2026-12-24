import type { ReactNode } from "react";
import { PlaygroundRoute, playgroundMetadata } from "../_components/PlaygroundRoute";

export const metadata = playgroundMetadata("react");

export default function ReactLayout({ children }: { children: ReactNode }) {
  return <PlaygroundRoute id="react">{children}</PlaygroundRoute>;
}
