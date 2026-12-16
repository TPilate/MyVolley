import React, { useState } from 'react';
import {
  CheckCircle2,
  Database,
  MailCheck,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserX,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { SUPERADMIN_EMAIL } from '../lib/firebase';
import { SEED_COUNTS } from '../lib/seedFirestore';
import {
  assistantCoachPermissions,
  fullPermissions,
  observerCoachPermissions,
} from '../lib/volleyball';
import type {
  AllowedCoachPreset,
  CoachPermissions,
  CoachProfile,
  CoachStatus,
} from '../types/models';

const PERM_GROUPS: Array<{
  module: keyof CoachPermissions;
  label: string;
  actions: Array<{ key: string; label: string }>;
}> = [
  {
    module: 'players',
    label: 'Joueurs',
    actions: [
      { key: 'create', label: 'Ajouter' },
      { key: 'edit', label: 'Modifier' },
      { key: 'editStats', label: 'Noter / Stats' },
      { key: 'delete', label: 'Supprimer' },
    ],
  },
  {
    module: 'sessions',
    label: 'Séances',
    actions: [
      { key: 'create', label: 'Créer' },
      { key: 'edit', label: 'Modifier' },
      { key: 'manageAttendance', label: 'Effectifs' },
      { key: 'delete', label: 'Supprimer' },
    ],
  },
  {
    module: 'trainings',
    label: 'Entraînements',
    actions: [
      { key: 'create', label: 'Créer' },
      { key: 'edit', label: 'Modifier' },
      { key: 'delete', label: 'Supprimer' },
    ],
  },
  {
    module: 'exercises',
    label: 'Exercices',
    actions: [
      { key: 'create', label: 'Créer' },
      { key: 'edit', label: 'Modifier' },
      { key: 'delete', label: 'Supprimer' },
    ],
  },
];

const PRESET_LABEL: Record<AllowedCoachPreset, string> = {
  head: 'Coach principal (Tout)',
  assistant: 'Coach adjoint (Sans suppression)',
  observer: 'Lecture seule / Notes',
};

const STATUS_LABEL: Record<CoachStatus, string> = {
  active: 'Actif',
  pending: 'En attente',
  disabled: 'Désactivé',
};

export function AdminPage() {
  const { isSuperAdmin, user } = useAuth();
  const {
    coaches,
    allowedCoaches,
    exercises,
    knowledgeArticles,
    courtScenes,
    trainingTemplates,
    seeding,
    seedDatabase,
    updateCoachAccess,
    addAllowedCoachEmail,
    removeAllowedCoachEmail,
  } = useData();

  const [savingUid, setSavingUid] = useState<string | null>(null);
  const [seedSuccess, setSeedSuccess] = useState<string | null>(null);

  const [newEmail, setNewEmail] = useState('');
  const [newNote, setNewNote] = useState('');
  const [newPreset, setNewPreset] = useState<AllowedCoachPreset>('assistant');
  const [allowBusy, setAllowBusy] = useState(false);
  const [allowError, setAllowError] = useState<string | null>(null);

  if (!isSuperAdmin) {
    return (
      <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center">
        <ShieldCheck className="w-10 h-10 text-gray-400 mx-auto mb-3" />
        <h2 className="text-lg font-bold text-gray-900">Accès Superadmin requis</h2>
        <p className="text-sm text-gray-500 mt-1">
          Seul un Superadmin peut gérer les emails autorisés et configurer les droits des coachs.
        </p>
      </div>
    );
  }

  const handleAddAllowedEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setAllowError('Veuillez saisir une adresse email Google valide.');
      return;
    }
    if (cleaned === SUPERADMIN_EMAIL.toLowerCase()) {
      setAllowError('L’email du Superadmin principal est toujours autorisé.');
      return;
    }
    setAllowBusy(true);
    setAllowError(null);
    try {
      await addAllowedCoachEmail(cleaned, newNote.trim(), newPreset);
      setNewEmail('');
      setNewNote('');
      setNewPreset('assistant');
    } catch (err) {
      setAllowError(err instanceof Error ? err.message : 'Erreur lors de l’ajout de l’email.');
    } finally {
      setAllowBusy(false);
    }
  };

  const handleRevokeEmail = async (email: string) => {
    if (
      !window.confirm(
        `Révoquer l’accès de ${email} ? Cette personne sera immédiatement bloquée sur MyVolley.`
      )
    ) {
      return;
    }
    setAllowBusy(true);
    try {
      await removeAllowedCoachEmail(email);
    } finally {
      setAllowBusy(false);
    }
  };

  const togglePermission = async (
    target: CoachProfile,
    module: keyof CoachPermissions,
    actionKey: string
  ) => {
    setSavingUid(target.uid);
    try {
      const next: CoachPermissions = {
        players: { ...target.permissions.players },
        sessions: { ...target.permissions.sessions },
        trainings: { ...target.permissions.trainings },
        exercises: { ...target.permissions.exercises },
      };
      const modObj = next[module] as Record<string, boolean>;
      modObj[actionKey] = !modObj[actionKey];
      await updateCoachAccess(target.uid, { permissions: next });
    } finally {
      setSavingUid(null);
    }
  };

  const applyPreset = async (target: CoachProfile, preset: AllowedCoachPreset) => {
    setSavingUid(target.uid);
    try {
      const permissions =
        preset === 'head'
          ? fullPermissions()
          : preset === 'assistant'
          ? assistantCoachPermissions()
          : observerCoachPermissions();
      const targetEmail = (target.email || '').trim().toLowerCase();
      if (
        targetEmail &&
        targetEmail !== SUPERADMIN_EMAIL.toLowerCase() &&
        !allowedCoaches.some((a) => a.email === targetEmail)
      ) {
        await addAllowedCoachEmail(targetEmail, target.displayName, preset);
      }
      await updateCoachAccess(target.uid, { status: 'active', permissions });
    } finally {
      setSavingUid(null);
    }
  };

  const handleSeed = async () => {
    setSeedSuccess(null);
    await seedDatabase();
    setSeedSuccess(
      `${SEED_COUNTS.exercises} exercices, ${SEED_COUNTS.knowledgeArticles} guides, ${SEED_COUNTS.courtScenes} schémas terrain et ${SEED_COUNTS.trainingTemplates} modèles de 105 min synchronisés en français dans Firestore.`
    );
  };

  const sortedCoaches = [...coaches].sort((a, b) => {
    if (a.status === 'pending' && b.status !== 'pending') return -1;
    if (b.status === 'pending' && a.status !== 'pending') return 1;
    return a.displayName.localeCompare(b.displayName);
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Superadmin — Accès & Droits Coachs</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Contrôlez exactement quels emails Google peuvent se connecter, réglez les permissions de
          chaque coach (vérifiées côté Firestore) et synchronisez la base de connaissances.
        </p>
      </div>

      {/* 1. Liste blanche stricte d'emails */}
      <div className="bg-white border border-gray-200 rounded-2xl p-5 space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <MailCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-bold text-gray-900 text-sm">
              Emails autorisés (Liste blanche de connexion)
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              <strong>Seuls</strong> les emails présents ci-dessous peuvent se connecter à MyVolley.
              Tout autre compte Google est rejeté par les règles Firestore et déconnecté
              immédiatement.
            </p>
          </div>
        </div>

        <form onSubmit={handleAddAllowedEmail} className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
          <input
            type="email"
            required
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            placeholder="coach.nom@gmail.com"
            className="md:col-span-4 rounded-xl border border-gray-200 px-3 py-2 text-sm"
          />
          <input
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            maxLength={100}
            placeholder="Nom du coach / note (optionnel)"
            className="md:col-span-3 rounded-xl border border-gray-200 px-3 py-2 text-sm"
          />
          <select
            value={newPreset}
            onChange={(e) => setNewPreset(e.target.value as AllowedCoachPreset)}
            className="md:col-span-3 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700"
          >
            <option value="assistant">Coach adjoint (Sans suppression)</option>
            <option value="head">Coach principal (Tous droits)</option>
            <option value="observer">Lecture seule / Notes</option>
          </select>
          <button
            type="submit"
            disabled={allowBusy}
            className="md:col-span-2 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Autoriser
          </button>
        </form>

        {allowError && (
          <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
            {allowError}
          </div>
        )}

        <div className="divide-y divide-gray-100 border border-gray-100 rounded-xl overflow-hidden">
          <div className="px-4 py-2.5 bg-blue-50/40 flex items-center justify-between gap-3 text-xs">
            <div className="min-w-0">
              <span className="font-bold text-gray-900">{SUPERADMIN_EMAIL}</span>
              <span className="ml-2 text-gray-500">Superadmin principal</span>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[10px] font-bold uppercase shrink-0">
              Toujours autorisé
            </span>
          </div>

          {allowedCoaches.length === 0 ? (
            <div className="px-4 py-4 text-xs text-gray-400 text-center bg-gray-50/40">
              Aucun autre email ajouté pour l’instant — seul votre compte ({SUPERADMIN_EMAIL}) peut
              se connecter.
            </div>
          ) : (
            allowedCoaches.map((ac) => {
              const matchedCoach = coaches.find(
                (c) => (c.email || '').toLowerCase() === ac.email.toLowerCase()
              );
              return (
                <div
                  key={ac.email}
                  className="px-4 py-2.5 bg-white flex flex-wrap items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-gray-900">{ac.email}</span>
                      {ac.note && <span className="text-gray-500">· {ac.note}</span>}
                      <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-700 text-[10px] font-semibold">
                        {PRESET_LABEL[ac.defaultPreset]}
                      </span>
                      {matchedCoach ? (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                          Connecté ({matchedCoach.displayName})
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 text-[10px] font-semibold">
                          Invité
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => handleRevokeEmail(ac.email)}
                    disabled={allowBusy}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-[11px] font-semibold cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Révoquer
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* 2. Base de connaissances volley */}
      <div className="bg-white border border-gray-200 rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900 text-sm">
              Base de connaissances Volleyball (extraite des PDF de{' '}
              <code className="text-xs bg-gray-100 px-1.5 py-0.5 rounded">docs/</code>)
            </h2>
            <p className="text-xs text-gray-500 mt-1">
              Dans Firestore : <strong>{exercises.length}</strong> exercices ·{' '}
              <strong>{knowledgeArticles.length}</strong> guides coaching ·{' '}
              <strong>{courtScenes.length}</strong> schémas terrain ·{' '}
              <strong>{trainingTemplates.length}</strong> modèles 105 min
            </p>
            {seedSuccess && (
              <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{seedSuccess}</span>
              </div>
            )}
          </div>
        </div>
        <button
          onClick={handleSeed}
          disabled={seeding}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-semibold transition-colors cursor-pointer shrink-0"
        >
          <RefreshCw className={`w-4 h-4 ${seeding ? 'animate-spin' : ''}`} />
          <span>
            {seeding
              ? 'Synchronisation…'
              : `Synchroniser les ${SEED_COUNTS.total} fiches (FR)`}
          </span>
        </button>
      </div>

      {/* 3. Matrice de droits par coach */}
      <div className="space-y-4">
        <div className="text-xs font-bold uppercase tracking-wider text-gray-400 px-1">
          Coachs inscrits & droits détaillés ({sortedCoaches.length})
        </div>
        {sortedCoaches.map((c) => {
          const isSelf = c.uid === user?.uid;
          const isBusy = savingUid === c.uid;
          return (
            <div
              key={c.uid}
              className={`bg-white border rounded-2xl p-5 transition-opacity ${
                c.status === 'pending'
                  ? 'border-amber-300 ring-1 ring-amber-200'
                  : 'border-gray-200'
              } ${isBusy ? 'opacity-70' : ''}`}
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  {c.photoURL ? (
                    <img
                      src={c.photoURL}
                      alt={c.displayName}
                      className="w-10 h-10 rounded-full object-cover border border-gray-200"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center">
                      {c.displayName.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-gray-900 text-sm">
                        {c.displayName}
                      </span>
                      {isSelf && (
                        <span className="px-2 py-0.5 text-[10px] font-semibold uppercase rounded-full bg-blue-50 text-blue-700">
                          Vous
                        </span>
                      )}
                      <span
                        className={`px-2 py-0.5 text-[10px] font-semibold uppercase rounded-full ${
                          c.status === 'active'
                            ? 'bg-emerald-50 text-emerald-700'
                            : c.status === 'pending'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-red-50 text-red-700'
                        }`}
                      >
                        {STATUS_LABEL[c.status]}
                      </span>
                      <span className="px-2 py-0.5 text-[10px] font-semibold uppercase rounded-full bg-gray-100 text-gray-700">
                        {c.role === 'superadmin' ? 'Superadmin' : 'Coach'}
                      </span>
                    </div>
                    <div className="text-xs text-gray-500 mt-0.5">{c.email || c.uid}</div>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {c.status !== 'active' && (
                    <button
                      onClick={() => applyPreset(c, 'assistant')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                      Réactiver le coach
                    </button>
                  )}
                  {!isSelf && c.status === 'active' && (
                    <>
                      <button
                        onClick={() => applyPreset(c, 'head')}
                        className="px-2.5 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-medium cursor-pointer"
                      >
                        Profil : Principal
                      </button>
                      <button
                        onClick={() => applyPreset(c, 'assistant')}
                        className="px-2.5 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-medium cursor-pointer"
                      >
                        Profil : Adjoint
                      </button>
                      <button
                        onClick={() => applyPreset(c, 'observer')}
                        className="px-2.5 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-medium cursor-pointer"
                      >
                        Profil : Lecture seule
                      </button>
                      <button
                        onClick={() =>
                          updateCoachAccess(c.uid, {
                            role: c.role === 'superadmin' ? 'coach' : 'superadmin',
                            permissions:
                              c.role === 'superadmin'
                                ? assistantCoachPermissions()
                                : fullPermissions(),
                          })
                        }
                        className="px-2.5 py-1.5 rounded-lg border border-blue-200 text-blue-700 hover:bg-blue-50 text-xs font-medium cursor-pointer"
                      >
                        {c.role === 'superadmin' ? 'Passer en Coach' : 'Nommer Superadmin'}
                      </button>
                      <button
                        onClick={() => updateCoachAccess(c.uid, { status: 'disabled' })}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-xs font-medium cursor-pointer"
                      >
                        <UserX className="w-3.5 h-3.5" />
                        Désactiver
                      </button>
                    </>
                  )}
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
                {PERM_GROUPS.map((group) => (
                  <div
                    key={group.module}
                    className="rounded-xl bg-gray-50 border border-gray-100 p-3"
                  >
                    <div className="text-xs font-semibold text-gray-700 mb-2">
                      {group.label}
                    </div>
                    <div className="space-y-1.5">
                      {group.actions.map((act) => {
                        const modPerms = c.permissions?.[group.module] as
                          | Record<string, boolean>
                          | undefined;
                        const checked = c.role === 'superadmin' || Boolean(modPerms?.[act.key]);
                        return (
                          <label
                            key={act.key}
                            className={`flex items-center justify-between text-xs ${
                              c.role === 'superadmin'
                                ? 'text-gray-400 cursor-not-allowed'
                                : 'text-gray-700 cursor-pointer'
                            }`}
                          >
                            <span>{act.label}</span>
                            <input
                              type="checkbox"
                              checked={checked}
                              disabled={c.role === 'superadmin' || isBusy}
                              onChange={() => togglePermission(c, group.module, act.key)}
                              className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            />
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
