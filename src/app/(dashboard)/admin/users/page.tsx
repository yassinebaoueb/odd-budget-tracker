"use client";

import { useEffect, useState } from "react";
import DashboardShell from "@/components/layout/DashboardShell";
import { useAuth } from "@/hooks/useAuth";
import { motion, AnimatePresence } from "framer-motion";
import { Shield, UserCog, Mail, Calendar, Loader2, Search } from "lucide-react";
import { toast } from "sonner";
import { AnimatedCard } from "@/components/ui/AnimatedCard";
import { PageTransition } from "@/components/ui/PageTransition";

type User = {
  id: string;
  email: string;
  created_at: string;
  full_name: string;
  role: "admin" | "analyst" | "decideur" | "reader";
};

const roleColors = {
  admin: "bg-purple-100 text-purple-800 border-purple-200",
  analyst: "bg-blue-100 text-blue-800 border-blue-200",
  decideur: "bg-orange-100 text-orange-800 border-orange-200",
  reader: "bg-slate-100 text-slate-800 border-slate-200",
};

const roleLabels = {
  admin: "Administrateur",
  analyst: "Analyste",
  decideur: "Décideur",
  reader: "Citoyen (Lecteur)",
};

export default function AdminUsersPage() {
  const { profile, loading: authLoading } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const isAdmin = profile?.role === "admin";

  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/admin/users");
      if (!res.ok) throw new Error("Erreur de chargement");
      const data = await res.json();
      setUsers(data.users || []);
    } catch (error) {
      console.error(error);
      toast.error("Impossible de charger les utilisateurs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && isAdmin) {
      fetchUsers();
    } else if (!authLoading && !isAdmin) {
      setLoading(false);
    }
  }, [authLoading, isAdmin]);

  const handleRoleChange = async (userId: string, newRole: string) => {
    setUpdatingId(userId);
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, newRole }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Erreur lors de la mise à jour");
      }

      toast.success("Rôle mis à jour avec succès");
      
      // Update local state without full refetch for better UX
      setUsers(users.map(u => u.id === userId ? { ...u, role: newRole as User['role'] } : u));
    } catch (error: any) {
      console.error(error);
      toast.error(error.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredUsers = users.filter(u => 
    u.email.toLowerCase().includes(search.toLowerCase()) || 
    (u.full_name && u.full_name.toLowerCase().includes(search.toLowerCase()))
  );

  if (authLoading) return null;

  if (!isAdmin) {
    return (
      <DashboardShell active="admin-users" title="Gestion des Utilisateurs" subtitle="Accès réservé aux administrateurs">
        <PageTransition>
          <div className="flex flex-col items-center justify-center h-[60vh] text-center">
            <Shield className="w-16 h-16 text-red-500 mb-4 opacity-80" />
            <h1 className="text-2xl font-bold text-slate-800 mb-2">Accès Refusé</h1>
            <p className="text-slate-600 max-w-md">
              Vous devez avoir le rôle Administrateur pour accéder à la gestion des utilisateurs.
            </p>
          </div>
        </PageTransition>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell active="admin-users" title="Gestion des Utilisateurs" subtitle="Gérez les accès et les rôles de tous les inscrits sur la plateforme">
      <PageTransition>
        <div className="max-w-6xl mx-auto space-y-8">
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-slate-900 flex items-center gap-3">
                <UserCog className="w-8 h-8 text-indigo-600" />
                Gestion des Utilisateurs
              </h1>
              <p className="text-slate-500 mt-1">
                Gérez les accès et les rôles de tous les inscrits sur la plateforme.
              </p>
            </div>

            <div className="relative w-full md:w-72">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-slate-400" />
              </div>
              <input
                type="text"
                placeholder="Rechercher par nom ou email..."
                className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl leading-5 bg-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow sm:text-sm shadow-sm"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {/* Content */}
          <AnimatedCard className="overflow-hidden bg-white shadow-sm ring-1 ring-slate-200 rounded-2xl">
            {loading ? (
              <div className="p-12 flex flex-col items-center justify-center text-slate-400">
                <Loader2 className="w-8 h-8 animate-spin text-indigo-500 mb-4" />
                <p>Chargement des utilisateurs...</p>
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="p-12 text-center text-slate-500">
                <p>Aucun utilisateur trouvé.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200">
                  <thead className="bg-slate-50">
                    <tr>
                      <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        Utilisateur
                      </th>
                      <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        Date d'inscription
                      </th>
                      <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        Rôle Actuel
                      </th>
                      <th scope="col" className="px-6 py-4 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-slate-200">
                    <AnimatePresence>
                      {filteredUsers.map((user, index) => (
                        <motion.tr 
                          key={user.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          transition={{ duration: 0.2, delay: index * 0.05 }}
                          className="hover:bg-slate-50 transition-colors"
                        >
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="flex-shrink-0 h-10 w-10 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center font-bold text-lg">
                                {user.full_name ? user.full_name.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase()}
                              </div>
                              <div className="ml-4">
                                <div className="text-sm font-medium text-slate-900">
                                  {user.full_name || "Sans nom"}
                                </div>
                                <div className="text-sm text-slate-500 flex items-center gap-1">
                                  <Mail className="w-3 h-3" />
                                  {user.email}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-slate-600 flex items-center gap-1.5">
                              <Calendar className="w-4 h-4 text-slate-400" />
                              {new Date(user.created_at).toLocaleDateString('fr-FR', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric'
                              })}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full border ${roleColors[user.role]}`}>
                              {roleLabels[user.role]}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <div className="flex justify-end items-center gap-3">
                              {updatingId === user.id ? (
                                <Loader2 className="w-5 h-5 animate-spin text-indigo-500" />
                              ) : (
                                <select
                                  value={user.role}
                                  onChange={(e) => handleRoleChange(user.id, e.target.value)}
                                  disabled={updatingId !== null || (user.id === profile?.id && user.role === "admin")}
                                  className="block w-40 pl-3 pr-8 py-1.5 text-sm border-slate-200 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 rounded-lg shadow-sm bg-slate-50 hover:bg-white transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                  <option value="admin">Administrateur</option>
                                  <option value="analyst">Analyste</option>
                                  <option value="decideur">Décideur</option>
                                  <option value="reader">Citoyen</option>
                                </select>
                              )}
                            </div>
                          </td>
                        </motion.tr>
                      ))}
                    </AnimatePresence>
                  </tbody>
                </table>
              </div>
            )}
          </AnimatedCard>
        </div>
      </PageTransition>
    </DashboardShell>
  );
}
