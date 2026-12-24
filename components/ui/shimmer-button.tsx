import styles from "./shimmer-button.module.css";
import React, { type ComponentPropsWithoutRef, type CSSProperties } from "react"

import { cn } from "@/lib/utils"

export interface ShimmerButtonProps extends ComponentPropsWithoutRef<"button"> {
  shimmerColor?: string
  shimmerSize?: string
  borderRadius?: string
  shimmerDuration?: string
  background?: string
  className?: string
  children?: React.ReactNode
}

export const ShimmerButton = React.forwardRef<
  HTMLButtonElement,
  ShimmerButtonProps
>(
  (
    {
      shimmerColor = "#ffffff",
      shimmerSize = "0.05em",
      shimmerDuration = "3s",
      borderRadius = "100px",
      background = "rgba(0, 0, 0, 1)",
      className,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <button
        style={
          {
            "--spread": "90deg",
            "--shimmer-color": shimmerColor,
            "--radius": borderRadius,
            "--speed": shimmerDuration,
            "--cut": shimmerSize,
            "--bg": background,
          } as CSSProperties
        }
        className={cn(styles.button, className)}
        ref={ref}
        {...props}
      >
        {/* spark container */}
        <div className={styles.sparkFrame}>
          {/* spark */}
          <div className={styles.spark}>
            {/* spark before */}
            <div className={styles.sparkGlow} />
          </div>
        </div>
        {children}

        {/* Highlight */}
        <div className={styles.highlight} />

        {/* backdrop, inset by --cut; its radius must shrink by --cut too to
            stay concentric with the outer border (full --radius reads rounder
            than the edge, giving an uneven shimmer ring at the corners). */}
        <div className={styles.backdrop} />
      </button>
    )
  }
)

ShimmerButton.displayName = "ShimmerButton"
