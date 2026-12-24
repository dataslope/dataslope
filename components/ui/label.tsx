import * as React from "react";

import { cn } from "@/lib/utils";
import styles from "./label.module.css";

/** shadcn's Label sans the Radix wrapper (not installed here); a plain
 *  <label> covers htmlFor-associated form labels. */
function Label({ className, ...props }: React.ComponentProps<"label">) {
  return (
    <label
      data-slot="label"
      className={cn(styles.label, className)}
      {...props}
    />
  );
}

export { Label };
