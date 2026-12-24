import type { ReactNode } from "react";
import { PlaygroundRoute, playgroundMetadata } from "../_components/PlaygroundRoute";

export const metadata = playgroundMetadata("php");

export default function PhpLayout({ children }: { children: ReactNode }) {
  return <PlaygroundRoute id="php">{children}</PlaygroundRoute>;
}
