"use client";

import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

interface TermsModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function TermsModal({ isOpen, onClose }: TermsModalProps) {
    // Prevent scrolling on the body when the modal is open
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "unset";
        }
        return () => {
            document.body.style.overflow = "unset";
        };
    }, [isOpen]);

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 cursor-pointer"
                    />

                    {/* Modal Container */}
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            transition={{ duration: 0.2, ease: "easeOut" }}
                            onClick={(e) => e.stopPropagation()}
                            className="pointer-events-auto bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] flex flex-col overflow-hidden border border-slate-200"
                        >
                            {/* Modal Header */}
                            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
                                <h2 className="text-lg font-bold text-slate-900">Conditions Générales d'Utilisation</h2>
                                <button
                                    onClick={onClose}
                                    className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            {/* Modal Content (Scrollable) */}
                            <div className="flex-1 overflow-y-auto px-6 py-6 text-sm text-slate-600 space-y-4 leading-relaxed">
                                <p>
                                    <strong className="text-slate-900">1. Objet</strong><br />
                                    La plateforme BUDGET (ci-après "la Plateforme") a pour objet d'analyser les budgets municipaux tunisiens pour mesurer l'engagement envers les Objectifs de Développement Durable (ODD).
                                    L'accès à la Plateforme est soumis à l'acceptation des présentes Conditions Générales.
                                </p>

                                <p>
                                    <strong className="text-slate-900">2. Acceptation</strong><br />
                                    En cochant la case "J'accepte les Conditions Générales", l'Utilisateur reconnaît avoir pris connaissance des présentes conditions et les accepte sans réserve.
                                </p>

                                <p>
                                    <strong className="text-slate-900">3. Utilisation des Données</strong><br />
                                    Les données saisies (Nom, Email, Municipalité) sont utilisées exclusivement pour :
                                    <br />- La gestion de votre compte utilisateur.
                                    <br />- L'analyse et la génération de rapports ODD.
                                    <br />Conformément à la réglementation en vigueur, ces données sont strictement confidentielles.
                                </p>

                                <p>
                                    <strong className="text-slate-900">4. Responsabilités</strong><br />
                                    L'Utilisateur est seul responsable de l'exactitude des données qu'il importe via la Plateforme.
                                    BUDGET fournit un outil d'analyse mais ne saurait être tenu responsable des interprétations faites à partir des résultats générés.
                                </p>

                                <p>
                                    <strong className="text-slate-900">5. Propriété Intellectuelle</strong><br />
                                    Le code source, le design, le logo BUDGET et l'ensemble des éléments graphiques de la Plateforme sont la propriété exclusive de l'équipe du projet PFA.
                                </p>

                                <p className="text-slate-400 text-xs mt-4">
                                    Dernière mise à jour : Juillet 2026
                                </p>
                            </div>

                            {/* Modal Footer */}
                            <div className="px-6 py-4 border-t border-slate-100 flex justify-end bg-slate-50/50">
                                <button
                                    onClick={onClose}
                                    className="px-6 py-2 bg-[#005596] text-white text-sm font-medium rounded-xl hover:bg-[#00447a] transition-colors shadow-sm shadow-[#005596]/20"
                                >
                                    J'ai lu et compris
                                </button>
                            </div>
                        </motion.div>
                    </div>
                </>
            )}
        </AnimatePresence>
    );
}