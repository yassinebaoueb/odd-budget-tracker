"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

export type Locale = "fr" | "ar";

type TranslationDictionary = Record<string, string>;

type I18nContextValue = {
  locale: Locale;
  dir: "ltr" | "rtl";
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
  t: (key: string, fallback?: string) => string;
};

const storageKey = "odd-budget-tracker.locale";

const fr: TranslationDictionary = {
  "common.language": "Langue",
  "common.french": "Français",
  "common.arabic": "العربية",
  "common.search": "Rechercher...",
  "common.logout": "Déconnexion",
  "common.close": "Fermer",
  "common.contact": "Contact",
  "common.privacy": "Politique",
  "common.alreadyAccount": "Déjà un compte ?",
  "common.signIn": "Se connecter",
  "common.startRegistration": "Commencer l'inscription",

  "roles.admin": "Administrateur",
  "roles.analyst": "Analyste",
  "roles.decision_maker": "Décideur",
  "roles.reader": "Citoyen",

  "nav.modules": "Modules",
  "nav.home": "Accueil",
  "nav.data": "Données",
  "nav.engine": "Moteur ODD",
  "nav.analytics": "Analytique",
  "nav.admin-home": "Pilotage admin",
  "nav.analyst-home": "Espace analyste",
  "nav.decision-home": "Décision locale",
  "nav.citizen-home": "Transparence citoyenne",
  "nav.municipalities": "Municipalités",
  "nav.imports": "Imports Excel",
  "nav.budget-codes": "Codes budgétaires",
  "nav.sdg-mapping": "Mapping ODD",
  "nav.results": "Calculs",
  "nav.overview": "Dashboard global",
  "nav.reports": "Rapports",
  "nav.dashboardPublic": "Dashboard public",
  "nav.publicReports": "Rapports publics",
  "nav.sdgAnalysis": "Analyse ODD",

  "theme.light": "Activer le mode clair",
  "theme.dark": "Activer le mode sombre",

  "pages.admin-home.title": "Espace administrateur",
  "pages.admin-home.subtitle": "Gestion complète des données, des imports, des codes budgétaires et des validations ODD",
  "pages.analyst-home.title": "Espace analyste",
  "pages.analyst-home.subtitle": "Importer, vérifier et analyser les données budgétaires ODD",
  "pages.decision-home.title": "Espace décideur",
  "pages.decision-home.subtitle": "Lecture stratégique des priorités budgétaires de votre municipalité",
  "pages.citizen-home.title": "Transparence citoyenne",
  "pages.citizen-home.subtitle": "Consultation publique des budgets municipaux alignés sur les ODD",
  "pages.overview.title": "Tableau de bord ODD",
  "pages.overview.subtitle": "Suivi, comparaison et visualisation des engagements budgétaires",
  "pages.municipalities.title": "Gestion des municipalités",
  "pages.municipalities.subtitle": "Référentiel des communes, gouvernorats, statuts et informations de suivi",
  "pages.budget-codes.title": "Gestion des codes budgétaires",
  "pages.budget-codes.subtitle": "Base de référence des codes utilisés dans les lignes budgétaires",
  "pages.imports.title": "Import des données Excel",
  "pages.imports.subtitle": "Importer, nettoyer et valider les fichiers budgétaires",
  "pages.sdg-mapping.title": "Mapping Code -> ODD",
  "pages.sdg-mapping.subtitle": "Associer les codes budgétaires aux ODD avec coefficient, signe et justification",
  "pages.results.title": "Calculs et résultats ODD",
  "pages.results.subtitle": "Lancer les calculs réels depuis les lignes budgétaires et enregistrer les scores",
  "pages.reports.title": "Rapports",
  "pages.reports.subtitle": "Exporter et consulter les synthèses analytiques",

  "landing.privacyTitle": "Politique de Confidentialité",
  "landing.contactTitle": "Contactez-nous",
  "landing.heroTitle": "Visualisez l'impact",
  "landing.heroHighlight": "budgétaire des ODD",
  "landing.heroText": "Analysez les budgets municipaux tunisiens pour mesurer l'engagement envers les 17 Objectifs de Développement Durable.",
  "landing.privacy1Title": "1. Collecte des données",
  "landing.privacy1Text": "Nous collectons uniquement les informations nécessaires à la création de votre compte (nom, email, municipalité) pour l'analyse des budgets ODD.",
  "landing.privacy2Title": "2. Utilisation",
  "landing.privacy2Text": "Vos données sont utilisées exclusivement pour générer des tableaux de bord et des rapports d'engagement ODD. Elles ne sont jamais partagées avec des tiers.",
  "landing.privacy3Title": "3. Sécurité",
  "landing.privacy3Text": "Toutes les données sont stockées sur des serveurs sécurisés et chiffrées lors du transfert.",
  "landing.privacy4Title": "4. Vos droits",
  "landing.privacy4Text": "Vous pouvez à tout moment demander la suppression de vos données en contactant l'administrateur de la plateforme.",
  "landing.lastUpdate": "Dernière mise à jour : Juillet 2026",
  "landing.contactText": "Une question sur vos données, l'utilisation de la plateforme ou sur les rapports ODD ? Notre équipe vous répond dans les plus brefs délais.",
  "landing.support": "Support Technique",
  "landing.partnership": "Partenariats & Administratif",
  "landing.municipalitiesCount": "350 Municipalités",

  "auth.login.title": "Bienvenue",
  "auth.login.subtitle": "Connectez-vous pour accéder à votre tableau de bord d'analyse ODD.",
  "auth.login.google": "Continuer avec Google",
  "auth.login.or": "ou",
  "auth.email": "Adresse Email",
  "auth.password": "Mot de passe",
  "auth.forgotPassword": "Mot de passe oublié ?",
  "auth.login.submit": "Se connecter",
  "auth.login.loading": "Connexion...",
  "auth.login.noAccount": "Pas encore de compte ?",
  "auth.login.createAccount": "Créer un compte",
  "auth.login.panelTitle": "Retrouvez votre tableau de bord",
  "auth.login.panelText": "Suivez l'engagement de votre municipalité envers les Objectifs de Développement Durable en temps réel.",
  "auth.register.title": "Créez votre compte",
  "auth.register.subtitle": "Rejoignez la plateforme d'analyse ODD en quelques étapes.",
  "auth.register.step.personal": "Personnel",
  "auth.register.step.municipality": "Municipalité",
  "auth.register.step.preferences": "Préférences",
  "auth.register.step.verification": "Vérification",
  "auth.firstName": "Prénom",
  "auth.lastName": "Nom",
  "auth.phone": "Téléphone",
  "auth.governorate": "Gouvernorat",
  "auth.municipality": "Municipalité",
  "auth.confirmPassword": "Confirmer le mot de passe",
  "auth.continue": "Continuer",
  "auth.back": "Retour",
  "auth.sendCode": "Envoyer le code",
  "auth.sending": "Envoi...",
  "auth.verifyCode": "Vérifier le code",
  "auth.resendCode": "Je n'ai pas reçu le code, le renvoyer",
  "auth.register.hasAccount": "Déjà un compte ?",
  "auth.register.connect": "Connectez-vous",
};

