"use client";

import React, { useEffect, useState, Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

function PageTransitionContent() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isNavigating, setIsNavigating] = useState(false);
  const [progress, setProgress] = useState(0);

  // Trigger transition blur when pathname or searchParams change
  useEffect(() => {
    setIsNavigating(true);
    setProgress(45);

    const timer1 = setTimeout(() => setProgress(85), 60);
    const timer2 = setTimeout(() => {
      setProgress(100);
      setTimeout(() => {
        setIsNavigating(false);
        setProgress(0);
      }, 100);
    }, 180);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, [pathname, searchParams]);

  // Intercept link clicks to show blur transition instantly on user click
  useEffect(() => {
    const handleAnchorClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const anchor = target.closest("a");

      if (anchor && anchor.href) {
        const targetUrl = new URL(anchor.href, window.location.href);
        const currentUrl = new URL(window.location.href);

        // Only trigger for same-origin internal navigations that change path/search
        if (
          targetUrl.origin === currentUrl.origin &&
          (targetUrl.pathname !== currentUrl.pathname || targetUrl.search !== currentUrl.search) &&
          !anchor.target &&
          !e.ctrlKey &&
          !e.metaKey
        ) {
          setIsNavigating(true);
          setProgress(30);
        }
      }
    };

    document.addEventListener("click", handleAnchorClick);
    return () => document.removeEventListener("click", handleAnchorClick);
  }, []);

  return (
    <AnimatePresence mode="wait">
      {isNavigating && (
        <motion.div
          key="page-blur-transition"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15, ease: "easeInOut" }}
          className="fixed inset-0 z-[99999] bg-white/15 dark:bg-slate-950/15 backdrop-blur-md select-none pointer-events-auto"
        >
          {/* Top Slim Progress Line — Ultra Simple & Fast */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-transparent overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-blue-600 via-sky-400 to-indigo-500 shadow-sm"
              initial={{ width: "0%" }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.18, ease: "easeOut" }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function PageTransitionOverlay() {
  return (
    <Suspense fallback={null}>
      <PageTransitionContent />
    </Suspense>
  );
}



