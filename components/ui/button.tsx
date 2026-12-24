import * as React from "react";

import { cn } from "@/lib/utils";
import styles from "./button.module.css";

type ButtonProps = React.ComponentProps<"button"> & {
  variant?: "default" | "destructive" | "outline" | "ghost";
  size?: "default" | "sm" | "icon";
};

const SIZE = {
  default: styles.sizeDefault,
  sm: styles.sizeSm,
  icon: styles.sizeIcon,
};

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonProps) {
  return (
    <button
      data-slot="button"
      className={cn(styles.button, styles[variant], SIZE[size], className)}
      {...props}
    />
  );
}

export { Button };
