import * as React from "react";

import { cn } from "@/lib/utils";
import styles from "./badge.module.css";

function Badge({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"span"> & { variant?: "default" | "secondary" }) {
  return (
    <span
      data-slot="badge"
      className={cn(styles.badge, styles[variant], className)}
      {...props}
    />
  );
}

export { Badge };
