import type { ReactNode } from "react";
import { PlaygroundRoute, playgroundMetadata } from "../_components/PlaygroundRoute";

export const metadata = playgroundMetadata("duckdb");

export default function DuckDbLayout({ children }: { children: ReactNode }) {
  return <PlaygroundRoute id="duckdb">{children}</PlaygroundRoute>;
}
