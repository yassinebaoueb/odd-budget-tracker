"use client";

import { useEffect } from "react";
import { RefreshCw, AlertTriangle, Home } from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";

export default function MunicipalitiesError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Erreur dans la page Municipalités:", error);

    // Auto-reload once if ChunkLoadError occurs (typical in dev server or post-deploy chunk mismatch)
    const isChunkError =
      error.name === "ChunkLoadError" ||
      error.message?.toLowerCase().includes("loading chunk") ||
      error.message?.toLowerCase().includes("failed to fetch dynamically imported module");

    if (isChunkError) {
      const hasReloadedKey = "chunk_error_reloaded";
      const lastReload = sessionStorage.getItem(hasReloadedKey);
      const now = Date.now();
      // Reload if we haven't reloaded in the last 10 seconds to prevent infinite reload loop
      if (!lastReload || now - parseInt(lastReload, 10) > 10000) {
        sessionStorage.setItem(hasReloadedKey, String(now));
        window.location.reload();
      }
    }
  }, [error]);

  const isChunk =
    error.name === "ChunkLoadError" ||
    error.message?.toLowerCase().includes("loading chunk") ||
    error.message?.toLowerCase().includes("failed to fetch dynamically imported module");

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-2xl text-center space-y-6"
      >
        <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-500 mx-auto flex items-center justify-center">
          <AlertTriangle className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
            {isChunk ? "Mise à jour des modules" : "Erreur de chargement"}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            {isChunk
              ? "Les modules de l'application ont été mis à jour. Le rechargement de la page rétablira l'affichage."
              : error.message || "Une erreur est survenue lors du chargement de la page des municipalités."}
          </p>
        </div>

        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => {
              if (isChunk) {
                window.location.reload();
              } else {
                reset();
              }
            }}
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs shadow-md shadow-blue-500/20 flex items-center gap-2 transition"
          >
            <RefreshCw className="w-4 h-4" />
            {isChunk ? "Recharger la page" : "Réessayer"}
          </button>

          <Link
            href="/overview"
            className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-medium text-xs flex items-center gap-2 transition"
          >
            <Home className="w-4 h-4" />
            Tableau de bord
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
