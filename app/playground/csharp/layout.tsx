import type { ReactNode } from "react";
import { PlaygroundRoute, playgroundMetadata } from "../_components/PlaygroundRoute";

export const metadata = playgroundMetadata("csharp");

export default function CSharpLayout({ children }: { children: ReactNode }) {
  return <PlaygroundRoute id="csharp">{children}</PlaygroundRoute>;
}
