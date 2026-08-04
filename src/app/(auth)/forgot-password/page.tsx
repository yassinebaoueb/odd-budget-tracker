"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Mail, ArrowLeft, ArrowRight, CheckCircle, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email.trim()) {
      toast.error("Veuillez entrer votre adresse email.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Veuillez entrer une adresse email valide.");
      return;
    }

    setIsLoading(true);

    try {
      const supabase = createClient();
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
      });

      if (resetError) {
        toast.error(resetError.message);
        setIsLoading(false);
        return;
      }

      toast.success("Email de réinitialisation envoyé !");
      setIsSent(true);
    } catch {
      toast.error("Une erreur inattendue s'est produite. Veuillez réessayer.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative h-screen w-full bg-[#ecf4ff] text-slate-900 overflow-hidden flex flex-col lg:flex-row">
      <img
        src="/logo-watermark.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute right-8 top-1/2 hidden w-[520px] max-w-[46vw] -translate-y-1/2 select-none object-contain opacity-[0.055] lg:block"
      />

      {/* LEFT SIDE: Form */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full lg:w-5/12 bg-[#ecf4ff] flex flex-col justify-center px-8 py-12 lg:px-20 xl:px-24 relative z-10 h-full"
      >
        <div className="flex flex-col items-center justify-center text-center w-full max-w-md mx-auto">

          {/* LOGO */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            whileHover={{ scale: 1.03 }}
            className="relative inline-block mb-6"
          >
            <div className="absolute -inset-10 bg-blue-500/15 blur-3xl rounded-full pointer-events-none" />
            <img src="/logo-main-transparent.png" alt="BUDGET" className="relative z-10 w-28 lg:w-36 h-auto object-contain drop-shadow-sm" />
          </motion.div>

          {/* TITLE */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mb-8"
          >
            <h1 className="text-3xl font-bold text-slate-900">Mot de passe oublié ?</h1>
            <p className="text-slate-500 mt-2">
              {isSent
                ? "Un email de réinitialisation a été envoyé."
                : "Entrez votre adresse email pour recevoir un lien de réinitialisation."}
            </p>
          </motion.div>

          {/* SUCCESS STATE */}
          {isSent ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              className="w-full space-y-6"
            >
              <div className="w-16 h-16 rounded-full bg-green-50 border border-green-200 flex items-center justify-center mx-auto">
                <CheckCircle className="w-8 h-8 text-green-500" />
              </div>
              <div className="bg-white rounded-xl border border-slate-200 p-5 text-left space-y-3 shadow-sm">
                <p className="text-sm text-slate-700">
                  Un email a été envoyé à <strong className="text-[#005596]">{email}</strong>.
                </p>
                <p className="text-sm text-slate-500">
                  Cliquez sur le lien dans l&apos;email pour réinitialiser votre mot de passe.
                  Vérifiez aussi votre dossier spam.
                </p>
              </div>
              <button
                onClick={() => { setIsSent(false); setEmail(""); }}
                className="text-sm text-[#005596] font-medium hover:underline transition-colors"
              >
                Renvoyer l&apos;email à une autre adresse
              </button>
            </motion.div>
          ) : (
            /* FORM */
            <form onSubmit={handleSubmit} noValidate className="w-full space-y-4 text-left">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.5 }}
              >
                <label className="text-xs font-bold text-slate-500 mb-1.5 block">Adresse Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); setError(""); }}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:outline-none focus:border-[#005596] focus:ring-1 focus:ring-[#005596] transition-all placeholder:text-slate-400"
                    placeholder="nom@exemple.com"
                    required
                  />
                </div>
              </motion.div>

              {/* SUBMIT BUTTON */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.6 }}
                className="pt-2"
              >
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-[#005596] hover:bg-[#00447a] text-white py-3 rounded-xl font-medium text-sm transition-all shadow-md shadow-[#005596]/20 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <span className="flex items-center gap-2">
                      <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                      Envoi en cours...
                    </span>
                  ) : (
                    <>
                      Envoyer le lien <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </motion.div>
            </form>
          )}

          {/* BACK TO LOGIN */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 1 }}
            className="text-xs text-center text-slate-500 mt-6"
          >
            <Link href="/login" className="text-[#005596] font-semibold hover:underline inline-flex items-center gap-1">
              <ArrowLeft className="w-3 h-3" /> Retour à la connexion
            </Link>
          </motion.p>
        </div>
      </motion.div>

      {/* RIGHT SIDE: Blue Panel */}
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="hidden lg:flex w-7/12 h-full bg-[#005596] flex-col justify-center overflow-hidden relative"
      >
        <img
          src="/logo-watermark-transparent.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute right-10 top-1/2 w-[520px] max-w-[54vw] -translate-y-1/2 select-none object-contain opacity-[0.13] brightness-0 invert"
        />
        {/* Decorative shapes */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-white/5 rounded-full blur-3xl" />
        <div className="absolute top-[10%] left-[10%] w-64 h-64 bg-white/10 rounded-full animate-pulse" />
        <div className="absolute bottom-[20%] right-[10%] w-48 h-48 bg-blue-400/20 rounded-full blur-2xl" />

        <div className="relative z-10 text-white max-w-md mx-auto text-center space-y-8 px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="w-24 h-24 bg-white/10 rounded-3xl flex items-center justify-center mx-auto backdrop-blur-sm border border-white/20 shadow-xl"
          >
            <ShieldCheck className="w-12 h-12 text-white" />
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.6 }}
            className="text-3xl font-bold leading-tight"
          >
            Sécurisez votre compte
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.8 }}
            className="text-blue-100 text-base leading-relaxed opacity-90"
          >
            Réinitialisez votre mot de passe en toute sécurité pour continuer à analyser l&apos;engagement ODD de votre municipalité.
          </motion.p>

          {/* Carousel Dots */}
          <div className="flex justify-center gap-2 mt-4">
            <div className="w-2 h-2 rounded-full bg-white/30"></div>
            <div className="w-2 h-2 rounded-full bg-white/80"></div>
            <div className="w-2 h-2 rounded-full bg-white/30"></div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
