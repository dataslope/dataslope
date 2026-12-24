import type { ReactNode } from "react";
import { PlaygroundRoute, playgroundMetadata } from "../_components/PlaygroundRoute";

export const metadata = playgroundMetadata("r");

export default function RLayout({ children }: { children: ReactNode }) {
  return <PlaygroundRoute id="r">{children}</PlaygroundRoute>;
}
