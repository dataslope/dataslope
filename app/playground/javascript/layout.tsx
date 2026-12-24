import type { ReactNode } from "react";
import { PlaygroundRoute, playgroundMetadata } from "../_components/PlaygroundRoute";

export const metadata = playgroundMetadata("javascript");

export default function JavascriptLayout({ children }: { children: ReactNode }) {
  return <PlaygroundRoute id="javascript">{children}</PlaygroundRoute>;
}
