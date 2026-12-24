import type { ReactNode } from "react";
import { PlaygroundRoute, playgroundMetadata } from "../_components/PlaygroundRoute";

export const metadata = playgroundMetadata("python");

export default function PythonLayout({ children }: { children: ReactNode }) {
  return <PlaygroundRoute id="python">{children}</PlaygroundRoute>;
}
