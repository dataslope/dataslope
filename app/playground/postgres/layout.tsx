import type { ReactNode } from "react";
import { PlaygroundRoute, playgroundMetadata } from "../_components/PlaygroundRoute";

export const metadata = playgroundMetadata("postgres");

export default function PostgresLayout({ children }: { children: ReactNode }) {
  return <PlaygroundRoute id="postgres">{children}</PlaygroundRoute>;
}
