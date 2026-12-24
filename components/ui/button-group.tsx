import * as React from "react";

import { cn } from "@/lib/utils";
import styles from "./button-group.module.css";

/** Joins the buttons inside it into one strip with shared borders. */
function ButtonGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="button-group"
      role="group"
      className={cn(styles.group, className)}
      {...props}
    />
  );
}

export { ButtonGroup };
