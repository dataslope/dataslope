import type { ReactNode } from "react";
import { PlaygroundRoute, playgroundMetadata } from "../_components/PlaygroundRoute";

export const metadata = playgroundMetadata("cpp");

export default function CppLayout({ children }: { children: ReactNode }) {
  return <PlaygroundRoute id="cpp">{children}</PlaygroundRoute>;
}
