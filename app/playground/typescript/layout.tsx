import type { ReactNode } from "react";
import { PlaygroundRoute, playgroundMetadata } from "../_components/PlaygroundRoute";

export const metadata = playgroundMetadata("typescript");

export default function TypescriptLayout({ children }: { children: ReactNode }) {
  return <PlaygroundRoute id="typescript">{children}</PlaygroundRoute>;
}
