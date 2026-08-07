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
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800;900&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@400;500;600;700&display=swap"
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
