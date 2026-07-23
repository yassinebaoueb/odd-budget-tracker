"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Eye, EyeOff, Mail, Lock, ArrowRight, CheckCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { useEffect } from "react";
import { getRoleHomePath } from "@/lib/roles";
import { useI18n } from "@/lib/i18n";

export default function LoginPage() {
  const { t, dir } = useI18n();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Check if user was just redirected here after logging out or due to an error
    const searchParams = new URLSearchParams(window.location.search);
    
    if (searchParams.get("toast") === "logout") {
      toast.success("Déconnexion réussie");
      const newUrl = window.location.pathname;
      window.history.replaceState({}, document.title, newUrl);
    }
    
    if (searchParams.get("error")) {
      toast.error("L'authentification a échoué ou le lien a expiré.");
      const newUrl = window.location.pathname;
      window.history.replaceState({}, document.title, newUrl);
    }
  }, []);

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    try {
      const searchParams = new URLSearchParams(window.location.search);
      const nextUrl = searchParams.get('next');
      
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback${nextUrl ? `?next=${nextUrl}` : ""}`,
          queryParams: {
            prompt: 'select_account',
          },
        },
      });
      if (error) throw error;
    } catch (err) {
      console.error("Google login error:", err);
      toast.error("Échec de la connexion avec Google.");
      setIsLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        toast.error("Email ou mot de passe incorrect.");
        setIsLoading(false);
        return;
      }

      toast.success("Connexion réussie !");
      const searchParams = new URLSearchParams(window.location.search);
      const nextUrl = searchParams.get('next');
      const { data: profile } = await (supabase as any)
        .from("user_profiles")
        .select("role")
        .eq("user_id", data.user.id)
        .single();

      window.location.href = nextUrl || getRoleHomePath(profile?.role);
    } catch {
      toast.error("Une erreur inattendue s'est produite.");
      setIsLoading(false);
    }
  };

  return (
    <div className="h-screen w-full bg-[#ecf4ff] text-slate-900 overflow-hidden flex flex-col lg:flex-row">

      {/* LEFT SIDE: Login Form */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full lg:w-5/12 bg-[#ecf4ff] flex flex-col justify-center px-8 py-12 lg:px-20 xl:px-24 relative z-10 h-full"
      >
        <div className="flex flex-col items-center justify-center text-center w-full max-w-md mx-auto">

          {/* LOGO - Exactly like Register Page */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            whileHover={{ scale: 1.03 }}
            className="relative inline-block mb-6"
          >
            <div className="absolute -inset-10 bg-blue-500/15 blur-3xl rounded-full pointer-events-none" />
            <img src="/logo.png" alt="BUDGET" className="relative z-10 w-40 lg:w-52 h-auto object-contain drop-shadow-sm" />
          </motion.div>

          {/* TEXT */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mb-8"
          >
            <h1 className="text-3xl font-bold text-slate-900">{t("auth.login.title")}</h1>
            <p className="text-slate-500 mt-2">{t("auth.login.subtitle")}</p>
          </motion.div>

          {/* SOCIAL LOGIN BUTTON */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="mb-6 w-full"
          >
            <button 
              onClick={handleGoogleLogin}
              type="button"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-3 bg-white border border-slate-200 text-slate-900 py-3 rounded-xl font-medium hover:bg-slate-50 hover:border-slate-300 transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>
              {t("auth.login.google")}
            </button>
          </motion.div>

          {/* DIVIDER */}
          <div className="relative flex items-center w-full mb-6">
            <div className="flex-grow border-t border-slate-200"></div>
            <span className="flex-shrink-0 mx-4 text-xs text-slate-400 font-medium">{t("auth.login.or")}</span>
            <div className="flex-grow border-t border-slate-200"></div>
          </div>

          {/* FORM - Standard Labels, Exact Match */}
          <form onSubmit={handleLogin} noValidate className="w-full space-y-4 text-left" dir={dir}>

            {/* Email Field */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
            >
              <label className="text-xs font-bold text-slate-500 mb-1.5 block">{t("auth.email")}</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:outline-none focus:border-[#005596] focus:ring-1 focus:ring-[#005596] transition-all placeholder:text-slate-400"
                  placeholder="vous@exemple.com"
                  required
                />
              </div>
            </motion.div>

            {/* Password Field */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.6 }}
            >
              <label className="text-xs font-bold text-slate-500 mb-1.5 block">{t("auth.password")}</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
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
            </motion.div>

            {/* Forgot Password Link only */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.7 }}
              className="flex items-center justify-end pt-1"
            >
              <Link href="/forgot-password" className="text-xs font-medium text-[#005596] hover:underline">
                {t("auth.forgotPassword")}
              </Link>
            </motion.div>

            {/* Login Button - Matches Register's "Continuer" Button */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.8 }}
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
                    {t("auth.login.loading")}
                  </span>
                ) : (
                  <>
                    {t("auth.login.submit")} <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </motion.div>
          </form>

          {/* Footer Sign Up Link */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 1 }}
            className="text-xs text-center text-slate-500 mt-6"
          >
            {t("auth.login.noAccount")} <Link href="/register" className="text-[#005596] font-semibold hover:underline">{t("auth.login.createAccount")}</Link>
          </motion.p>
        </div>
      </motion.div>

      {/* RIGHT SIDE: Pure Solid Blue Block - EXACT MATCH TO REGISTER */}
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="hidden lg:flex w-7/12 h-full bg-[#005596] flex-col justify-center overflow-hidden relative"
      >
        {/* Decorative Floating Abstract Shapes */}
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
            <CheckCircle className="w-12 h-12 text-white" />
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.6 }}
            className="text-3xl font-bold leading-tight"
          >
            {t("auth.login.panelTitle")}
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.8 }}
            className="text-blue-100 text-base leading-relaxed opacity-90"
          >
            {t("auth.login.panelText")}
          </motion.p>

          {/* Carousel Dots - Exact Match */}
          <div className="flex justify-center gap-2 mt-4">
            <div className="w-2 h-2 rounded-full bg-white/80"></div>
            <div className="w-2 h-2 rounded-full bg-white/30"></div>
            <div className="w-2 h-2 rounded-full bg-white/30"></div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
