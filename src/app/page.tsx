"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Database,
  Landmark
} from "lucide-react";
import { useRouter } from "next/navigation";

export default function WelcomePage() {
  const [email, setEmail] = useState("");
  const router = useRouter();

  const handleMockLogin = (e: React.FormEvent) => {
    e.preventDefault();
    router.push('/overview');
  };

  // Animation Variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { type: "spring", stiffness: 100, damping: 15 }
    },
  };

  const cardVariants = {
    hidden: { scale: 0.95, opacity: 0, y: 30 },
    visible: {
      scale: 1,
      opacity: 1,
      y: 0,
      transition: { type: "spring", stiffness: 50, damping: 15 }
    },
  };

  return (
    // Fixed: Parent takes full viewport height, no overflow on the whole page
    <div className="h-screen w-full bg-white text-slate-900 overflow-hidden relative flex flex-col lg:flex-row">

      {/* LEFT SIDE: Self-Contained Scroll */}
      <div className="relative z-10 w-full lg:w-5/12 h-full overflow-y-auto overflow-x-hidden flex flex-col px-8 lg:px-16 xl:px-24 py-12 lg:py-20 custom-scrollbar">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="flex flex-col w-full max-w-lg mx-auto lg:mx-0"
        >

          {/* 1. THE BIG HERO LOGO */}
          <motion.div
            variants={{
              hidden: { x: -50, opacity: 0 },
              visible: { x: 0, opacity: 1, transition: { type: "spring", stiffness: 100, damping: 15 } }
            }}
            whileHover={{ scale: 1.03, x: 5 }}
            className="relative flex justify-center w-full -mt-4 lg:-mt-8 mb-2 lg:mb-4"
          >
            {/* Soft Glow behind the Logo */}
            <div className="absolute -inset-10 bg-blue-500/10 blur-3xl rounded-full" />

            <img
              src="/logo.png"
              alt="BUDGET"
              className="relative z-10 w-48 md:w-56 lg:w-64 h-auto object-contain drop-shadow-sm mix-blend-multiply mx-auto"
            />
          </motion.div>

          {/* 2. HERO TEXT */}
          <motion.div variants={itemVariants} className="space-y-4 mb-8">
            <h2 className="text-4xl lg:text-5xl font-extrabold leading-tight text-slate-900">
              Visualisez l&apos;impact <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#005596] to-blue-500">
                budgétaire des ODD
              </span>
            </h2>
            <p className="text-slate-600 text-base lg:text-lg leading-relaxed">
              Analysez les budgets municipaux tunisiens pour mesurer l&apos;engagement envers les 17 Objectifs de Développement Durable.
            </p>
          </motion.div>

          {/* 3. FLOATING LOGIN CARD */}
          <motion.div
            variants={cardVariants}
            // Continuous floating animation
            animate={{
              y: [0, -6, 0],
              boxShadow: ["0 8px 30px rgb(0,0,0,0.04)", "0 20px 40px rgba(0,85,150,0.08)", "0 8px 30px rgb(0,0,0,0.04)"]
            }}
            transition={{
              duration: 6,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            whileHover={{ y: -8, boxShadow: "0 25px 50px rgba(0,0,0,0.1)", transition: { duration: 0.3 } }}
            className="w-full bg-white/80 backdrop-blur-sm border border-slate-200 p-6 rounded-2xl shadow-lg"
          >
            <h3 className="text-lg font-semibold mb-2 text-slate-900">Connexion</h3>
            <p className="text-sm text-slate-500 mb-6">Accédez à votre tableau de bord municipal</p>

            <div className="space-y-4">
              <form onSubmit={handleMockLogin}>
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  className="w-full flex items-center justify-center gap-3 bg-white border border-slate-200 text-slate-900 py-3 rounded-xl font-medium hover:bg-slate-50 transition-colors shadow-sm"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" /><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" /><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" /><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" /></svg>
                  Continuer avec Google
                </motion.button>
              </form>

              <div className="relative flex items-center">
                <div className="flex-grow border-t border-slate-200"></div>
                <span className="flex-shrink-0 mx-4 text-xs text-slate-400">ou</span>
                <div className="flex-grow border-t border-slate-200"></div>
              </div>

              <form onSubmit={handleMockLogin} className="relative space-y-4">
                <input
                  type="email"
                  name="email"
                  placeholder="ex: analyste@municipalite.tn"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#005596] focus:ring-1 focus:ring-[#005596] transition-all"
                  required
                />

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  className="w-full bg-[#005596] hover:bg-[#00447a] text-white py-3 rounded-xl font-medium flex items-center justify-center gap-2 transition-all shadow-md shadow-[#005596]/20"
                >
                  Continuer avec l&apos;email
                  <ArrowRight className="w-4 h-4" />
                </motion.button>
              </form>

              <p className="text-[10px] text-slate-500 text-center mt-4 leading-relaxed">
                En vous connectant, vous acceptez les <span className="text-[#005596] font-medium underline cursor-pointer">Conditions d&apos;utilisation</span> et la <span className="text-[#005596] font-medium underline cursor-pointer">Politique de confidentialité</span>.
              </p>
            </div>
          </motion.div>

          {/* FOOTER */}
          <motion.div variants={itemVariants} className="text-xs text-slate-400 flex gap-6 mt-12 mb-8">
            <span>© 2026 BUDGET</span>
            <span className="cursor-pointer hover:text-slate-900 transition-colors">Politique</span>
            <span className="cursor-pointer hover:text-slate-900 transition-colors">Contact</span>
          </motion.div>
        </motion.div>
      </div>

      {/* RIGHT SIDE: Full Screen Video (Strictly Locked) */}
      <div className="hidden lg:block relative w-7/12 h-full bg-white overflow-hidden">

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
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          <source src="/videos/desk-work-loop.mp4" type="video/mp4" />
          Your browser does not support the video tag.
        </motion.video>

        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 1.5, duration: 0.8, type: "spring", stiffness: 50 }}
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
      </div>
    </div>
  );
}