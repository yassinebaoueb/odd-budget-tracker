"use client";

import React, { useEffect, useState, useMemo } from "react";
import DashboardShell from "@/components/layout/DashboardShell";
import { createClient } from "@/lib/supabase/client";
import { Loader2 } from "lucide-react";
import dynamic from 'next/dynamic';

// Next.js dynamic import to avoid SSR issues with Three.js Canvas
const CartographyScene = dynamic(
  () => import('@/components/cartography/CartographyScene'),
  { ssr: false, loading: () => (
    <div className="w-full h-[calc(100vh-100px)] rounded-2xl bg-[#0f172a] flex items-center justify-center">
      <Loader2 className="w-12 h-12 text-indigo-500 animate-spin" />
    </div>
  ) }
);

interface Sdg {
  id: number;
  number: number;
  title_fr: string;
  color_hex: string;
}

export default function CartographyPage() {
  const [profile, setProfile] = useState<{ id: string; role: string } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  const [sdgs, setSdgs] = useState<Sdg[]>([]);
  const [mappings, setMappings] = useState<any[]>([]);
  const [budgetCodes, setBudgetCodes] = useState<any[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    const supabase = createClient();
    
    const { data: { user } } = await supabase.auth.getUser();

    const [profileRes, sdgsRes, mappingsRes, codesRes] = await Promise.all([
      user ? supabase.from("user_profiles").select("id, role").eq("user_id", user.id).maybeSingle() : Promise.resolve({ data: null }),
      supabase.from("sdgs").select("id, number, title_fr, color_hex").order("number"),
      supabase.from("budget_code_sdg_mapping").select("id, budget_code_id, sdg_id, weight, sign, status").eq('status', 'validated'),
      supabase.from("budget_codes").select("id, category")
    ]);

    if (profileRes.data) setProfile(profileRes.data as any);
    if (sdgsRes.data) setSdgs(sdgsRes.data);
    if (mappingsRes.data) setMappings(mappingsRes.data);
    if (codesRes.data) setBudgetCodes(codesRes.data);
    
    setIsLoading(false);
  };

  const { categories, links } = useMemo(() => {
    if (!budgetCodes.length || !mappings.length) return { categories: [], links: [] };

    // Group budget codes by category
    const categoryMap = new Map<string, number>(); // category -> count
    const codeIdToCategory = new Map<string, string>(); // budget_code_id -> category

    budgetCodes.forEach(c => {
      const cat = c.category?.trim() || "Non classé";
      categoryMap.set(cat, (categoryMap.get(cat) || 0) + 1);
      codeIdToCategory.set(c.id, cat);
    });

    // Create links between SDGs and Categories
    // We aggregate weights for same SDG-Category pairs
    const linkMap = new Map<string, { sdg_id: number; category: string; weight: number }>();
    
    mappings.forEach(m => {
      const cat = codeIdToCategory.get(m.budget_code_id) || "Non classé";
      const key = `${m.sdg_id}_${cat}`;
      
      const existing = linkMap.get(key);
      if (existing) {
        existing.weight += Number(m.weight) || 0.1;
      } else {
        linkMap.set(key, {
          sdg_id: m.sdg_id,
          category: cat,
          weight: Number(m.weight) || 0.1
        });
      }
    });

    const allLinks = Array.from(linkMap.values()).map((l, i) => ({
      id: `link_${i}`,
      sdg_id: l.sdg_id,
      category: l.category,
      weight: l.weight,
      sign: "1" // Simplified for graph
    }));

    // Filter categories to only include those that have at least one link
    const mappedCategories = new Set(allLinks.map(l => l.category));
    
    const categoryList = Array.from(categoryMap.entries())
      .filter(([name]) => mappedCategories.has(name) && name.toLowerCase() !== "bb" && name.toLowerCase() !== "test" && name.trim().length > 2)
      .map(([name, count]) => ({ id: name, name, totalCodes: count }))
      .sort((a, b) => b.totalCodes - a.totalCodes); // largest categories first


    return { categories: categoryList, links: allLinks };
  }, [budgetCodes, mappings]);

  if (isLoading) {
    return (
      <DashboardShell active="cartographie" title="Cartographie 3D" subtitle="Chargement du réseau neuronal..." role={profile?.role as any}>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 text-[#005596] animate-spin" />
        </div>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell 
      active="cartographie" 
      title="Cartographie des ODD" 
      subtitle="Visualisation 3D dynamique de l'engagement budgétaire" 
      role={profile?.role as any}
      badge="Data Science"
    >
      <div className="p-1">
        <CartographyScene 
          sdgs={sdgs} 
          categories={categories} 
          links={links} 
        />
      </div>
    </DashboardShell>
  );
}
