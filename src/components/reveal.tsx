import { motion } from "framer-motion";
import type { ReactNode } from "react";

/**
 * Fade + rise on view. The same props render on the server and the client; with
 * prefers-reduced-motion, <MotionConfig reducedMotion="user"> skips the movement and keeps the fade.
 */
export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      className={className ?? ""}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.55, delay, ease: [0.2, 0.7, 0.2, 1] }}
    >
      {children}
    </motion.div>
  );
}
