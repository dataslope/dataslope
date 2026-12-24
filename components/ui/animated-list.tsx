"use client";

import React from "react";
import { motion, type MotionProps } from "motion/react";
import styles from "./animated-list.module.css";

export function AnimatedListItem({ children }: { children: React.ReactNode }) {
  const animations: MotionProps = {
    initial: { scale: 0, opacity: 0 },
    animate: { scale: 1, opacity: 1, originY: 0 },
    exit: { scale: 0, opacity: 0 },
    transition: { type: "spring", stiffness: 350, damping: 40 },
  };

  return (
    <motion.div {...animations} layout className={styles.item}>
      {children}
    </motion.div>
  );
}
