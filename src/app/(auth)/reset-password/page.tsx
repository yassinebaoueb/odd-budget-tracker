"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Eye, EyeOff, Lock, ArrowRight, CheckCircle, KeyRound } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!password.trim()) {
      toast.error("Le mot de passe est requis.");
      return;
    }

    if (password.length < 8) {
      toast.error("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Les mots de passe ne correspondent pas.");
      return;
    }

    setIsLoading(true);

    try {
      const supabase = createClient();
      const { error: updateError } = await supabase.auth.updateUser({
        password,
      });

      if (updateError) {
        toast.error(updateError.message);
        setIsLoading(false);
        return;
      }

      toast.success("Mot de passe mis à jour !");
      setIsSuccess(true);
    } catch {
      toast.error("Une erreur inattendue s'est produite. Veuillez réessayer.");
    } finally {
      setIsLoading(false);
    }
  };

  // --- Password strength indicator ---
  const getPasswordStrength = (pw: string) => {
    if (!pw) return { level: 0, label: "", color: "" };
    let score = 0;
    if (pw.length >= 8) score++;
    if (/[A-Z]/.test(pw)) score++;
    if (/[0-9]/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;

    if (score <= 1) return { level: 1, label: "Faible", color: "bg-red-400" };
    if (score === 2) return { level: 2, label: "Moyen", color: "bg-amber-400" };
    if (score === 3) return { level: 3, label: "Bon", color: "bg-blue-400" };
    return { level: 4, label: "Excellent", color: "bg-green-500" };
  };

  const strength = getPasswordStrength(password);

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
            <h1 className="text-3xl font-bold text-slate-900">
              {isSuccess ? "Mot de passe mis à jour !" : "Nouveau mot de passe"}
            </h1>
            <p className="text-slate-500 mt-2">
              {isSuccess
                ? "Votre mot de passe a été réinitialisé avec succès."
                : "Choisissez un nouveau mot de passe sécurisé pour votre compte."}
            </p>
          </motion.div>

          {/* SUCCESS STATE */}
          {isSuccess ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              className="w-full text-center space-y-6"
            >
              <div className="w-16 h-16 rounded-full bg-green-50 border border-green-200 flex items-center justify-center mx-auto">
                <CheckCircle className="w-8 h-8 text-green-500" />
              </div>
              <p className="text-sm text-slate-600">
                Vous pouvez maintenant vous connecter avec votre nouveau mot de passe.
              </p>
              <Link
                href="/login"
                className="inline-block w-full py-3 bg-[#005596] text-white text-sm font-medium rounded-xl hover:bg-[#00447a] transition-colors shadow-md shadow-[#005596]/20"
              >
                Se connecter
              </Link>
            </motion.div>
          ) : (
            /* FORM */
            <form onSubmit={handleSubmit} noValidate className="w-full space-y-4 text-left">

              {/* New Password */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.5 }}
              >
                <label className="text-xs font-bold text-slate-500 mb-1.5 block">Nouveau mot de passe</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => { setPassword(e.target.value); setError(""); }}
                    className="w-full pl-10 pr-10 py-3 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:outline-none focus:border-[#005596] focus:ring-1 focus:ring-[#005596] transition-all placeholder:text-slate-400"
                    placeholder="••••••••"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {/* Password Strength Indicator */}
                {password && (
                  <div className="mt-2 space-y-1.5">
                    <div className="flex gap-1">
                      {[1, 2, 3, 4].map((i) => (
                        <div
                          key={i}
                          className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
                            i <= strength.level ? strength.color : "bg-slate-200"
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-[10px] text-slate-400">
                      Force : <span className="font-semibold text-slate-600">{strength.label}</span>
                    </p>
                  </div>
                )}
              </motion.div>

              {/* Confirm Password */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.6 }}
              >
                <label className="text-xs font-bold text-slate-500 mb-1.5 block">Confirmer le mot de passe</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => { setConfirmPassword(e.target.value); setError(""); }}
                    className="w-full pl-10 pr-10 py-3 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:outline-none focus:border-[#005596] focus:ring-1 focus:ring-[#005596] transition-all placeholder:text-slate-400"
                    placeholder="••••••••"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {/* Match indicator */}
                {confirmPassword && (
                  <p className={`mt-1.5 text-xs ${password === confirmPassword ? "text-green-500" : "text-red-500"}`}>
                    {password === confirmPassword ? "✓ Les mots de passe correspondent" : "✗ Les mots de passe ne correspondent pas"}
                  </p>
                )}
              </motion.div>

              {/* SUBMIT BUTTON */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.7 }}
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
                      Mise à jour...
                    </span>
                  ) : (
                    <>
                      Réinitialiser le mot de passe <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </motion.div>
            </form>
          )}

          {/* FOOTER */}
          {!isSuccess && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 1 }}
              className="text-xs text-center text-slate-500 mt-6"
            >
              Vous vous souvenez de votre mot de passe ?{" "}
              <Link href="/login" className="text-[#005596] font-semibold hover:underline">
                Se connecter
              </Link>
            </motion.p>
          )}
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
            <KeyRound className="w-12 h-12 text-white" />
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.6 }}
            className="text-3xl font-bold leading-tight"
          >
            Nouveau départ
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.8 }}
            className="text-blue-100 text-base leading-relaxed opacity-90"
          >
            Créez un mot de passe sécurisé pour protéger vos données d&apos;analyse ODD et budgétaires.
          </motion.p>

          {/* Carousel Dots */}
          <div className="flex justify-center gap-2 mt-4">
            <div className="w-2 h-2 rounded-full bg-white/30"></div>
            <div className="w-2 h-2 rounded-full bg-white/30"></div>
            <div className="w-2 h-2 rounded-full bg-white/80"></div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
