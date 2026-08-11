"use client";

import { useEffect, useRef, useState, Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";

/**
 * Top navigation progress bar.
 *
 * Unlike a fixed-timer overlay, this is tied to the *real* navigation:
 *  - it starts when the user triggers an internal navigation (link click or
 *    browser back/forward),
 *  - it trickles toward ~90% while the route is loading,
 *  - and it only completes (100% → fade out) when the new route actually
 *    commits (pathname / searchParams change).
 *
 * No full-screen backdrop blur — just a thin, GPU-cheap bar at the top.
 */
function NavigationBar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);

  const activeRef = useRef(false);
  const trickleRef = useRef<number | null>(null);
  const hideRef = useRef<number | null>(null);
  const firstRender = useRef(true);

  const clearTrickle = () => {
    if (trickleRef.current !== null) {
      window.clearInterval(trickleRef.current);
      trickleRef.current = null;
    }
  };

  const start = () => {
    if (activeRef.current) return;
    activeRef.current = true;
    if (hideRef.current !== null) window.clearTimeout(hideRef.current);
    setVisible(true);
    setProgress(12);
    clearTrickle();
    // Ease toward 90% so the bar keeps moving while the route loads,
    // but never "finishes" until the navigation actually commits.
    trickleRef.current = window.setInterval(() => {
      setProgress((current) => (current < 90 ? current + (90 - current) * 0.14 : current));
    }, 180);
  };

  const done = () => {
    if (!activeRef.current) return;
    activeRef.current = false;
    clearTrickle();
    setProgress(100);
    hideRef.current = window.setTimeout(() => {
      setVisible(false);
      setProgress(0);
    }, 260);
  };

  // The route committed → finish the bar. Skips the initial mount.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    done();
  }, [pathname, searchParams]);

  // Start the bar on internal link clicks and on browser back/forward.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const anchor = (e.target as HTMLElement)?.closest?.("a");
      if (!anchor || anchor.target || anchor.hasAttribute("download")) return;
      const href = anchor.getAttribute("href");
      if (!href) return;
      let url: URL;
      try {
        url = new URL(href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;
      // Ignore pure hash / same-URL clicks (in-page scrolling).
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      start();
    };

    const onPopState = () => start();

    // Capture phase so we register the intent before other handlers run.
    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPopState);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPopState);
      clearTrickle();
      if (hideRef.current !== null) window.clearTimeout(hideRef.current);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        height: 3,
        zIndex: 99999,
        pointerEvents: "none",
        opacity: visible ? 1 : 0,
        transition: "opacity 220ms ease",
      }}
    >
      <div
        style={{
          height: "100%",
          width: `${progress}%`,
          background: "linear-gradient(90deg, #2563eb, #38bdf8 55%, #6366f1)",
          boxShadow: "0 0 10px rgba(56, 189, 248, 0.55)",
          borderRadius: "0 2px 2px 0",
          transition: "width 200ms ease",
        }}
      />
    </div>
  );
}

export function PageTransitionOverlay() {
  return (
    <Suspense fallback={null}>
      <NavigationBar />
    </Suspense>
  );
}
