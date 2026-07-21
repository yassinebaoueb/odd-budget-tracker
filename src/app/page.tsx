"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  Database,
  Landmark,
  ArrowRight,
  X
} from "lucide-react";

// --- 1. PRIVACY POLICY MODAL ---
function PrivacyModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] flex flex-col overflow-hidden border border-slate-200"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <h2 className="text-lg font-bold text-slate-900">Politique de Confidentialité</h2>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-6 text-sm text-slate-600 space-y-4 leading-relaxed">
          <p><strong className="text-slate-900">1. Collecte des données</strong><br />Nous collectons uniquement les informations nécessaires à la création de votre compte (nom, email, municipalité) pour l'analyse des budgets ODD.</p>
          <p><strong className="text-slate-900">2. Utilisation</strong><br />Vos données sont utilisées exclusivement pour générer des tableaux de bord et des rapports d'engagement ODD. Elles ne sont jamais partagées avec des tiers.</p>
          <p><strong className="text-slate-900">3. Sécurité</strong><br />Toutes les données sont stockées sur des serveurs sécurisés (Supabase) et cryptées lors du transfert.</p>
          <p><strong className="text-slate-900">4. Vos droits</strong><br />Vous pouvez à tout moment demander la suppression de vos données en contactant l'administrateur de la plateforme.</p>
          <p className="text-slate-400 text-xs mt-4">Dernière mise à jour : Juillet 2026</p>
        </div>
        <div className="px-6 py-4 border-t border-slate-100 flex justify-end bg-slate-50/50">
          <button onClick={onClose} className="px-6 py-2 bg-[#005596] text-white text-sm font-medium rounded-xl hover:bg-[#00447a] transition-colors shadow-sm shadow-[#005596]/20">
            Fermer
          </button>
        </div>
      </motion.div>
    </div>
  );
}

// --- 2. CONTACT MODAL ---
function ContactModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-lg flex flex-col overflow-hidden border border-slate-200"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <h2 className="text-lg font-bold text-slate-900">Contactez-nous</h2>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="px-6 py-8 text-sm text-slate-600 space-y-6 leading-relaxed">
          <p className="text-slate-800">
            Une question sur vos données, l'utilisation de la plateforme ou sur les rapports ODD ? Notre équipe vous répond dans les plus brefs délais.
          </p>
          <div className="bg-slate-50 rounded-xl p-4 space-y-3 border border-slate-100">
            <div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Support Technique</span>
              <p className="font-medium text-slate-800">support@budget-odd.tn</p>
            </div>
            <div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Partenariats & Administratif</span>
              <p className="font-medium text-slate-800">admin@budget-odd.tn</p>
            </div>
          </div>
        </div>
        <div className="px-6 py-4 border-t border-slate-100 flex justify-end bg-slate-50/50">
          <button onClick={onClose} className="px-6 py-2 bg-[#005596] text-white text-sm font-medium rounded-xl hover:bg-[#00447a] transition-colors shadow-sm shadow-[#005596]/20">
            Fermer
          </button>
        </div>
      </motion.div>
    </div>
  );
}

// --- MAIN PAGE COMPONENT ---
export default function WelcomePage() {
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [showContact, setShowContact] = useState(false);

  return (
    <div className="min-h-screen w-full bg-white text-slate-900 relative flex flex-col lg:flex-row">

      {/* LEFT SIDE: White Content */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative z-10 w-full lg:w-5/12 min-h-screen overflow-y-auto flex flex-col px-6 sm:px-8 lg:px-12 xl:px-16 py-5 lg:py-6 bg-white"
      >
        <div className="flex-1 flex flex-col justify-center w-full max-w-lg mx-auto lg:mx-0 py-4">

          {/* 1. BIG, ATTRACTIVE LOGO */}
          <div className="w-full flex justify-center mb-4 lg:mb-5">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              whileHover={{ scale: 1.03 }}
              className="relative inline-block"
            >
              {/* Large Glowing Halo */}
              <div className="absolute -inset-10 bg-blue-500/10 blur-3xl rounded-full" />
              <img
                src="/logo.png"
                alt="BUDGET"
                className="relative z-10 w-44 sm:w-56 lg:w-64 xl:w-72 h-auto object-contain drop-shadow-sm"
              />
            </motion.div>
          </div>

          {/* Hero Text */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="space-y-3 mb-5 lg:mb-6"
          >
            <h2 className="text-3xl sm:text-4xl lg:text-[2.65rem] xl:text-5xl font-extrabold leading-tight text-slate-900">
              Visualisez l&apos;impact <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#005596] to-blue-500">
                budgétaire des ODD
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base lg:text-[1.05rem] leading-relaxed">
              Analysez les budgets municipaux tunisiens pour mesurer l&apos;engagement envers les 17 Objectifs de Développement Durable.
            </p>
          </motion.div>

          {/* Call-to-Action Button */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
          >
            <Link href="/register">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full bg-[#005596] hover:bg-[#00447a] text-white py-3 rounded-xl font-medium flex items-center justify-center gap-2 transition-all shadow-md shadow-[#005596]/20"
              >
                Commencer l&apos;inscription
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            </Link>
            <p className="text-xs text-center text-slate-400 mt-3">
              Déjà un compte ? <Link href="/login" className="text-[#005596] font-medium underline">Se connecter</Link>
            </p>
          </motion.div>

        </div>

        {/* Footer with Modal Triggers */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="text-xs text-slate-400 flex justify-center lg:justify-start gap-6 mt-auto pt-4 w-full max-w-lg mx-auto lg:mx-0"
        >
          <span>© 2026 BUDGET</span>

          {/* Politique Link Trigger */}
          <button
            onClick={() => setShowPrivacy(true)}
            className="cursor-pointer hover:text-slate-900 transition-colors focus:outline-none"
          >
            Politique
          </button>

          {/* Contact Link Trigger */}
          <button
            onClick={() => setShowContact(true)}
            className="cursor-pointer hover:text-slate-900 transition-colors focus:outline-none"
          >
            Contact
          </button>
        </motion.div>
      </motion.div>

      {/* RIGHT SIDE: Video */}
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="hidden lg:block relative w-7/12 min-h-screen bg-slate-100 overflow-hidden"
      >
        <motion.video
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
          initial={{ scale: 1.1 }}
          animate={{
            scale: [1.1, 1.05, 1.1],
            y: [0, -15, 0]
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
        >
          <source src="/videos/desk-work-loop.mp4" type="video/mp4" />
        </motion.video>

        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 1.5, duration: 0.8 }}
          className="absolute bottom-12 right-12 z-20 flex gap-4 bg-white/90 backdrop-blur-md border border-slate-200 shadow-lg p-4 rounded-2xl"
        >
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
            <Database className="w-4 h-4 text-[#005596]" /> Supabase
          </div>
          <div className="w-px h-6 bg-slate-200" />
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
            <Landmark className="w-4 h-4 text-amber-600" /> 350 Municipalités
          </div>
        </motion.div>
      </motion.div>

      {/* Render the Modals at the bottom of the page */}
      <PrivacyModal isOpen={showPrivacy} onClose={() => setShowPrivacy(false)} />
      <ContactModal isOpen={showContact} onClose={() => setShowContact(false)} />
    </div>
  );
}
