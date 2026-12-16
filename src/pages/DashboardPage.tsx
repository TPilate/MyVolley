import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  ClipboardList,
  Compass,
  Dumbbell,
  Plus,
  Users,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import {
  formatRelativeDate,
  getSessionTotalPlayers,
  MAX_PLAYERS_PER_SECTION,
  MAX_PLAYERS_PER_SESSION,
  SECTION_META,
  SECTION_TIERS,
  SKILL_META,
} from '../lib/volleyball';

export function DashboardPage() {
  const { coach, can } = useAuth();
  const { players, sessions, trainings, exercises, knowledgeArticles } = useData();

  const todayIso = new Date().toISOString().slice(0, 10);
  const upcomingSession =
    [...sessions]
      .filter((s) => s.date >= todayIso)
      .sort((a, b) => a.date.localeCompare(b.date))[0] || sessions[0] || null;

  const latestTrainingBySection = SECTION_TIERS.map((tier) => {
    const t = trainings.find((tr) => tr.section === tier) || null;
    return { tier, training: t };
  });

  const topPlayers = [...players].sort((a, b) => b.overallGrade - a.overallGrade).slice(0, 5);

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Bonjour, {coach?.displayName?.split(' ')[0]}
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Séances du soir de <strong className="text-gray-700">19h00 à 20h45</strong> · Max{' '}
            <strong className="text-gray-700">36 joueurs</strong> répartis en Bronze, Silver et Or
            (12 par section).
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {can('sessions', 'create') && (
            <Link
              to="/sessions"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-colors"
            >
              <Plus className="w-4 h-4" />
              Gérer les séances
            </Link>
          )}
          <Link
            to="/trainings"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-gray-200 hover:bg-gray-50 text-gray-800 text-xs font-semibold transition-colors"
          >
            <ClipboardList className="w-4 h-4 text-blue-600" />
            Créer un entraînement
          </Link>
          <Link
            to="/court"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-gray-200 hover:bg-gray-50 text-gray-800 text-xs font-semibold transition-colors"
          >
            <Compass className="w-4 h-4 text-amber-600" />
            Simulateur terrain
          </Link>
        </div>
      </div>

      {/* Bandeau KPI */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          to="/players"
          className="bg-white border border-gray-200 rounded-2xl p-4 hover:border-blue-300 transition-colors"
        >
          <div className="flex items-center justify-between text-gray-400">
            <span className="text-xs font-medium text-gray-500">Joueurs enregistrés</span>
            <Users className="w-4 h-4 text-blue-600" />
          </div>
          <div className="mt-2 font-display-num text-3xl font-bold text-gray-900">
            {players.length}
          </div>
          <div className="mt-1 text-[11px] text-gray-500">
            {players.filter((p) => p.defaultSection === 'bronze').length} Bronze ·{' '}
            {players.filter((p) => p.defaultSection === 'silver').length} Silver ·{' '}
            {players.filter((p) => p.defaultSection === 'or').length} Or
          </div>
        </Link>

        <Link
          to="/sessions"
          className="bg-white border border-gray-200 rounded-2xl p-4 hover:border-blue-300 transition-colors"
        >
          <div className="flex items-center justify-between text-gray-400">
            <span className="text-xs font-medium text-gray-500">Séances planifiées</span>
            <CalendarClock className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 font-display-num text-3xl font-bold text-gray-900">
            {sessions.length}
          </div>
          <div className="mt-1 text-[11px] text-gray-500">
            {upcomingSession
              ? `Prochaine : ${upcomingSession.date} (${getSessionTotalPlayers(upcomingSession)}/${MAX_PLAYERS_PER_SESSION})`
              : 'Aucune séance planifiée'}
          </div>
        </Link>

        <Link
          to="/exercises"
          className="bg-white border border-gray-200 rounded-2xl p-4 hover:border-blue-300 transition-colors"
        >
          <div className="flex items-center justify-between text-gray-400">
            <span className="text-xs font-medium text-gray-500">Catalogue d’exercices</span>
            <Dumbbell className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="mt-2 font-display-num text-3xl font-bold text-gray-900">
            {exercises.length}
          </div>
          <div className="mt-1 text-[11px] text-gray-500">
            Fiches complètes avec schémas terrain
          </div>
        </Link>

        <Link
          to="/knowledge"
          className="bg-white border border-gray-200 rounded-2xl p-4 hover:border-blue-300 transition-colors"
        >
          <div className="flex items-center justify-between text-gray-400">
            <span className="text-xs font-medium text-gray-500">Base de connaissances</span>
            <BookOpen className="w-4 h-4 text-amber-600" />
          </div>
          <div className="mt-2 font-display-num text-3xl font-bold text-gray-900">
            {knowledgeArticles.length}
          </div>
          <div className="mt-1 text-[11px] text-gray-500">
            Extraits de vos 10 livres de volley
          </div>
        </Link>
      </div>

      {/* Aperçu de la prochaine séance */}
      <div className="bg-white border border-gray-200 rounded-2xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base font-bold text-gray-900">
              {upcomingSession
                ? `Séance à la une · ${upcomingSession.date} (${upcomingSession.startTime}–${upcomingSession.endTime})`
                : 'Prochaine séance du soir (19h00–20h45)'}
            </h2>
            <p className="text-xs text-gray-500">
              Répartition des coachs et remplissage en direct sur les 3 sections (12 joueurs max par
              section).
            </p>
          </div>
          <Link
            to="/sessions"
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
          >
            <span>Ouvrir le tableau des séances</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {upcomingSession ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {SECTION_TIERS.map((tier) => {
              const slot = upcomingSession.sections[tier];
              const meta = SECTION_META[tier];
              const count = slot.playerIds.length;
              const pct = Math.min(100, Math.round((count / MAX_PLAYERS_PER_SECTION) * 100));
              const linkedTraining = trainings.find((t) => t.id === slot.trainingId);
              return (
                <div
                  key={tier}
                  className="rounded-xl border border-gray-200 bg-gray-50/70 p-4 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${meta.badgeBg} ${meta.badgeText}`}
                      >
                        {meta.label}
                      </span>
                      <span className="font-display-num text-lg font-bold text-gray-900">
                        {count}/{MAX_PLAYERS_PER_SECTION}
                      </span>
                    </div>
                    <div className="mt-2.5 h-2 rounded-full bg-gray-200 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: count >= 12 ? '#EF4444' : meta.accentHex,
                        }}
                      />
                    </div>
                    <div className="mt-3 text-xs text-gray-600">
                      Coach :{' '}
                      <strong className="text-gray-900">
                        {slot.coachName || 'Non assigné'}
                      </strong>
                    </div>
                    <div className="mt-1 text-xs text-gray-500 truncate">
                      Entraînement :{' '}
                      <span className="text-gray-800 font-medium">
                        {linkedTraining ? linkedTraining.title : 'Aucun plan lié'}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-gray-200 p-6 text-center">
            <p className="text-sm text-gray-600">
              Aucune séance 19h00–20h45 pour l’instant. Créez votre première séance pour répartir
              les joueurs en Bronze, Silver et Or.
            </p>
            <Link
              to="/sessions"
              className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
            >
              <Plus className="w-4 h-4" />
              Créer la première séance
            </Link>
          </div>
        )}
      </div>

      {/* Grille inférieure : Relais entre coachs + Meilleurs joueurs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-gray-200 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-gray-900">
                Dernier entraînement par section (Relais coachs)
              </h2>
              <p className="text-xs text-gray-500">
                Vous changez de section cette semaine ? Consultez ce que chaque groupe a travaillé.
              </p>
            </div>
            <Link
              to="/trainings"
              className="text-xs font-semibold text-blue-600 hover:underline"
            >
              Tous les plans
            </Link>
          </div>

          <div className="space-y-3">
            {latestTrainingBySection.map(({ tier, training }) => {
              const meta = SECTION_META[tier];
              return (
                <div
                  key={tier}
                  className="p-3.5 rounded-xl border border-gray-100 bg-gray-50/70"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${meta.badgeBg} ${meta.badgeText}`}
                    >
                      {meta.label}
                    </span>
                    <span className="text-[11px] text-gray-500">
                      {training
                        ? `${training.date} · Coach ${training.coachName}`
                        : 'Aucun entraînement enregistré'}
                    </span>
                  </div>
                  {training ? (
                    <div className="mt-2">
                      <div className="text-sm font-semibold text-gray-900">{training.title}</div>
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {training.focusSkills.map((sk) => (
                          <span
                            key={sk}
                            className="px-2 py-0.5 rounded-md bg-white border border-gray-200 text-[11px] font-medium text-gray-700"
                          >
                            {SKILL_META[sk]?.label || sk}
                          </span>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="mt-2 text-xs text-gray-400">
                      Préparez un entraînement {meta.label} à partir des modèles de 105 min.
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-gray-900">Joueurs les mieux notés</h2>
              <p className="text-xs text-gray-500">
                Classés par note globale avec détection automatique des axes de progression.
              </p>
            </div>
            <Link to="/players" className="text-xs font-semibold text-blue-600 hover:underline">
              Voir tous les joueurs
            </Link>
          </div>

          {topPlayers.length === 0 ? (
            <div className="rounded-xl border border-dashed border-gray-200 p-6 text-center">
              <p className="text-sm text-gray-500">
                Aucun joueur enregistré. Ajoutez vos joueurs pour générer leurs cartes de
                statistiques et les affecter aux séances.
              </p>
              <Link
                to="/players"
                className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gray-900 text-white text-xs font-semibold hover:bg-gray-800"
              >
                <Plus className="w-3.5 h-3.5" />
                Ajouter des joueurs
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {topPlayers.map((p) => {
                const meta = SECTION_META[p.defaultSection];
                return (
                  <Link
                    key={p.id}
                    to="/players"
                    className="py-2.5 flex items-center justify-between gap-3 hover:bg-gray-50/80 px-2 -mx-2 rounded-lg transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-slate-900 text-white font-display-num text-xl font-bold flex items-center justify-center shrink-0">
                        {p.overallGrade}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-gray-900 truncate">
                          {p.firstName} {p.lastName}
                        </div>
                        <div className="text-[11px] text-gray-500">
                          Dernière séance : {formatRelativeDate(p.lastPlayedAt)}
                          {p.lastSectionPlayed
                            ? ` (${SECTION_META[p.lastSectionPlayed].label})`
                            : ''}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${meta.badgeBg} ${meta.badgeText}`}
                      >
                        {meta.label}
                      </span>
                      {p.focusAreas[0] && (
                        <span className="hidden sm:inline px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-medium">
                          Focus : {SKILL_META[p.focusAreas[0]].label}
                        </span>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
