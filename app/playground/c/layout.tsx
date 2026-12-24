import type { ReactNode } from "react";
import { PlaygroundRoute, playgroundMetadata } from "../_components/PlaygroundRoute";

export const metadata = playgroundMetadata("c");

export default function CLayout({ children }: { children: ReactNode }) {
  return <PlaygroundRoute id="c">{children}</PlaygroundRoute>;
}
