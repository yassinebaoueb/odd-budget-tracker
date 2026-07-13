import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export default async function OverviewPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Fetch user profile
  const { data: profile } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('user_id', user.id)
    .single();

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex">
      {/* Sidebar Placeholder */}
      <aside className="w-64 border-r border-[#262626] bg-[#121212] p-6 hidden md:block">
        <div className="mb-10">
          <img src="/logo.png" alt="BUDGET" className="h-12 w-auto object-contain filter brightness-0 invert opacity-90" />
        </div>
        <nav className="space-y-4 text-sm text-[#a3a3a3]">
          <a href="/overview" className="block text-white font-medium bg-[#262626] px-3 py-2 rounded-lg">Vue d'ensemble</a>
          <a href="#" className="block hover:text-white px-3 py-2 transition-colors">Données (Excel)</a>
          <a href="#" className="block hover:text-white px-3 py-2 transition-colors">Mapping ODD</a>
          <a href="#" className="block hover:text-white px-3 py-2 transition-colors">Rapports</a>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-auto">
        <header className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-3xl font-bold">Tableau de bord</h1>
            <p className="text-[#a3a3a3] mt-1">
              Bienvenue, {profile?.full_name || user.email}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="px-4 py-2 bg-blue-500/10 text-blue-400 rounded-full text-sm font-medium border border-blue-500/20">
              Rôle: {profile?.role || 'Utilisateur'}
            </div>
            {/* Quick Logout Button */}
            <form action="/auth/signout" method="POST">
              <button className="text-sm text-[#a3a3a3] hover:text-white transition-colors">
                Déconnexion
              </button>
            </form>
          </div>
        </header>

        {/* Dashboard Grid Placeholder */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="glass rounded-xl p-6 border border-[#262626]">
            <h3 className="text-sm text-[#a3a3a3] mb-2">Budgets Analysés</h3>
            <p className="text-3xl font-bold text-white">0</p>
          </div>
          <div className="glass rounded-xl p-6 border border-[#262626]">
            <h3 className="text-sm text-[#a3a3a3] mb-2">Total Dépenses (ODD)</h3>
            <p className="text-3xl font-bold text-purple-400">0.00 TND</p>
          </div>
          <div className="glass rounded-xl p-6 border border-[#262626]">
            <h3 className="text-sm text-[#a3a3a3] mb-2">Total Recettes (ODD)</h3>
            <p className="text-3xl font-bold text-blue-400">0.00 TND</p>
          </div>
        </div>

        {/* Charts/Data area */}
        <div className="glass rounded-xl border border-[#262626] p-8 min-h-[400px] flex items-center justify-center text-center">
          <div>
            <div className="w-16 h-16 bg-[#262626] rounded-full flex items-center justify-center mx-auto mb-4">
              📊
            </div>
            <h2 className="text-xl font-medium text-white mb-2">Aucune donnée importée</h2>
            <p className="text-[#a3a3a3] max-w-md mx-auto">
              L'interface d'importation Excel sera bientôt disponible. 
              En attendant, vous pouvez naviguer dans l'application.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
