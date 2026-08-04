"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";

interface AppLogoProps {
  className?: string;
  size?: number;
  showText?: boolean;
  animateLoop?: boolean;
}

export function AppLogo({
  className = "",
  size = 140,
  showText = false,
  animateLoop = false,
}: AppLogoProps) {
  return (
    <div className={`flex flex-col items-center justify-center text-center font-sans select-none ${className}`}>
      {/* Dynamic Standalone Logo Mark — Smooth Loop Motion */}
      <motion.div 
        className="relative flex items-center justify-center shrink-0 cursor-pointer"
        style={{ width: size, height: size }}
        animate={animateLoop ? { rotate: 360 } : undefined}
        transition={
          animateLoop
            ? {
                repeat: Infinity,
                duration: 20,
                ease: "linear",
              }
            : undefined
        }
        whileHover={{ scale: 1.08 }}
      >
        <Image
          src="/logo-main-transparent.png"
          alt="ODD Budget Logo"
          width={size * 2}
          height={size * 2}
          className="object-contain w-full h-full pointer-events-none"
          priority
        />
      </motion.div>

      {showText && (
        <div className="flex items-center gap-2 whitespace-nowrap leading-none mt-4">
          <span className="font-black tracking-tight text-slate-900 dark:text-white text-3xl">
            ODD
          </span>
          <span className="font-extrabold tracking-tight text-blue-600 dark:text-blue-400 text-3xl">
            BUDGET
          </span>
        </div>
      )}
    </div>
  );
}








