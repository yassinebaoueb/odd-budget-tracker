"use client";

import { motion, HTMLMotionProps } from "framer-motion";
import { ReactNode } from "react";

interface AnimatedCardProps extends HTMLMotionProps<"div"> {
  children: ReactNode;
  delay?: number;
  className?: string;
  noHover?: boolean;
}

export function AnimatedCard({
  children,
  delay = 0,
  className = "",
  noHover = false,
  ...props
}: AnimatedCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.4,
        delay,
        type: "spring",
        stiffness: 260,
        damping: 20,
      }}
      whileHover={
        !noHover
          ? {
              scale: 1.02,
              y: -2,
              boxShadow:
                "0 10px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.01)",
            }
          : undefined
      }
      className={`bg-white rounded-2xl border border-slate-100 shadow-sm p-6 overflow-hidden ${
        !noHover ? "cursor-default transition-colors hover:border-slate-200" : ""
      } ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  );
}
