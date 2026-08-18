"use client";

import { motion, type MotionProps } from "framer-motion";

const FADE = {
  initial: { opacity: 0, y: 8 } as MotionProps["initial"],
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.35, ease: "easeOut" as const },
};

type FadeProps = {
  children: React.ReactNode;
  delay?: number;
  className?: string;
};

export function FadeIn({ children, delay = 0, className }: FadeProps) {
  return (
    <motion.div
      initial={FADE.initial}
      animate={FADE.animate}
      transition={{ ...FADE.transition, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
