"use client";

import { Languages } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export default function LanguageToggle({ compact = false }: { compact?: boolean }) {
  const { locale, toggleLocale, t } = useI18n();
  const nextLocale = locale === "ar" ? "fr" : "ar";

  return (
    <button
      type="button"
      onClick={toggleLocale}
      title={t("common.language")}
      className={`inline-flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition-colors hover:bg-slate-50 ${
        compact ? "h-9 px-3 text-xs" : "h-10 px-4 text-sm"
      }`}
    >
      <Languages className="h-4 w-4" />
      <span>{nextLocale === "ar" ? "العربية" : "FR"}</span>
    </button>
  );
}
