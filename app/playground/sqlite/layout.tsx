import type { ReactNode } from "react";
import { PlaygroundRoute, playgroundMetadata } from "../_components/PlaygroundRoute";

export const metadata = playgroundMetadata("sqlite");

export default function SqliteLayout({ children }: { children: ReactNode }) {
  return <PlaygroundRoute id="sqlite">{children}</PlaygroundRoute>;
}
