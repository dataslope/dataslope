import type { ReactNode } from "react";
import { PlaygroundRoute, playgroundMetadata } from "../_components/PlaygroundRoute";

export const metadata = playgroundMetadata("git");

export default function GitLayout({ children }: { children: ReactNode }) {
  return <PlaygroundRoute id="git">{children}</PlaygroundRoute>;
}
