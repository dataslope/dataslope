import type { ReactNode } from "react";
import { PlaygroundRoute, playgroundMetadata } from "../_components/PlaygroundRoute";

export const metadata = playgroundMetadata("java");

export default function JavaLayout({ children }: { children: ReactNode }) {
  return <PlaygroundRoute id="java">{children}</PlaygroundRoute>;
}
