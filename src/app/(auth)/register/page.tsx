"use client";

import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import {
  Eye, EyeOff, Mail, Lock, User, MapPin,
  Globe, Landmark, ShieldCheck, CheckCircle, KeyRound
} from "lucide-react";
import TermsModal from "@/components/TermsModal";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { getRoleHomePath } from "@/lib/roles";
import { useI18n } from "@/lib/i18n";

export default function RegisterPage() {
  const { t, dir } = useI18n();
  // --- STEP STATE ---
  const [currentStep, setCurrentStep] = useState(1);
  const [isTermsModalOpen, setIsTermsModalOpen] = useState(false);

  // --- VERIFICATION STATE ---
  const [verificationCode, setVerificationCode] = useState(["", "", "", "", "", ""]);
  const [, setIsCodeSent] = useState(false);
  const [isCheckingEmail, setIsCheckingEmail] = useState(false);
  const [isSendingCode, setIsSendingCode] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // --- FORM VISIBILITY ---
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // --- FORM DATA ---
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    governorate: "",
    municipality: "",
    password: "",
    confirmPassword: "",
    accountType: "reader",
    terms: false,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // --- PASSWORD STRENGTH ---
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

  const strength = getPasswordStrength(formData.password);

  // --- TUNISIAN DATA ---
  const tunisianGovernorates = [
    "Tunis", "Ariana", "Ben Arous", "Manouba", "Nabeul", "Zaghouan", "Bizerte",
    "Beja", "Jendouba", "Kef", "Siliana", "Sousse", "Monastir", "Mahdia",
    "Sfax", "Kairouan", "Kasserine", "Sidi Bouzid", "Gabès", "Medenine",
    "Tataouine", "Gafsa", "Tozeur", "Kebili"
  ];

  const tunisianMunicipalities: Record<string, string[]> = {
    "Tunis": ["Municipalité de Tunis", "La Marsa", "El Menzah", "Carthage", "Sidi Bou Said"],
    "Ariana": ["Municipalité de l'Ariana", "Ettadhamen", "Mornag", "Raoued"],
    "Ben Arous": ["Municipalité de Ben Arous", "Fouchana", "Mornag", "Hammam Lif", "Ezzahra"],
    "Manouba": ["Municipalité de La Manouba", "Douar Hicher", "Oued Ellil", "Tebourba"],
    "Nabeul": ["Municipalité de Nabeul", "Hammamet", "Kelibia", "Dar Chaabane", "Korba", "Menzel Temime"],
    "Zaghouan": ["Municipalité de Zaghouan", "Bir Mcherga", "Ennadhour"],
    "Bizerte": ["Municipalité de Bizerte", "Menzel Bourguiba", "Ras Jebel", "Zarzouna", "Sejnane"],
    "Beja": ["Municipalité de Béja", "Mateur", "Testour", "Nefza", "Goubellat"],
    "Jendouba": ["Municipalité de Jendouba", "Bousalem", "Tabarka", "Fernana", "Ain Draham"],
    "Kef": ["Municipalité du Kef", "Tajerouine", "Nebeur", "Sakiet Sidi Youssef"],
    "Siliana": ["Municipalité de Siliana", "Bou Arada", "Maktar", "Rouhia"],
    "Sousse": ["Municipalité de Sousse", "Hammam Sousse", "M'saken", "Kalaa Kebira", "Akouda"],
    "Monastir": ["Municipalité de Monastir", "Skanes", "Jemmal", "Khniss", "Bekalta"],
    "Mahdia": ["Municipalité de Mahdia", "Ksour Essef", "Chebba", "Rejiche"],
    "Sfax": ["Municipalité de Sfax", "Sakiet Ezzit", "Jebeniana", "Kerkennah", "Gargour"],
    "Kairouan": ["Municipalité de Kairouan", "Sbikha", "Oueslatia", "El Alem"],
    "Kasserine": ["Municipalité de Kasserine", "Sbeitla", "Thala", "Foussana"],
    "Sidi Bouzid": ["Municipalité de Sidi Bouzid", "Menzel Bouzaiane", "Mezzouna", "Regueb"],
    "Gabès": ["Municipalité de Gabès", "Mareth", "Métouia", "Oudhref", "El Hamma"],
    "Medenine": ["Municipalité de Medenine", "Zarzis", "Djerba (Houmt Souk)", "Ben Gardane"],
    "Tataouine": ["Municipalité de Tataouine", "Ghomrassen", "Smâr", "Bir Lahmar"],
    "Gafsa": ["Municipalité de Gafsa", "Moulares", "Redeyef", "Métlaoui", "El Guettar"],
    "Tozeur": ["Municipalité de Tozeur", "Nefta", "Degache", "Tamerza"],
    "Kebili": ["Municipalité de Kébili", "Douz", "Souk Lahad", "El Faouar"]
  };

  // --- HANDLERS ---
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const val = type === "checkbox" ? (e.target as HTMLInputElement).checked : value;

    if (name === "governorate") {
      setFormData({ ...formData, governorate: value, municipality: "" });
    } else {
      setFormData({ ...formData, [name]: val });
    }

    if (errors[name]) setErrors((prev) => { const newErrors = { ...prev }; delete newErrors[name]; return newErrors; });
  };

  // Auto-focus OTP inputs
  const handleOtpChange = (index: number, value: string) => {
    if (isNaN(Number(value))) return;
    const newOtp = [...verificationCode];
    newOtp[index] = value.substring(value.length - 1);
    setVerificationCode(newOtp);

    // Move to next input if value is entered
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !verificationCode[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  // --- VALIDATION LOGIC ---
  const validateStep = (step: number) => {
    const newErrors: Record<string, string> = {};
    if (step === 1) {
      if (!formData.firstName.trim()) newErrors.firstName = "Le prénom est requis";
      if (!formData.lastName.trim()) newErrors.lastName = "Le nom est requis";
      if (!formData.email.trim()) {
        newErrors.email = "L'email est requis";
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        newErrors.email = "Veuillez entrer un email valide";
      }
    }
    if (step === 2) {
      if (!formData.governorate) newErrors.governorate = "Sélectionnez un gouvernorat";
      if (!formData.municipality) newErrors.municipality = "Sélectionnez une municipalité";
      if (!formData.password) newErrors.password = "Le mot de passe est requis";
      else if (formData.password.length < 8) newErrors.password = "8 caractères minimum";
      if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = "Les mots de passe ne correspondent pas";
    }
    if (step === 3) {
      if (!formData.terms) newErrors.terms = "Vous devez accepter les conditions";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const checkEmailAvailability = async () => {
    const email = formData.email.trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return true;

    setIsCheckingEmail(true);
    try {
      const response = await fetch("/api/auth/check-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (!response.ok) {
        toast.error("Verification email indisponible. Reessayez dans quelques instants.");
        return false;
      }

      const result = (await response.json()) as { exists?: boolean };
      if (result.exists) {
        showExistingEmailError();
        return false;
      }

      return true;
    } catch {
      toast.error("Verification email indisponible. Reessayez dans quelques instants.");
      return false;
    } finally {
      setIsCheckingEmail(false);
    }
  };

  const nextStep = async () => {
    if (validateStep(currentStep)) {
      if (currentStep === 1) {
        const emailAvailable = await checkEmailAvailability();
        if (!emailAvailable) return;
      }

      // If moving from Step 3 to Step 4 (Verification), trigger the email send
      if (currentStep === 3) {
        const sent = await sendVerificationCode();
        if (!sent) return;
      }
      setCurrentStep((prev) => prev + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep((prev) => prev - 1);
  };

  // --- SUPABASE AUTH LOGIC ---

  const getAuthErrorMessage = (error: unknown) => {
    if (!error) {
      return "Erreur d'inscription.";
    }

    if (typeof error === "object") {
      const authError = error as {
        message?: string;
        msg?: string;
        status?: number;
        code?: number | string;
        error_code?: string;
      };

      const message = authError.message || authError.msg;
      if (message && message !== "{}") {
        return message;
      }

      if (authError.status === 500 || authError.code === 500) {
        return "Supabase n'arrive pas a envoyer l'email de confirmation. Verifiez SMTP/Mailtrap dans Supabase.";
      }
    }

    return "Supabase n'arrive pas a envoyer l'email de confirmation. Verifiez SMTP/Mailtrap dans Supabase.";
  };

  const isExistingEmailError = (error: unknown) => {
    if (!error || typeof error !== "object") return false;
    const authError = error as { message?: string; msg?: string; error_code?: string };
    const message = `${authError.message ?? ""} ${authError.msg ?? ""} ${authError.error_code ?? ""}`.toLowerCase();
    return (
      message.includes("already registered") ||
      message.includes("already exists") ||
      message.includes("user already") ||
      message.includes("email address")
    );
  };

  const showExistingEmailError = () => {
    const message = "Un compte existe deja avec cette adresse email. Veuillez vous connecter.";
    setErrors((prev) => ({ ...prev, email: message }));
    toast.error(message);
    setCurrentStep(1);
  };

  // 1. LOGIC: Register the user with Supabase (sends OTP email automatically)
  const sendVerificationCode = async () => {
    if (isSendingCode) return false;
    setIsSendingCode(true);
    setIsCodeSent(false);

    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            first_name: formData.firstName,
            last_name: formData.lastName,
            phone: formData.phone,
            governorate: formData.governorate,
            municipality: formData.municipality,
            account_type: "reader",
          },
        },
      });

      if (error) {
        if (isExistingEmailError(error)) {
          showExistingEmailError();
          return false;
        }

        toast.error(getAuthErrorMessage(error));
        // Go back to step 3 so user can see the error
        setCurrentStep(3);
        return false;
      }

      // Supabase security feature: if user exists, it returns a fake user with empty identities
      if (data?.user?.identities?.length === 0) {
        showExistingEmailError();
        return false;
      }

      toast.success("Code de vérification envoyé à votre email !");
      setIsCodeSent(true);
      return true;
    } catch (err) {
      toast.error(getAuthErrorMessage(err));
      setCurrentStep(3);
      return false;
    } finally {
      setIsSendingCode(false);
    }
  };

  const resendVerificationCode = async () => {
    if (isSendingCode) return;
    setIsSendingCode(true);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: formData.email,
      });

      if (error) {
        toast.error(getAuthErrorMessage(error));
        return;
      }

      toast.success("Un nouveau code a ete envoye a votre email !");
    } catch (err) {
      toast.error(getAuthErrorMessage(err));
    } finally {
      setIsSendingCode(false);
    }
  };

  // 2. LOGIC: Verify the OTP code the user received by email
  const handleVerifyCode = async () => {
    const codeString = verificationCode.join('');
    if (codeString.length < 6) {
      toast.error("Veuillez entrer le code complet à 6 chiffres");
      return;
    }

    setIsVerifying(true);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.verifyOtp({
        email: formData.email,
        token: codeString,
        type: 'email',
      });

      setIsVerifying(false);

      if (error) {
        toast.error("Code incorrect ou expiré. Veuillez réessayer.");
        return;
      }

      toast.success("Vérification réussie !");
      // Success! User is now verified and logged in
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        await (supabase as any)
          .from("user_profiles")
          .update({
            full_name: `${formData.firstName} ${formData.lastName}`.trim(),
            role: "reader",
          })
          .eq("user_id", user.id);
      }

      setCurrentStep(5);
    } catch {
      setIsVerifying(false);
      toast.error("Une erreur s'est produite. Veuillez réessayer.");
    }
  };


  // --- RIGHT SIDE DYNAMIC CONTENT ---
  const rightSideContent = {
    1: { icon: <User className="w-12 h-12 text-white" />, title: "Identifiez-vous", description: "Commencez par créer votre profil personnel." },
    2: { icon: <Landmark className="w-12 h-12 text-white" />, title: "Votre Municipalité", description: "Connectez votre compte à votre gouvernorat et municipalité." },
    3: { icon: <ShieldCheck className="w-12 h-12 text-white" />, title: "Accès & Sécurité", description: "Votre compte commence en lecteur public. Les rôles élevés sont attribués par un administrateur." },
    4: { icon: <KeyRound className="w-12 h-12 text-white" />, title: "Vérification", description: `Un code à 6 chiffres a été envoyé à ${formData.email || 'votre email'}.` },
    5: { icon: <CheckCircle className="w-12 h-12 text-white" />, title: "Analysez l'impact budgétaire des ODD", description: "Connectez votre municipalité à la plateforme." }
  };

  return (
    <div className="h-screen w-full bg-[#ecf4ff] text-slate-900 overflow-hidden flex flex-col lg:flex-row">
      {/* LEFT SIDE */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full lg:w-5/12 bg-[#ecf4ff] flex flex-col px-8 py-12 lg:px-20 xl:px-24 relative z-10 h-full overflow-y-auto"
      >
        <div className="flex flex-col items-center justify-center text-center w-full max-w-md mx-auto my-auto">

          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2 }} whileHover={{ scale: 1.03 }} className="relative inline-block mb-6">
            <div className="absolute -inset-10 bg-blue-500/15 blur-3xl rounded-full pointer-events-none" />
            <img src="/logo.png" alt="BUDGET" className="relative z-10 w-40 lg:w-52 h-auto object-contain drop-shadow-sm" />
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3 }} className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900">{t("auth.register.title")}</h1>
            <p className="text-slate-500 mt-2">{t("auth.register.subtitle")}</p>
          </motion.div>

          {/* STEPS (4 steps now) */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.4 }} className="flex justify-between items-center w-full mb-10 relative">
            <div className="absolute top-[18px] left-[16%] right-[50%] h-0.5 bg-slate-200" />
            <div className="absolute top-[18px] left-[16%] right-[50%] h-0.5 bg-[#005596]" style={{ width: currentStep >= 2 ? '34%' : '0%' }} />
            <div className="absolute top-[18px] left-[50%] right-[16%] h-0.5 bg-slate-200" />
            <div className="absolute top-[18px] left-[50%] right-[16%] h-0.5 bg-[#005596]" style={{ width: currentStep >= 3 ? '34%' : '0%' }} />

            {[
              t("auth.register.step.personal"),
              t("auth.register.step.municipality"),
              t("auth.register.step.preferences"),
              t("auth.register.step.verification"),
            ].map((title, index) => {
              const stepNum = index + 1;
              const isActive = stepNum === currentStep;
              const isCompleted = stepNum < currentStep;
              return (
                <div key={index} className="flex flex-col items-center w-1/4 relative z-10">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-base transition-all duration-300 ${isCompleted || isActive ? 'bg-[#005596] text-white border-[#005596] shadow-md' : 'bg-white text-slate-400 border border-slate-300 shadow-sm'}`}>
                    {isCompleted ? <CheckCircle className="w-5 h-5" /> : stepNum}
                  </div>
                  <span className={`mt-3 text-[9px] font-bold uppercase tracking-wider text-center transition-colors ${isCompleted || isActive ? 'text-[#005596]' : 'text-slate-400'}`}>{title}</span>
                </div>
              );
            })}
          </motion.div>

          {/* MULTI-STEP FORM */}
          <form onSubmit={(e) => e.preventDefault()} className="w-full space-y-4 text-left" dir={dir}>
            <AnimatePresence mode="wait">
              {/* STEP 1 */}
              {currentStep === 1 && (
                <motion.div key="step1" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={{ duration: 0.3 }} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-slate-500 mb-1.5 block">{t("auth.firstName")}</label>
                      <div className="relative"><User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" /><input type="text" name="firstName" value={formData.firstName} onChange={handleChange} className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:outline-none focus:border-[#005596] transition-all placeholder:text-slate-400" placeholder="John" /></div>
                      {errors.firstName && <p className="mt-1 text-xs text-red-500">{errors.firstName}</p>}
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-500 mb-1.5 block">{t("auth.lastName")}</label>
                      <div className="relative"><User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" /><input type="text" name="lastName" value={formData.lastName} onChange={handleChange} className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:outline-none focus:border-[#005596] transition-all placeholder:text-slate-400" placeholder="Doe" /></div>
                      {errors.lastName && <p className="mt-1 text-xs text-red-500">{errors.lastName}</p>}
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 mb-1.5 block">{t("auth.email")}</label>
                    <div className="relative"><Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" /><input type="email" name="email" value={formData.email} onChange={handleChange} onBlur={checkEmailAvailability} className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:outline-none focus:border-[#005596] transition-all placeholder:text-slate-400" placeholder="vous@exemple.com" /></div>
                    {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email}</p>}
                    {isCheckingEmail && <p className="mt-1 text-xs text-slate-400">Verification de l'email...</p>}
                  </div>
                </motion.div>
              )}

              {/* STEP 2 */}
              {currentStep === 2 && (
                <motion.div key="step2" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={{ duration: 0.3 }} className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-slate-500 mb-1.5 block">{t("auth.governorate")}</label>
                    <div className="relative"><Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" /><select name="governorate" value={formData.governorate} onChange={handleChange} className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:outline-none focus:border-[#005596] transition-all cursor-pointer appearance-none"><option value="">Sélectionnez un gouvernorat</option>{tunisianGovernorates.map(g => <option key={g} value={g}>{g}</option>)}</select></div>
                    {errors.governorate && <p className="mt-1 text-xs text-red-500">{errors.governorate}</p>}
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 mb-1.5 block">{t("auth.municipality")}</label>
                    <div className="relative"><MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" /><select name="municipality" value={formData.municipality} onChange={handleChange} className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:outline-none focus:border-[#005596] transition-all cursor-pointer appearance-none"><option value="">{formData.governorate ? `Sélectionnez une municipalité dans ${formData.governorate}` : "Sélectionnez d'abord un gouvernorat"}</option>{formData.governorate && tunisianMunicipalities[formData.governorate]?.map(m => <option key={m} value={m}>{m}</option>)}</select></div>
                    {errors.municipality && <p className="mt-1 text-xs text-red-500">{errors.municipality}</p>}
                  </div>
                  <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                    <div>
                      <label className="text-xs font-bold text-slate-500 mb-1.5 block">{t("auth.password")}</label>
                      <div className="relative"><Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" /><input type={showPassword ? "text" : "password"} name="password" value={formData.password} onChange={handleChange} className="w-full pl-10 pr-10 py-3 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:outline-none focus:border-[#005596] transition-all" placeholder="••••••••" /><button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">{showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button></div>
                      {formData.password && (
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
                      {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password}</p>}
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-500 mb-1.5 block">{t("auth.confirmPassword")}</label>
                      <div className="relative"><Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" /><input type={showConfirmPassword ? "text" : "password"} name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} className="w-full pl-10 pr-10 py-3 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:outline-none focus:border-[#005596] transition-all" placeholder="••••••••" /><button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">{showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button></div>
                      {errors.confirmPassword && <p className="mt-1 text-xs text-red-500">{errors.confirmPassword}</p>}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* STEP 3 */}
              {currentStep === 3 && (
                <motion.div key="step3" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={{ duration: 0.3 }} className="space-y-4">
                  <div className="space-y-2">
                    <p className="text-sm font-bold text-slate-700">Type de compte</p>
                    <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
                      <p className="font-semibold text-slate-800 text-sm">Citoyen</p>
                      <p className="text-xs text-slate-600 mt-1">
                        Pour protéger la plateforme, les accès Analyste et Administrateur sont attribués après validation par un administrateur.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start pt-2 gap-3">
                    <input id="terms" name="terms" type="checkbox" checked={formData.terms} onChange={handleChange} className="w-4 h-4 mt-1 text-[#005596] bg-slate-100 border-slate-300 rounded focus:ring-[#005596]" />
                    <label htmlFor="terms" className="text-xs text-slate-600 leading-relaxed select-none">J'accepte les <button type="button" onClick={() => setIsTermsModalOpen(true)} className="text-[#005596] font-medium hover:underline cursor-pointer focus:outline-none">Conditions Générales</button>.</label>
                  </div>
                  {errors.terms && <p className="text-xs text-red-500 mt-1">{errors.terms}</p>}
                </motion.div>
              )}

              {/* STEP 4: VERIFICATION */}
              {currentStep === 4 && (
                <motion.div key="step4" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={{ duration: 0.3 }} className="space-y-6">
                  <div className="text-center space-y-2">
                    <p className="text-sm text-slate-600">Un code de vérification a été envoyé à :</p>
                    <p className="text-sm font-bold text-[#005596]">{formData.email}</p>
                    <p className="text-xs text-slate-400">Veuillez vérifier vos spams si vous ne le recevez pas.</p>
                  </div>

                  {/* 6-Digit Code Inputs */}
                  <div className="flex justify-center gap-2">
                    {verificationCode.map((digit, index) => (
                      <input
                        key={index}
                        ref={(el) => { inputRefs.current[index] = el; }}
                        type="text"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleOtpChange(index, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(index, e)}
                        className="w-10 h-12 text-center text-lg font-bold border border-slate-200 rounded-xl bg-white text-slate-900 focus:outline-none focus:border-[#005596] focus:ring-1 focus:ring-[#005596] transition-all"
                      />
                    ))}
                  </div>

                  {errors.otp && <p className="text-xs text-red-500 text-center">{errors.otp}</p>}

                  <div className="flex flex-col items-center mt-2">
                    <button
                      type="button"
                      onClick={handleVerifyCode}
                      disabled={isVerifying}
                      className="px-8 py-3 bg-[#005596] text-white text-sm font-medium rounded-xl hover:bg-[#00447a] transition-colors shadow-md shadow-[#005596]/20 disabled:opacity-70 mb-3"
                    >
                      {isVerifying ? "Vérification..." : "Vérifier le code"}
                    </button>
                    <button
                      type="button"
                      onClick={resendVerificationCode}
                      disabled={isSendingCode}
                      className="text-xs text-slate-500 hover:text-[#005596] hover:underline disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      Je n'ai pas reçu le code, le renvoyer
                    </button>
                  </div>
                </motion.div>
              )}

              {/* STEP 5: SUCCESS (Final State, The previous "Step 4") */}
              {currentStep === 5 && (
                <motion.div key="step5" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.4 }} className="text-center py-8">
                  <div className="w-16 h-16 rounded-full bg-green-50 border border-green-200 flex items-center justify-center mx-auto mb-4">
                    <CheckCircle className="w-8 h-8 text-green-500" />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900 mb-1">C'est fait !</h3>
                  <p className="text-slate-500 text-sm mb-6">Bienvenue sur BUDGET !</p>
                  <Link href={getRoleHomePath("reader")} className="inline-block w-full py-3 bg-[#005596] text-white text-sm font-medium rounded-xl hover:bg-[#00447a] transition-colors shadow-md shadow-[#005596]/20">
                    Accéder au Tableau de Bord
                  </Link>
                </motion.div>
              )}
            </AnimatePresence>

            {/* NAVIGATION BUTTONS (Hidden on Step 4 because it has its own Verify Button, Hidden on Step 5 Success) */}
            {currentStep < 4 && (
              <div className={`flex ${currentStep === 1 ? 'justify-end' : 'justify-between'} pt-4`}>
                {currentStep > 1 && (
                  <button type="button" onClick={prevStep} className="px-6 py-3 border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-50 transition-colors font-medium text-sm">
                    {t("auth.back")}
                  </button>
                )}
                <button type="button" onClick={nextStep} disabled={isSendingCode || isCheckingEmail} className="px-8 py-3 bg-[#005596] text-white text-sm font-medium rounded-xl hover:bg-[#00447a] transition-colors shadow-md shadow-[#005596]/20 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed min-w-[140px]">
                  {isCheckingEmail ? "Verification..." : currentStep === 3 ? t("auth.sendCode") : t("auth.continue")}
                </button>
              </div>
            )}
          </form>

          <p className="text-xs text-center text-slate-500 mt-6">
            {t("auth.register.hasAccount")} <Link href="/login" className="text-[#005596] font-semibold hover:underline">{t("auth.register.connect")}</Link>
          </p>
        </div>
      </motion.div>

      {/* RIGHT SIDE (Updated to handle Step 4 / Verification) */}
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="hidden lg:flex w-7/12 h-full flex-col justify-center overflow-hidden relative"
        style={{
          background:
            "radial-gradient(120% 55% at 78% -8%, rgba(43,127,212,0.5), transparent 55%), linear-gradient(180deg, #0d3a72 0%, #0b3062 12%, #082247 34%, #061834 62%, #04102a 100%)",
        }}
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-white/5 rounded-full blur-3xl" />
        <div className="absolute top-[10%] left-[10%] w-64 h-64 bg-cyan-400/15 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-[20%] right-[10%] w-48 h-48 bg-blue-400/20 rounded-full blur-2xl" />

        <div className="relative z-10 text-white max-w-md mx-auto text-center space-y-8 px-8">
          <AnimatePresence mode="wait">
            <motion.div key={currentStep} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.4 }} className="w-24 h-24 bg-white/10 rounded-3xl flex items-center justify-center mx-auto backdrop-blur-sm border border-white/20 shadow-xl">
              {rightSideContent[currentStep as keyof typeof rightSideContent]?.icon || <CheckCircle className="w-12 h-12 text-white" />}
            </motion.div>
          </AnimatePresence>
          <AnimatePresence mode="wait">
            <motion.h2 key={currentStep} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} transition={{ duration: 0.4, delay: 0.1 }} className="text-3xl font-bold leading-tight">
              {rightSideContent[currentStep as keyof typeof rightSideContent]?.title || "Terminé"}
            </motion.h2>
          </AnimatePresence>
          <AnimatePresence mode="wait">
            <motion.p key={currentStep} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.4, delay: 0.2 }} className="text-blue-100 text-base leading-relaxed opacity-90">
              {rightSideContent[currentStep as keyof typeof rightSideContent]?.description || ""}
            </motion.p>
          </AnimatePresence>
          <div className="flex justify-center gap-2 mt-4">
            {[1, 2, 3, 4].map((dot) => (
              <div key={dot} className={`w-2 h-2 rounded-full transition-colors duration-300 ${currentStep === dot ? 'bg-white/80' : 'bg-white/30'}`}></div>
            ))}
          </div>
        </div>
      </motion.div>

      <TermsModal isOpen={isTermsModalOpen} onClose={() => setIsTermsModalOpen(false)} />
    </div>
  );
}
