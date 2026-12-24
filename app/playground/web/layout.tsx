import type { ReactNode } from "react";
import { PlaygroundRoute, playgroundMetadata } from "../_components/PlaygroundRoute";

export const metadata = playgroundMetadata("web");

export default function WebLayout({ children }: { children: ReactNode }) {
  return <PlaygroundRoute id="web">{children}</PlaygroundRoute>;
}
