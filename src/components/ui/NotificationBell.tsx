"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Bell } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useI18n } from "@/lib/i18n";

export function NotificationBell({ role }: { role: string }) {
  const [draftCount, setDraftCount] = useState(0);
  const [analystItems, setAnalystItems] = useState<any[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [hasUnread, setHasUnread] = useState(false);
  const { t } = useI18n();
  const [profileId, setProfileId] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();

    const fetchNotifications = async (pId?: string) => {
      const pidToUse = pId || profileId;
      
      if (role === "admin") {
        const { count } = await (supabase as any)
          .from("budget_code_sdg_mapping")
          .select("*", { count: "exact", head: true })
          .eq("status", "draft");
        if (count !== null) {
          setDraftCount(count);
          setHasUnread(count > 0);
        }
      } else if (role === "analyst" && pidToUse) {
        const { data, error } = await (supabase as any)
          .from("budget_code_sdg_mapping")
          .select("id, status, analyst_notified, budget_codes(code), sdgs(number)")
          .in("status", ["validated", "rejected"])
          .eq("analyst_notified", false)
          .eq("created_by", pidToUse)
          .order("updated_at", { ascending: false });
        
        if (error) {
          console.error("Error fetching analyst notifications:", error);
        }
        if (data) {
          setAnalystItems(data);
          setHasUnread(data.length > 0);
        }
      }
    };

    // Get user profile if analyst
    const initProfile = async () => {
      if (role === "analyst") {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data } = await supabase
            .from("user_profiles")
            .select("id")
            .eq("user_id", user.id)
            .single();
          if (data) {
            setProfileId(data.id);
            fetchNotifications(data.id);
          }
        }
      } else {
        fetchNotifications();
      }
    };

    initProfile();

    // Subscribe to realtime changes
    const channel = supabase
      .channel("public:budget_code_sdg_mapping")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "budget_code_sdg_mapping",
        },
        () => {
          fetchNotifications();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [role, profileId]);

  const totalCount = role === "admin" ? draftCount : analystItems.length;

  const markAsRead = async () => {
    if (role === "analyst" && analystItems.length > 0 && hasUnread) {
      setHasUnread(false);
      const supabase = createClient();
      const idsToUpdate = analystItems.map(item => item.id);
      
      // Note: We deliberately DO NOT setAnalystItems([]) here.
      // If we did, the menu would instantly become empty as soon as it opens,
      // and the user would never see what the notifications were!
      // Instead, we just update the DB. The red ping will disappear because
      // we can use a separate state or just let the user see the items until they close/refresh.
      // Actually, to make the red dot disappear but keep items visible, we can track unread count.
      
      await (supabase as any)
        .from("budget_code_sdg_mapping")
        .update({ analyst_notified: true })
        .in("id", idsToUpdate);
    }
  };

  const handleToggle = () => {
    const nextState = !isOpen;
    setIsOpen(nextState);
    if (nextState) {
      markAsRead();
    }
  };

  return (
    <div className="relative">
      <button
        onClick={handleToggle}
        className="relative p-2 rounded-full hover:bg-slate-100 transition-colors dark:hover:bg-[#1f2937] text-slate-600 dark:text-slate-300"
      >
        <Bell className="w-5 h-5" />
        <AnimatePresence>
          {hasUnread && (
            <motion.span
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white dark:border-[#172033]"
            >
              <span className="absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75 animate-ping" />
            </motion.span>
          )}
        </AnimatePresence>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute right-0 mt-2 w-80 bg-white dark:bg-[#1A1F2B] border border-slate-200 dark:border-[#2A3143] rounded-2xl shadow-xl overflow-hidden z-50"
          >
            <div className="p-4 border-b border-slate-100 dark:border-[#2A3143]">
              <h4 className="font-semibold text-slate-900 dark:text-white">Notifications</h4>
            </div>
            
            <div className="p-4">
              {role === "admin" ? (
                draftCount > 0 ? (
                  <div className="space-y-3">
                    <div className="flex items-start gap-3 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-xl border border-amber-100 dark:border-amber-900/50">
                      <div className="w-2 h-2 mt-2 rounded-full bg-amber-500 shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-amber-900 dark:text-amber-200">
                          {draftCount} proposition(s) en attente
                        </p>
                        <p className="text-xs text-amber-700/80 dark:text-amber-300/80 mt-0.5">
                          Des analystes ont proposé de nouveaux mappings.
                        </p>
                      </div>
                    </div>
                    
                    <Link
                      href="/sdg-mapping"
                      onClick={() => setIsOpen(false)}
                      className="block w-full py-2 text-center text-sm font-medium text-white bg-[#005596] hover:bg-[#00447a] rounded-lg transition-colors"
                    >
                      Examiner les propositions
                    </Link>
                  </div>
                ) : (
                  <div className="text-center py-6 text-slate-500 dark:text-slate-400 text-sm">
                    Aucune notification
                  </div>
                )
              ) : (
                analystItems.length > 0 ? (
                  <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                    {analystItems.map(item => (
                      <div key={item.id} className={`flex items-start gap-3 p-3 rounded-xl border ${item.status === 'validated' ? 'bg-green-50 border-green-100 dark:bg-green-900/20 dark:border-green-900/50' : 'bg-red-50 border-red-100 dark:bg-red-900/20 dark:border-red-900/50'}`}>
                        <div className={`w-2 h-2 mt-2 rounded-full shrink-0 ${item.status === 'validated' ? 'bg-green-500' : 'bg-red-500'}`} />
                        <div>
                          <p className={`text-sm font-medium ${item.status === 'validated' ? 'text-green-900 dark:text-green-200' : 'text-red-900 dark:text-red-200'}`}>
                            Mapping {item.status === 'validated' ? 'Validé' : 'Rejeté'}
                          </p>
                          <p className={`text-xs mt-0.5 ${item.status === 'validated' ? 'text-green-700/80 dark:text-green-300/80' : 'text-red-700/80 dark:text-red-300/80'}`}>
                            Code {item.budget_codes?.code} ➔ ODD {item.sdgs?.number}
                          </p>
                        </div>
                      </div>
                    ))}
                    
                    <Link
                      href="/sdg-mapping"
                      onClick={() => setIsOpen(false)}
                      className="block w-full py-2 mt-2 text-center text-sm font-medium text-white bg-[#005596] hover:bg-[#00447a] rounded-lg transition-colors"
                    >
                      Voir mes mappings
                    </Link>
                  </div>
                ) : (
                  <div className="text-center py-6 text-slate-500 dark:text-slate-400 text-sm">
                    Aucune nouvelle réponse de l'administrateur
                  </div>
                )
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
