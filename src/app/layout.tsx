import type { Metadata } from "next";
import { Toaster } from "sonner";
import { I18nProvider } from "@/lib/i18n";
import { PageTransitionOverlay } from "@/components/ui/PageTransitionOverlay";
import "./globals.css";

export const metadata: Metadata = {
  title: "ODD Budget Tracker — Analyse des budgets municipaux",
  description:
    "Plateforme d'analyse de l'engagement des municipalités tunisiennes envers les Objectifs de Développement Durable (ODD)",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased">
        <I18nProvider>
          <PageTransitionOverlay />
          {children}
          <Toaster position="top-center" richColors />
        </I18nProvider>
      </body>
    </html>
  );
}

