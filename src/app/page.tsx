"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import LanguageToggle from "@/components/LanguageToggle";
import { useI18n } from "@/lib/i18n";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Database,
  FileDown,
  FileSpreadsheet,
  Landmark,
  Map,
  ShieldCheck,
  Target,
  UsersRound,
  X,
} from "lucide-react";

function PrivacyModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { t } = useI18n();
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.98, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        onClick={(event) => event.stopPropagation()}
        className="flex max-h-[80vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 className="text-lg font-bold text-slate-950">{t("landing.privacyTitle")}</h2>
          <button onClick={onClose} className="grid h-9 w-9 place-items-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 space-y-4 overflow-y-auto px-6 py-6 text-sm leading-relaxed text-slate-600">
          <p><strong className="text-slate-950">{t("landing.privacy1Title")}</strong><br />{t("landing.privacy1Text")}</p>
          <p><strong className="text-slate-950">{t("landing.privacy2Title")}</strong><br />{t("landing.privacy2Text")}</p>
          <p><strong className="text-slate-950">{t("landing.privacy3Title")}</strong><br />{t("landing.privacy3Text")}</p>
          <p><strong className="text-slate-950">{t("landing.privacy4Title")}</strong><br />{t("landing.privacy4Text")}</p>
          <p className="text-xs text-slate-400">{t("landing.lastUpdate")}</p>
        </div>
      </motion.div>
    </div>
  );
}

function ContactModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { t } = useI18n();
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.98, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 className="text-lg font-bold text-slate-950">{t("landing.contactTitle")}</h2>
          <button onClick={onClose} className="grid h-9 w-9 place-items-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="space-y-5 px-6 py-7 text-sm leading-relaxed text-slate-600">
          <p>{t("landing.contactText")}</p>
          <div className="rounded-xl bg-[#eef6ff] px-4 py-3">
            <p className="font-semibold text-slate-900">contact@oddbudget.tn</p>
            <p className="mt-1 text-slate-500">+216 71 123 456</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

const modules = [
  {
    title: "Import Excel",
    eyebrow: "Donnees",
    icon: FileSpreadsheet,
    metric: "1 248",
    metricLabel: "lignes budgetaires",
    color: "#005596",
    description: "Importer, controler et nettoyer les fichiers budgetaires municipaux avant analyse.",
    details: ["Detection des colonnes", "Controle des montants", "Historique des imports"],
  },
  {
    title: "Mapping ODD",
    eyebrow: "Moteur ODD",
    icon: Target,
    metric: "17",
    metricLabel: "objectifs suivis",
    color: "#0e7490",
    description: "Relier les codes budgetaires aux Objectifs de Developpement Durable avec justification.",
    details: ["Poids par ODD", "Signe positif ou negatif", "Validation du mapping"],
  },
  {
    title: "Analyse",
    eyebrow: "Indicateurs",
    icon: BarChart3,
    metric: "68%",
    metricLabel: "alignement calcule",
    color: "#1d4ed8",
    description: "Calculer les scores, suivre l'evolution et comparer les priorites budgetaires.",
    details: ["Scores automatiques", "Tendances annuelles", "Repartition par objectif"],
  },
  {
    title: "Cartographie",
    eyebrow: "Territoires",
    icon: Map,
    metric: "24",
    metricLabel: "gouvernorats",
    color: "#7c3aed",
    description: "Visualiser les resultats par municipalite, gouvernorat et priorite locale.",
    details: ["Vue territoriale", "Comparaisons locales", "Lecture citoyenne"],
  },
  {
    title: "Rapports",
    eyebrow: "Exports",
    icon: FileDown,
    metric: "PDF",
    metricLabel: "syntheses",
    color: "#b91c1c",
    description: "Produire des rapports clairs pour la decision, le suivi et la communication.",
    details: ["Exports propres", "Syntheses decideurs", "Traçabilite"],
  },
  {
    title: "Roles",
    eyebrow: "Gouvernance",
    icon: ShieldCheck,
    metric: "4",
    metricLabel: "espaces utilisateurs",
    color: "#334155",
    description: "Adapter l'experience aux administrateurs, analystes, decideurs et citoyens.",
    details: ["Acces separes", "Permissions", "Parcours dedies"],
  },
];

const workflow = [
  "Importer les donnees",
  "Verifier les referentiels",
  "Mapper les codes aux ODD",
  "Calculer les indicateurs",
  "Partager les resultats",
];

