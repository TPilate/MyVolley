import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  BookOpen,
  CalendarClock,
  ClipboardList,
  Compass,
  Dumbbell,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  Users,
  Volleyball,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';

const NAV_ITEMS = [
  { to: '/', label: 'Tableau de bord', mobileLabel: 'Accueil', icon: LayoutDashboard, end: true },
  { to: '/sessions', label: 'Séances', mobileLabel: 'Séances', icon: CalendarClock },
  { to: '/players', label: 'Joueurs', mobileLabel: 'Joueurs', icon: Users },
  { to: '/trainings', label: 'Entraînements', mobileLabel: 'Plans', icon: ClipboardList },
  { to: '/exercises', label: 'Exercices', mobileLabel: 'Exos', icon: Dumbbell },
  { to: '/court', label: 'Simulateur terrain', mobileLabel: 'Terrain', icon: Compass },
  { to: '/knowledge', label: 'Base de savoir', mobileLabel: 'Savoir', icon: BookOpen },
];

export function Layout() {
  const { coach, isSuperAdmin, signOut } = useAuth();
  const { coaches, seeding } = useData();
  const pendingCoachesCount = coaches.filter((c) => c.status === 'pending').length;

  return (
    <div className="min-h-screen flex bg-[#F9FAFB] text-[#111827]">
      {/* Barre latérale Desktop */}
      <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 bg-white border-r border-gray-200 sticky top-0 h-screen">
        <div className="h-16 px-5 flex items-center gap-3 border-b border-gray-100">
          <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm">
            <Volleyball className="w-5 h-5" />
          </div>
          <div>
            <div className="font-bold text-base tracking-tight text-gray-900 leading-tight">
              MyVolley
            </div>
            <div className="text-[11px] font-medium text-gray-500">
              Espace Coachs Volleyball
            </div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          <div className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
            Coaching
          </div>
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}

          {isSuperAdmin && (
            <>
              <div className="px-3 pt-5 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                Administration
              </div>
              <NavLink
                to="/admin"
                className={({ isActive }) =>
                  `flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`
                }
              >
                <span className="flex items-center gap-3">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>Droits Superadmin</span>
                </span>
                {pendingCoachesCount > 0 && (
                  <span className="px-1.5 py-0.5 text-[11px] font-semibold rounded-full bg-amber-100 text-amber-800">
                    {pendingCoachesCount}
                  </span>
                )}
              </NavLink>
            </>
          )}
        </nav>

        {/* Profil Coach */}
        <div className="p-3 border-t border-gray-100">
          {seeding && (
            <div className="mb-2 px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 text-xs font-medium">
              Synchronisation des fiches volley…
            </div>
          )}
          <div className="flex items-center gap-2.5 px-2 py-2 rounded-lg bg-gray-50 border border-gray-100">
            {coach?.photoURL ? (
              <img
                src={coach.photoURL}
                alt={coach.displayName}
                className="w-8 h-8 rounded-full object-cover border border-gray-200"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">
                {(coach?.displayName || 'C').slice(0, 2).toUpperCase()}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-gray-900 truncate">
                {coach?.displayName}
              </div>
              <div className="text-[11px] text-gray-500">
                {isSuperAdmin ? 'Superadmin' : 'Coach'}
              </div>
            </div>
            <button
              onClick={signOut}
              title="Se déconnecter"
              className="p-1.5 rounded-md text-gray-400 hover:text-gray-700 hover:bg-gray-200/70 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Colonne principale */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 lg:pb-0">
        {/* Barre supérieure mobile */}
        <header className="lg:hidden sticky top-0 z-30 h-14 bg-white/95 backdrop-blur border-b border-gray-200 px-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center">
              <Volleyball className="w-4 h-4" />
            </div>
            <span className="font-bold text-sm text-gray-900">MyVolley</span>
          </div>
          <div className="flex items-center gap-2">
            {isSuperAdmin && (
              <NavLink
                to="/admin"
                className="px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-700"
              >
                Admin{pendingCoachesCount > 0 ? ` (${pendingCoachesCount})` : ''}
              </NavLink>
            )}
            <button
              onClick={signOut}
              className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100"
              title="Se déconnecter"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Navigation basse mobile */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-gray-200 px-1 py-1.5 grid grid-cols-6 gap-0.5">
        {NAV_ITEMS.slice(0, 6).map(({ to, mobileLabel, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center py-1 rounded-lg text-[10px] font-medium ${
                isActive ? 'text-blue-600 bg-blue-50/60' : 'text-gray-500'
              }`
            }
          >
            <Icon className="w-4 h-4 mb-0.5" />
            <span className="truncate">{mobileLabel}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