const ar: TranslationDictionary = {
  "common.language": "اللغة",
  "common.french": "Français",
  "common.arabic": "العربية",
  "common.search": "بحث...",
  "common.logout": "تسجيل الخروج",
  "common.close": "إغلاق",
  "common.contact": "اتصل بنا",
  "common.privacy": "سياسة الخصوصية",
  "common.alreadyAccount": "لديك حساب بالفعل؟",
  "common.signIn": "تسجيل الدخول",
  "common.startRegistration": "بدء التسجيل",

  "roles.admin": "مدير",
  "roles.analyst": "محلل",
  "roles.decision_maker": "صانع قرار",
  "roles.reader": "مواطن",

  "nav.modules": "الوحدات",
  "nav.home": "الرئيسية",
  "nav.data": "البيانات",
  "nav.engine": "محرك أهداف التنمية",
  "nav.analytics": "التحليلات",
  "nav.admin-home": "لوحة الإدارة",
  "nav.analyst-home": "فضاء المحلل",
  "nav.decision-home": "القرار المحلي",
  "nav.citizen-home": "الشفافية المواطنية",
  "nav.municipalities": "البلديات",
  "nav.imports": "استيراد Excel",
  "nav.budget-codes": "رموز الميزانية",
  "nav.sdg-mapping": "ربط الرموز بالأهداف",
  "nav.results": "الحسابات",
  "nav.overview": "لوحة القيادة العامة",
  "nav.reports": "التقارير",
  "nav.dashboardPublic": "لوحة عامة",
  "nav.publicReports": "تقارير عامة",
  "nav.sdgAnalysis": "تحليل أهداف التنمية",

  "theme.light": "تفعيل الوضع الفاتح",
  "theme.dark": "تفعيل الوضع الداكن",

  "pages.admin-home.title": "فضاء المدير",
  "pages.admin-home.subtitle": "إدارة شاملة للبيانات والاستيراد ورموز الميزانية والتحقق من أهداف التنمية المستدامة",
  "pages.analyst-home.title": "فضاء المحلل",
  "pages.analyst-home.subtitle": "استيراد البيانات المالية والتحقق منها وتحليلها حسب أهداف التنمية المستدامة",
  "pages.decision-home.title": "فضاء صانع القرار",
  "pages.decision-home.subtitle": "قراءة استراتيجية للأولويات المالية داخل البلدية",
  "pages.citizen-home.title": "الشفافية المواطنية",
  "pages.citizen-home.subtitle": "متابعة مبسطة وعمومية لالتزام البلديات بأهداف التنمية المستدامة",
  "pages.overview.title": "لوحة قيادة أهداف التنمية",
  "pages.overview.subtitle": "متابعة ومقارنة وتصوير الالتزامات المالية",
  "pages.municipalities.title": "إدارة البلديات",
  "pages.municipalities.subtitle": "مرجع البلديات والولايات والحالات ومعلومات المتابعة",
  "pages.budget-codes.title": "إدارة رموز الميزانية",
  "pages.budget-codes.subtitle": "قاعدة مرجعية للرموز المستعملة في بنود الميزانية",
  "pages.imports.title": "استيراد بيانات Excel",
  "pages.imports.subtitle": "استيراد وتنظيف والتحقق من ملفات الميزانية",
  "pages.sdg-mapping.title": "ربط الرموز بأهداف التنمية",
  "pages.sdg-mapping.subtitle": "ربط رموز الميزانية بالأهداف مع المعامل والاتجاه والتبرير",
  "pages.results.title": "الحسابات ونتائج أهداف التنمية",
  "pages.results.subtitle": "تشغيل الحسابات الفعلية انطلاقا من بنود الميزانية وتسجيل النتائج",
  "pages.reports.title": "التقارير",
  "pages.reports.subtitle": "تصدير ومراجعة الملخصات التحليلية",

  "landing.privacyTitle": "سياسة الخصوصية",
  "landing.contactTitle": "اتصل بنا",
  "landing.heroTitle": "استكشف أثر الميزانية",
  "landing.heroHighlight": "على أهداف التنمية المستدامة",
  "landing.heroText": "حلل ميزانيات البلديات التونسية لقياس مدى الالتزام بأهداف التنمية المستدامة السبعة عشر.",
  "landing.privacy1Title": "1. جمع البيانات",
  "landing.privacy1Text": "نجمع فقط المعلومات الضرورية لإنشاء الحساب مثل الاسم والبريد الإلكتروني والبلدية من أجل تحليل ميزانيات أهداف التنمية.",
  "landing.privacy2Title": "2. استعمال البيانات",
  "landing.privacy2Text": "تستعمل بياناتك حصريا لإنشاء لوحات قيادة وتقارير حول الالتزام بأهداف التنمية ولا تتم مشاركتها مع أطراف خارجية.",
  "landing.privacy3Title": "3. الأمان",
  "landing.privacy3Text": "تخزن البيانات على خوادم آمنة ويتم تشفيرها أثناء النقل.",
  "landing.privacy4Title": "4. حقوقك",
  "landing.privacy4Text": "يمكنك في أي وقت طلب حذف بياناتك عبر التواصل مع مسؤول المنصة.",
  "landing.lastUpdate": "آخر تحديث: جويلية 2026",
  "landing.contactText": "هل لديك سؤال حول بياناتك أو استعمال المنصة أو تقارير أهداف التنمية؟ سيجيبك فريقنا في أقرب وقت.",
  "landing.support": "الدعم الفني",
  "landing.partnership": "الشراكات والإدارة",
  "landing.municipalitiesCount": "350 بلدية",

  "auth.login.title": "مرحبا بك",
  "auth.login.subtitle": "سجل الدخول للوصول إلى لوحة قيادة تحليل أهداف التنمية المستدامة.",
  "auth.login.google": "المتابعة عبر Google",
  "auth.login.or": "أو",
  "auth.email": "البريد الإلكتروني",
  "auth.password": "كلمة المرور",
  "auth.forgotPassword": "نسيت كلمة المرور؟",
  "auth.login.submit": "تسجيل الدخول",
  "auth.login.loading": "جاري تسجيل الدخول...",
  "auth.login.noAccount": "ليس لديك حساب؟",
  "auth.login.createAccount": "إنشاء حساب",
  "auth.login.panelTitle": "عد إلى لوحة القيادة الخاصة بك",
  "auth.login.panelText": "تابع التزام بلديتك بأهداف التنمية المستدامة في الوقت الفعلي.",
  "auth.register.title": "إنشاء حساب",
  "auth.register.subtitle": "انضم إلى منصة تحليل أهداف التنمية المستدامة في بضع خطوات.",
  "auth.register.step.personal": "الشخصي",
  "auth.register.step.municipality": "البلدية",
  "auth.register.step.preferences": "التفضيلات",
  "auth.register.step.verification": "التحقق",
  "auth.firstName": "الاسم",
  "auth.lastName": "اللقب",
  "auth.phone": "الهاتف",
  "auth.governorate": "الولاية",
  "auth.municipality": "البلدية",
  "auth.confirmPassword": "تأكيد كلمة المرور",
  "auth.continue": "متابعة",
  "auth.back": "رجوع",
  "auth.sendCode": "إرسال الرمز",
  "auth.sending": "جاري الإرسال...",
  "auth.verifyCode": "تحقق من الرمز",
  "auth.resendCode": "لم أستلم الرمز، أعد إرساله",
  "auth.register.hasAccount": "لديك حساب بالفعل؟",
  "auth.register.connect": "تسجيل الدخول",
};

const dictionaries: Record<Locale, TranslationDictionary> = { fr, ar };

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("fr");

  useEffect(() => {
    const savedLocale = window.localStorage.getItem(storageKey);
    if (savedLocale === "fr" || savedLocale === "ar") {
      setLocaleState(savedLocale);
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
    document.body.dataset.locale = locale;
  }, [locale]);

  const value = useMemo<I18nContextValue>(() => {
    const setLocale = (nextLocale: Locale) => {
      setLocaleState(nextLocale);
      window.localStorage.setItem(storageKey, nextLocale);
    };

    return {
      locale,
      dir: locale === "ar" ? "rtl" : "ltr",
      setLocale,
      toggleLocale: () => setLocale(locale === "ar" ? "fr" : "ar"),
      t: (key, fallback) => dictionaries[locale][key] ?? dictionaries.fr[key] ?? fallback ?? key,
    };
  }, [locale]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error("useI18n must be used inside I18nProvider");
  }
  return context;
}