export default function WelcomePage() {
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [showContact, setShowContact] = useState(false);
  const [activeModuleIndex, setActiveModuleIndex] = useState(0);
  const activeModule = modules[activeModuleIndex];
  const ActiveIcon = activeModule.icon;

  useEffect(() => {
    const interval = window.setInterval(() => {
      setActiveModuleIndex((current) => (current + 1) % modules.length);
    }, 5500);

    return () => window.clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-[#f4f8ff] text-slate-950">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 lg:px-8">
          <Link href="/" className="flex items-center gap-3">
            <img src="/logo-main-transparent.png" alt="ODD Budget" className="h-12 w-12 object-contain" />
            <div className="leading-tight">
              <p className="text-xl font-black text-[#005596]">ODD</p>
              <p className="-mt-1 text-xl font-black text-[#005596]">Budget</p>
            </div>
          </Link>

          <nav className="hidden items-center gap-8 text-sm font-semibold text-slate-700 lg:flex">
            <a href="#accueil" className="hover:text-[#005596]">Accueil</a>
            <a href="#modules" className="hover:text-[#005596]">Modules</a>
            <a href="#processus" className="hover:text-[#005596]">Processus</a>
            <a href="#roles" className="hover:text-[#005596]">Roles</a>
            <button onClick={() => setShowContact(true)} className="hover:text-[#005596]">Contact</button>
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden sm:block">
              <LanguageToggle />
            </div>
            <Link href="/login" className="hidden rounded-full border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-800 transition hover:border-[#005596] hover:text-[#005596] sm:inline-flex">
              Se connecter
            </Link>
            <Link href="/register" className="rounded-full bg-[#005596] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#00447a]">
              Creer un compte
            </Link>
          </div>
        </div>
      </header>

      <main id="accueil">
        <section className="relative overflow-hidden">
          <video
            autoPlay
            muted
            loop
            playsInline
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover opacity-55"
          >
            <source src="/videos/desk-work-loop.mp4" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-gradient-to-r from-[#f4f8ff]/90 via-[#f4f8ff]/62 to-[#e8f3ff]/28" />
          <div className="absolute inset-0 bg-white/5" />
          <div className="absolute left-0 top-20 h-80 w-80 rounded-full bg-[#d8ebff]/70 blur-3xl" />
          <div className="absolute right-0 top-44 h-96 w-96 rounded-full bg-[#c7e1ff]/45 blur-3xl" />

          <div className="mx-auto grid max-w-7xl gap-12 px-5 py-14 lg:grid-cols-[0.9fr_1.1fr] lg:px-8 lg:py-16">
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="relative z-10">
              <div className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-slate-800 shadow-sm shadow-blue-950/10">
                <span className="h-2.5 w-2.5 rounded-full bg-red-600" />
                Plateforme tunisienne d'analyse budgetaire ODD
              </div>
              <h1 className="mt-8 max-w-3xl text-5xl font-black leading-[1.02] text-slate-950 lg:text-6xl">
                Vos budgets municipaux deviennent lisibles, mesurables et comparables.
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
                ODD Budget transforme les donnees budgetaires des municipalites tunisiennes en indicateurs ODD, tableaux de bord, cartes et rapports utiles a la decision locale.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href="/register" className="inline-flex items-center justify-center gap-2 rounded-full bg-[#005596] px-6 py-3 text-sm font-black text-white transition hover:bg-[#00447a]">
                  Commencer l'analyse <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/login" className="inline-flex items-center justify-center rounded-full border border-slate-300 bg-white/70 px-6 py-3 text-sm font-black text-slate-900 transition hover:bg-white">
                  Se connecter
                </Link>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }} className="relative z-10 self-center">
              <div className="rounded-[2.5rem] border border-white/70 bg-white/70 p-4 shadow-2xl shadow-blue-950/10 backdrop-blur">
                <motion.div
                  key={activeModule.title}
                  initial={{ opacity: 0, y: 14, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.35 }}
                  className="rounded-[2rem] p-6 text-white shadow-xl"
                  style={{ backgroundColor: activeModule.color, boxShadow: `0 22px 46px ${activeModule.color}2b` }}
                >
                  <div className="flex items-start justify-between gap-6">
                    <div>
                      <p className="text-sm font-bold text-white/75">{activeModule.eyebrow}</p>
                      <h2 className="mt-2 text-3xl font-black">{activeModule.title}</h2>
                      <p className="mt-3 max-w-lg text-sm leading-6 text-white/80">{activeModule.description}</p>
                    </div>
                    <ActiveIcon className="h-10 w-10 shrink-0 text-white" />
                  </div>

                  <div className="mt-6 grid gap-5 sm:grid-cols-[0.45fr_1fr]">
                    <div>
                      <p className="text-4xl font-black">{activeModule.metric}</p>
                      <p className="mt-1 text-sm font-bold text-white/75">{activeModule.metricLabel}</p>
                    </div>
                    <div className="space-y-3">
                      {activeModule.details.map((detail, index) => {
                        const widths = ["84%", "62%", "46%"];
                        return (
                          <div key={detail}>
                            <div className="mb-1.5 flex items-center justify-between text-xs font-bold text-white/85">
                              <span>{detail}</span>
                              <span>{widths[index]}</span>
                            </div>
                            <div className="h-2 rounded-full bg-white/15">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: widths[index] }}
                                transition={{ duration: 0.7, delay: index * 0.12 }}
                                className="h-2 rounded-full bg-white"
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>

                <div className="grid gap-4 px-3 pb-3 pt-5 sm:grid-cols-3">
                  {[
                    ["Budget total", "45,2 MD"],
                    ["Lignes", "1 248"],
                    ["ODD couverts", "15/17"],
                  ].map(([label, value]) => (
                    <div key={label} className="border-l border-slate-200 pl-4">
                      <p className="text-xs font-semibold text-slate-500">{label}</p>
                      <p className="mt-1 text-xl font-black text-slate-950">{value}</p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        <section id="modules" className="bg-[#f8fbff]">
          <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
            <div className="mb-10 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="text-sm font-black uppercase text-[#005596]">Blocs dynamiques</p>
                <h2 className="mt-3 max-w-2xl text-4xl font-black text-slate-950">
                  Passez sur un module pour changer l'aperçu.
                </h2>
              </div>
              <p className="max-w-xl leading-7 text-slate-600">
                Chaque bloc modifie le panneau d'analyse, les chiffres, les details et l'accent couleur.
              </p>
            </div>

            <div className="grid gap-6 lg:grid-cols-[1fr_0.86fr]">
              <div className="rounded-[1.75rem] border border-slate-200 bg-[#f8fbff] p-3">
                <div className="grid gap-2">
                {modules.map((module, index) => {
                  const Icon = module.icon;
                  const isActive = activeModuleIndex === index;
                  return (
                    <button
                      key={module.title}
                      type="button"
                      onMouseEnter={() => setActiveModuleIndex(index)}
                      onFocus={() => setActiveModuleIndex(index)}
                      onClick={() => setActiveModuleIndex(index)}
                      className={`group rounded-[1.1rem] border p-3.5 text-left transition ${
                        isActive
                          ? "border-[#005596] bg-white shadow-md shadow-blue-950/10"
                          : "border-transparent bg-transparent hover:border-slate-200 hover:bg-white"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-xs font-black uppercase text-[#005596]">{module.eyebrow}</p>
                          <h3 className="mt-1 text-base font-black text-slate-950">{module.title}</h3>
                        </div>
                        <div
                          className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-white transition group-hover:scale-105"
                          style={{ backgroundColor: module.color }}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                      </div>
                      <p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-600">{module.description}</p>
                    </button>
                  );
                })}
                </div>
              </div>

              <motion.div
                key={`detail-${activeModule.title}`}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3 }}
                className="relative overflow-hidden rounded-[1.5rem] bg-[#005596] p-5 text-white shadow-xl shadow-[#005596]/15"
              >
                <div className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-white/10" />
                <div className="absolute -bottom-16 left-12 h-36 w-36 rounded-full bg-white/10" />
                <div className="relative z-10 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-black uppercase text-blue-100">Aperçu actif</p>
                    <h3 className="mt-2 text-2xl font-black">{activeModule.title}</h3>
                    <p className="mt-3 max-w-md text-sm leading-6 text-blue-100">{activeModule.description}</p>
                  </div>
                  <ActiveIcon className="h-9 w-9 shrink-0 text-white" />
                </div>
                <div className="relative z-10 mt-5 grid gap-4 sm:grid-cols-[0.62fr_1fr]">
                  <div className="rounded-xl bg-white/10 p-4">
                    <p className="text-3xl font-black">{activeModule.metric}</p>
                    <p className="mt-1 text-xs font-bold text-blue-100">{activeModule.metricLabel}</p>
                  </div>
                  <div className="divide-y divide-white/15 border-y border-white/15">
                    {activeModule.details.map((detail) => (
                      <div key={detail} className="flex items-center gap-2 py-2.5 text-xs font-bold">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {detail}
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        <section id="processus" className="bg-[#003f73] text-white">
          <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 lg:grid-cols-[0.85fr_1.15fr] lg:px-8">
            <div>
              <p className="text-sm font-black uppercase text-blue-100">Processus</p>
              <h2 className="mt-3 text-4xl font-black">Une experience qui accompagne l'analyse.</h2>
              <p className="mt-5 leading-8 text-blue-100">
                Le parcours guide les equipes depuis l'import jusqu'aux rapports, avec un suivi clair de chaque etape.
              </p>
            </div>
            <div className="relative">
              <div className="absolute left-5 top-6 hidden h-[calc(100%-3rem)] w-px bg-white/20 sm:block" />
              {workflow.map((step, index) => (
                <motion.div
                  key={step}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 0.25, delay: index * 0.05 }}
                  className="relative grid gap-4 rounded-2xl px-5 py-4 transition hover:bg-white/10 sm:grid-cols-[72px_1fr]"
                >
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-white text-sm font-black text-[#005596]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <p className="text-lg font-black">{step}</p>
                    <p className="mt-1 text-sm text-blue-100">
                      {index === 0 && "Reception et preparation des fichiers municipaux."}
                      {index === 1 && "Controle des codes, montants et referentiels."}
                      {index === 2 && "Association documentee avec les Objectifs de Developpement Durable."}
                      {index === 3 && "Production des scores, tendances et repartitions."}
                      {index === 4 && "Restitution sous forme de tableaux de bord et rapports."}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <section id="roles" className="bg-[#f4f8ff]">
          <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
            <p className="text-sm font-black uppercase text-[#005596]">Roles</p>
            <h2 className="mt-3 text-4xl font-black text-slate-950">Des espaces adaptes aux responsabilites.</h2>
            <div className="mt-10 grid gap-x-12 gap-y-8 border-y border-slate-200 py-9 md:grid-cols-2">
              {[
                ["Administrateur", "Gestion des utilisateurs, roles, referentiels et validations."],
                ["Analyste", "Imports, nettoyage, mapping ODD, calculs et preparation des rapports."],
                ["Decideur local", "Lecture strategique des priorites budgetaires et suivi des indicateurs."],
                ["Citoyen", "Consultation publique simplifiee des resultats et engagements municipaux."],
              ].map(([role, text]) => (
                <div key={role} className="flex gap-4">
                  <UsersRound className="mt-1 h-5 w-5 shrink-0 text-[#005596]" />
                  <div>
                    <h3 className="text-lg font-black text-slate-950">{role}</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-[#005596] text-white">
          <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-12 lg:flex-row lg:items-center lg:justify-between lg:px-8">
            <div>
              <h2 className="text-4xl font-black">Pret a analyser vos budgets ?</h2>
              <p className="mt-3 max-w-2xl text-blue-100">
                Accedez aux imports, mappings, indicateurs, tableaux de bord et rapports de la plateforme.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href="/register" className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-black text-[#005596] transition hover:bg-blue-50">
                Creer un compte <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/login" className="inline-flex items-center justify-center rounded-full border border-white/30 px-6 py-3 text-sm font-black text-white transition hover:bg-white/10">
                Se connecter
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-[#003f73] text-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-10 sm:grid-cols-2 lg:grid-cols-5 lg:px-8">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3">
              <img src="/logo-main-transparent.png" alt="" className="h-11 w-11 object-contain" />
              <div className="text-xl font-black leading-tight">ODD<br />Budget</div>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-6 text-blue-100">
              Plateforme tunisienne d'analyse budgetaire municipale alignee sur les Objectifs de Developpement Durable.
            </p>
          </div>
          <div>
            <h3 className="font-bold">Liens utiles</h3>
            <div className="mt-4 space-y-2 text-sm text-blue-100">
              <a href="#accueil" className="block hover:text-white">Accueil</a>
              <a href="#modules" className="block hover:text-white">Modules</a>
              <Link href="/login" className="block hover:text-white">Se connecter</Link>
            </div>
          </div>
          <div>
            <h3 className="font-bold">Legal</h3>
            <div className="mt-4 space-y-2 text-sm text-blue-100">
              <button onClick={() => setShowPrivacy(true)} className="block hover:text-white">Confidentialite</button>
              <button onClick={() => setShowPrivacy(true)} className="block hover:text-white">Conditions d'utilisation</button>
            </div>
          </div>
          <div>
            <h3 className="font-bold">Contact</h3>
            <div className="mt-4 space-y-2 text-sm text-blue-100">
              <button onClick={() => setShowContact(true)} className="block hover:text-white">contact@oddbudget.tn</button>
              <p>+216 71 123 456</p>
            </div>
          </div>
        </div>
        <div className="border-t border-white/10 py-5 text-center text-sm text-blue-100">
          © 2026 ODD Budget - Tunisie. Tous droits reserves.
        </div>
      </footer>

      <PrivacyModal isOpen={showPrivacy} onClose={() => setShowPrivacy(false)} />
      <ContactModal isOpen={showContact} onClose={() => setShowContact(false)} />
    </div>
  );
}
