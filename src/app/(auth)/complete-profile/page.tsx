"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { MapPin, Globe, CheckCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { getRoleHomePath } from "@/lib/roles";

export default function CompleteProfilePage() {
  const [formData, setFormData] = useState({
    governorate: "",
    municipality: "",
    accountType: "reader",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [updateError, setUpdateError] = useState("");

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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name === "governorate") {
      setFormData({ ...formData, governorate: value, municipality: "" });
    } else {
      setFormData({ ...formData, [name]: value });
    }
    if (errors[name]) setErrors((prev) => { const newErrors = { ...prev }; delete newErrors[name]; return newErrors; });
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.governorate) newErrors.governorate = "Sélectionnez un gouvernorat";
    if (!formData.municipality) newErrors.municipality = "Sélectionnez une municipalité";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsLoading(true);
    setUpdateError("");

    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.updateUser({
        data: {
          governorate: formData.governorate,
          municipality: formData.municipality,
          account_type: formData.accountType,
        }
      });

      if (error) {
        setUpdateError(error.message);
        setIsLoading(false);
        return;
      }

      if (data.user) {
        await (supabase as any)
          .from("user_profiles")
          .update({
            role: formData.accountType as "admin" | "analyst" | "decision_maker" | "reader",
          })
          .eq("user_id", data.user.id);
      }

      window.location.href = getRoleHomePath(formData.accountType);
    } catch {
      setUpdateError("Une erreur s'est produite.");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#ecf4ff] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-lg bg-white rounded-3xl shadow-xl overflow-hidden"
      >
        <div className="p-8 sm:p-12">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-[#005596]" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">Complétez votre profil</h1>
            <p className="text-slate-500 mt-2 text-sm">
              Vous êtes presque prêt ! Veuillez indiquer votre municipalité pour finaliser votre inscription.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {updateError && (
              <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl">
                {updateError}
              </div>
            )}

            <div>
              <label className="text-xs font-bold text-slate-500 mb-1.5 block">Gouvernorat</label>
              <div className="relative">
                <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <select 
                  name="governorate" 
                  value={formData.governorate} 
                  onChange={handleChange} 
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:outline-none focus:border-[#005596] transition-all cursor-pointer appearance-none"
                >
                  <option value="">Sélectionnez un gouvernorat</option>
                  {tunisianGovernorates.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>
              {errors.governorate && <p className="mt-1 text-xs text-red-500">{errors.governorate}</p>}
            </div>

            <div>
              <label className="text-xs font-bold text-slate-500 mb-1.5 block">Municipalité</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <select 
                  name="municipality" 
                  value={formData.municipality} 
                  onChange={handleChange} 
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:outline-none focus:border-[#005596] transition-all cursor-pointer appearance-none"
                >
                  <option value="">
                    {formData.governorate ? `Sélectionnez une municipalité dans ${formData.governorate}` : "Sélectionnez d'abord un gouvernorat"}
                  </option>
                  {formData.governorate && tunisianMunicipalities[formData.governorate]?.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
              {errors.municipality && <p className="mt-1 text-xs text-red-500">{errors.municipality}</p>}
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-100">
              <p className="text-sm font-bold text-slate-700">Choisissez votre rôle</p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <input type="radio" id="reader" name="accountType" value="reader" checked={formData.accountType === 'reader'} onChange={handleChange} className="hidden peer" />
                  <label htmlFor="reader" className="flex flex-col p-3 border border-slate-200 rounded-xl cursor-pointer peer-checked:border-[#005596] peer-checked:bg-blue-50 transition-all bg-white text-center">
                    <span className="font-semibold text-slate-800 text-sm">Citoyen</span>
                    <span className="text-[10px] text-slate-500">Consultation publique</span>
                  </label>
                </div>
                <div>
                  <input type="radio" id="decision_maker" name="accountType" value="decision_maker" checked={formData.accountType === 'decision_maker'} onChange={handleChange} className="hidden peer" />
                  <label htmlFor="decision_maker" className="flex flex-col p-3 border border-slate-200 rounded-xl cursor-pointer peer-checked:border-[#005596] peer-checked:bg-blue-50 transition-all bg-white text-center">
                    <span className="font-semibold text-slate-800 text-sm">Decideur</span>
                    <span className="text-[10px] text-slate-500">Decision locale</span>
                  </label>
                </div>
                <div>
                  <input type="radio" id="analyst" name="accountType" value="analyst" checked={formData.accountType === 'analyst'} onChange={handleChange} className="hidden peer" />
                  <label htmlFor="analyst" className="flex flex-col p-3 border border-slate-200 rounded-xl cursor-pointer peer-checked:border-[#005596] peer-checked:bg-blue-50 transition-all bg-white text-center">
                    <span className="font-semibold text-slate-800 text-sm">Analyste</span>
                    <span className="text-[10px] text-slate-500">Gestion des données</span>
                  </label>
                </div>
                <div>
                  <input type="radio" id="admin" name="accountType" value="admin" checked={formData.accountType === 'admin'} onChange={handleChange} className="hidden peer" />
                  <label htmlFor="admin" className="flex flex-col p-3 border border-slate-200 rounded-xl cursor-pointer peer-checked:border-[#005596] peer-checked:bg-blue-50 transition-all bg-white text-center">
                    <span className="font-semibold text-slate-800 text-sm">Administrateur</span>
                    <span className="text-[10px] text-slate-500">Accès complet</span>
                  </label>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-4 py-3 bg-[#005596] text-white text-sm font-medium rounded-xl hover:bg-[#00447a] transition-colors shadow-md shadow-[#005596]/20 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isLoading ? "Enregistrement..." : "Terminer et Accéder"}
            </button>
            
          </form>

          <div className="text-center mt-4">
            <form action="/auth/signout" method="post">
              <button type="submit" className="text-xs text-slate-500 hover:text-red-500 hover:underline">
                Annuler et se déconnecter
              </button>
            </form>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
