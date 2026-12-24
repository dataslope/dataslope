import type { ReactNode } from "react";
import { BASH_ABOUT } from "@/app/_components/bash/bashAbout";
import { PlaygroundRoute, playgroundMetadata } from "../_components/PlaygroundRoute";
import styles from "../_components/PlaygroundRoute.module.css";

export const metadata = playgroundMetadata("bash");

function CommandList({ label, names }: { label: string; names: string[] }) {
  return (
    <>
      <h3 className={styles.heading}>{label}</h3>
      <p className={styles.commands}>
        {names.map((name) => (
          <code key={name}>{name}</code>
        ))}
      </p>
    </>
  );
}

export default function BashLayout({ children }: { children: ReactNode }) {
  return (
    <PlaygroundRoute
      id="bash"
      details={
        <>
          <CommandList label="Installed" names={BASH_ABOUT.installed} />
          <CommandList label="Not here" names={BASH_ABOUT.missing} />
        </>
      }
    >
      {children}
    </PlaygroundRoute>
  );
}
