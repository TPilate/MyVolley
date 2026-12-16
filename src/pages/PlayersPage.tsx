import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { collection, getDocs, orderBy, query } from 'firebase/firestore';
import {
  ArrowUpDown,
  BookOpen,
  History,
  LayoutGrid,
  Plus,
  Search,
  Table as TableIcon,
  Trash2,
  X,
} from 'lucide-react';
import { PlayerCard } from '../components/PlayerCard';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { db } from '../lib/firebase';
import {
  computeFocusAreas,
  computeOverallGrade,
  formatRelativeDate,
  POSITION_LABELS,
  SECTION_META,
  SECTION_TIERS,
  SKILL_KEYS,
  SKILL_META,
} from '../lib/volleyball';
import type {
  Player,
  PlayerPosition,
  PlayerStats,
  SectionTier,
  SkillKey,
  StatSnapshot,
} from '../types/models';

const POSITIONS: PlayerPosition[] = [
  'all-round',
  'outside',
  'middle',
  'setter',
  'opposite',
  'libero',
];

const DEFAULT_STATS: PlayerStats = {
  spike: 55,
  pass: 55,
  serve: 55,
  set: 50,
  block: 50,
  defense: 55,
};

export function PlayersPage() {
  const { can } = useAuth();
  const { players, sessions, savePlayer, deletePlayer } = useData();

  const [search, setSearch] = useState('');
  const [sectionFilter, setSectionFilter] = useState<'all' | SectionTier>('all');
  const [sortBy, setSortBy] = useState<'ovr' | 'name' | 'lastPlayed' | SkillKey>('ovr');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState<Player | null>(null);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [defaultSection, setDefaultSection] = useState<SectionTier>('bronze');
  const [preferredPosition, setPreferredPosition] = useState<PlayerPosition>('all-round');
  const [stats, setStats] = useState<PlayerStats>(DEFAULT_STATS);
  const [coachGradeOverride, setCoachGradeOverride] = useState<string>('');
  const [coachSummaryNote, setCoachSummaryNote] = useState('');
  const [recordSnapshot, setRecordSnapshot] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [statHistory, setStatHistory] = useState<StatSnapshot[]>([]);

  const canCreate = can('players', 'create');
  const canEdit = can('players', 'edit');
  const canEditStats = can('players', 'editStats');
  const canDelete = can('players', 'delete');

  useEffect(() => {
    if (!editingPlayer) {
      setStatHistory([]);
      return;
    }
    const q = query(
      collection(db, 'players', editingPlayer.id, 'statHistory'),
      orderBy('date', 'desc')
    );
    getDocs(q)
      .then((snap) => {
        setStatHistory(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<StatSnapshot, 'id'>) }))
        );
      })
      .catch(() => setStatHistory([]));
  }, [editingPlayer]);

  const openCreateModal = () => {
    setEditingPlayer(null);
    setFirstName('');
    setLastName('');
    setDefaultSection('bronze');
    setPreferredPosition('all-round');
    setStats({ ...DEFAULT_STATS });
    setCoachGradeOverride('');
    setCoachSummaryNote('');
    setRecordSnapshot(true);
    setFormError(null);
    setModalOpen(true);
  };

  const openPlayerModal = (p: Player) => {
    setEditingPlayer(p);
    setFirstName(p.firstName);
    setLastName(p.lastName);
    setDefaultSection(p.defaultSection);
    setPreferredPosition(p.preferredPosition || 'all-round');
    setStats({ ...p.stats });
    setCoachGradeOverride(p.coachGradeOverride ? String(p.coachGradeOverride) : '');
    setCoachSummaryNote(p.coachSummaryNote || '');
    setRecordSnapshot(false);
    setFormError(null);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim()) {
      setFormError('Le prénom et le nom sont tous les deux obligatoires.');
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      const parsedOverride =
        coachGradeOverride.trim() === '' ? null : Number(coachGradeOverride);
      await savePlayer(
        {
          id: editingPlayer?.id,
          firstName,
          lastName,
          defaultSection,
          preferredPosition,
          stats,
          coachGradeOverride:
            parsedOverride !== null && Number.isFinite(parsedOverride)
              ? Math.max(1, Math.min(99, Math.round(parsedOverride)))
              : null,
          lastPlayedAt: editingPlayer?.lastPlayedAt ?? null,
          lastSectionPlayed: editingPlayer?.lastSectionPlayed ?? null,
          attendanceCount: editingPlayer?.attendanceCount ?? 0,
          coachSummaryNote,
        },
        recordSnapshot
      );
      setModalOpen(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Erreur lors de la sauvegarde du joueur.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!editingPlayer || !canDelete) return;
    if (!window.confirm(`Supprimer ${editingPlayer.firstName} ${editingPlayer.lastName} ?`)) return;
    setSaving(true);
    try {
      await deletePlayer(editingPlayer.id);
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const filteredPlayers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return players
      .filter((p) => {
        if (sectionFilter !== 'all' && p.defaultSection !== sectionFilter) return false;
        if (!q) return true;
        return `${p.firstName} ${p.lastName} ${POSITION_LABELS[p.preferredPosition] || p.preferredPosition}`
          .toLowerCase()
          .includes(q);
      })
      .sort((a, b) => {
        if (sortBy === 'ovr') return b.overallGrade - a.overallGrade;
        if (sortBy === 'name')
          return `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`);
        if (sortBy === 'lastPlayed')
          return (b.lastPlayedAt || '').localeCompare(a.lastPlayedAt || '');
        return b.stats[sortBy] - a.stats[sortBy];
      });
  }, [players, search, sectionFilter, sortBy]);

  const liveOvr = computeOverallGrade(
    stats,
    coachGradeOverride.trim() ? Number(coachGradeOverride) : null
  );
  const liveFocus = computeFocusAreas(stats);

  const playerSessions = useMemo(() => {
    if (!editingPlayer) return [];
    return sessions
      .map((s) => {
        const tier = SECTION_TIERS.find((t) => s.sections[t].playerIds.includes(editingPlayer.id));
        return tier ? { date: s.date, tier, coach: s.sections[tier].coachName } : null;
      })
      .filter(Boolean) as Array<{ date: string; tier: SectionTier; coach: string }>;
  }, [editingPlayer, sessions]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Joueurs & Cartes de stats</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Suivez les prénoms/noms, niveaux, statistiques façon jeu vidéo, axes à travailler et
            dernière présence en séance.
          </p>
        </div>
        {canCreate && (
          <button
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Ajouter un joueur
          </button>
        )}
      </div>

      {/* Barre de filtres */}
      <div className="bg-white border border-gray-200 rounded-2xl p-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="inline-flex rounded-xl bg-gray-100 p-1">
            {(['all', 'bronze', 'silver', 'or'] as const).map((tier) => (
              <button
                key={tier}
                onClick={() => setSectionFilter(tier)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  sectionFilter === tier
                    ? 'bg-gray-900 text-white shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {tier === 'all' ? `Tous (${players.length})` : SECTION_META[tier].label}
              </button>
            ))}
          </div>

          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher un prénom ou un nom…"
              className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <ArrowUpDown className="w-3.5 h-3.5" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="rounded-xl border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-700"
            >
              <option value="ovr">Tri : Note globale</option>
              <option value="name">Tri : Nom (A–Z)</option>
              <option value="lastPlayed">Tri : Dernière séance</option>
              {SKILL_KEYS.map((k) => (
                <option key={k} value={k}>
                  Tri : {SKILL_META[k].label}
                </option>
              ))}
            </select>
          </div>

          <div className="inline-flex rounded-xl border border-gray-200 p-0.5 bg-gray-50">
            <button
              onClick={() => setViewMode('cards')}
              className={`p-1.5 rounded-lg cursor-pointer ${
                viewMode === 'cards' ? 'bg-white text-blue-600 shadow-xs' : 'text-gray-500'
              }`}
              title="Vue cartes"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg cursor-pointer ${
                viewMode === 'table' ? 'bg-white text-blue-600 shadow-xs' : 'text-gray-500'
              }`}
              title="Vue tableau comparatif"
            >
              <TableIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Liste vide / Cartes / Tableau */}
      {filteredPlayers.length === 0 ? (
        <div className="bg-white border border-dashed border-gray-300 rounded-2xl p-12 text-center">
          <p className="text-sm font-medium text-gray-700">
            Aucun joueur ne correspond à votre filtre.
          </p>
          {canCreate && players.length === 0 && (
            <button
              onClick={openCreateModal}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Créer la première carte joueur
            </button>
          )}
        </div>
      ) : viewMode === 'cards' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredPlayers.map((p) => (
            <PlayerCard key={p.id} player={p} onClick={() => openPlayerModal(p)} />
          ))}
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-2xl overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 border-b border-gray-200 text-gray-500 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-4 py-3 font-semibold">Joueur</th>
                <th className="px-3 py-3 font-semibold">Section</th>
                <th className="px-3 py-3 font-semibold text-center">NOTE</th>
                {SKILL_KEYS.map((k) => (
                  <th key={k} className="px-2.5 py-3 font-semibold text-center">
                    {SKILL_META[k].short}
                  </th>
                ))}
                <th className="px-3 py-3 font-semibold">À travailler</th>
                <th className="px-4 py-3 font-semibold text-right">Dernière séance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredPlayers.map((p) => {
                const meta = SECTION_META[p.defaultSection];
                return (
                  <tr
                    key={p.id}
                    onClick={() => openPlayerModal(p)}
                    className="hover:bg-blue-50/40 cursor-pointer transition-colors"
                  >
                    <td className="px-4 py-3">
                      <span className="font-semibold text-gray-900 text-sm">
                        {p.firstName} {p.lastName}
                      </span>
                      <span className="ml-2 text-[10px] uppercase text-gray-400 font-semibold">
                        {POSITION_LABELS[p.preferredPosition] || p.preferredPosition}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${meta.badgeBg} ${meta.badgeText}`}
                      >
                        {meta.label}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-center">
                      <span className="font-display-num text-base font-bold text-gray-900">
                        {p.overallGrade}
                      </span>
                    </td>
                    {SKILL_KEYS.map((k) => {
                      const v = p.stats[k];
                      return (
                        <td
                          key={k}
                          className={`px-2.5 py-3 text-center tabular-nums font-semibold ${
                            v >= 80
                              ? 'text-emerald-600'
                              : v < 50
                              ? 'text-amber-600'
                              : 'text-gray-700'
                          }`}
                        >
                          {v}
                        </td>
                      );
                    })}
                    <td className="px-3 py-3 text-amber-700 font-medium">
                      {p.focusAreas.map((f) => SKILL_META[f].label).join(', ')}
                    </td>
                    <td className="px-4 py-3 text-right text-gray-500">
                      {formatRelativeDate(p.lastPlayedAt)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Modale Création / Édition Joueur */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-gray-200 w-full max-w-4xl max-h-[92vh] overflow-y-auto shadow-xl">
            <div className="sticky top-0 z-10 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  {editingPlayer
                    ? `${editingPlayer.firstName} ${editingPlayer.lastName}`
                    : 'Nouvelle carte joueur'}
                </h2>
                <p className="text-xs text-gray-500">
                  Notez chaque compétence (0–100) pour calculer la note globale et identifier les
                  priorités de travail.
                </p>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Aperçu carte + liens base de savoir */}
              <div className="lg:col-span-5 space-y-4">
                <PlayerCard
                  player={{
                    id: editingPlayer?.id || 'preview',
                    firstName: firstName || 'Prénom',
                    lastName: lastName || 'Nom',
                    defaultSection,
                    preferredPosition,
                    stats,
                    overallGrade: liveOvr,
                    focusAreas: liveFocus,
                    lastPlayedAt: editingPlayer?.lastPlayedAt ?? null,
                    lastSectionPlayed: editingPlayer?.lastSectionPlayed ?? null,
                    attendanceCount: editingPlayer?.attendanceCount ?? 0,
                    coachSummaryNote,
                    createdBy: '',
                    createdAt: '',
                    updatedAt: '',
                  }}
                />

                <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5">
                  <div className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Axes de coaching recommandés</span>
                  </div>
                  <p className="text-xs text-amber-800 mt-1">
                    Points à renforcer :{' '}
                    <strong>{liveFocus.map((s) => SKILL_META[s].label).join(' & ')}</strong>.
                    Accédez aux repères et corrections issus de vos livres :
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {liveFocus.map((sk) => (
                      <Link
                        key={sk}
                        to={`/knowledge?skill=${sk}`}
                        className="px-2.5 py-1 rounded-lg bg-white border border-amber-300 text-amber-900 text-xs font-semibold hover:bg-amber-100"
                      >
                        Repères {SKILL_META[sk].label} →
                      </Link>
                    ))}
                  </div>
                </div>

                {editingPlayer && (
                  <div className="rounded-xl border border-gray-200 p-3.5 space-y-2">
                    <div className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
                      <History className="w-3.5 h-3.5 text-blue-600" />
                      <span>
                        Séances jouées ({playerSessions.length}) · Suivi stats ({statHistory.length})
                      </span>
                    </div>
                    {playerSessions.length > 0 ? (
                      <div className="space-y-1 max-h-28 overflow-y-auto">
                        {playerSessions.slice(0, 6).map((ps, idx) => (
                          <div
                            key={`${ps.date}-${idx}`}
                            className="flex items-center justify-between text-xs text-gray-600"
                          >
                            <span>{ps.date}</span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${SECTION_META[ps.tier].badgeBg} ${SECTION_META[ps.tier].badgeText}`}
                            >
                              {SECTION_META[ps.tier].label}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-gray-400">Aucune séance enregistrée.</p>
                    )}
                    {statHistory.length > 0 && (
                      <div className="pt-2 border-t border-gray-100 space-y-1 max-h-24 overflow-y-auto">
                        {statHistory.slice(0, 4).map((sh) => (
                          <div
                            key={sh.id}
                            className="flex items-center justify-between text-[11px] text-gray-500"
                          >
                            <span>{sh.date.slice(0, 10)}</span>
                            <span className="font-semibold text-gray-800">
                              Note {sh.overallGrade} · ATT {sh.stats.spike} / RÉC {sh.stats.pass}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Formulaire + Curseurs de statistiques */}
              <div className="lg:col-span-7 space-y-4">
                {formError && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                    {formError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Prénom *
                    </label>
                    <input
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      disabled={Boolean(editingPlayer) && !canEdit}
                      required
                      maxLength={80}
                      className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm disabled:bg-gray-50"
                      placeholder="ex. Lucas"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Nom *
                    </label>
                    <input
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      disabled={Boolean(editingPlayer) && !canEdit}
                      required
                      maxLength={80}
                      className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm disabled:bg-gray-50"
                      placeholder="ex. Martin"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Section par défaut
                    </label>
                    <select
                      value={defaultSection}
                      onChange={(e) => setDefaultSection(e.target.value as SectionTier)}
                      disabled={Boolean(editingPlayer) && !canEdit}
                      className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm bg-white disabled:bg-gray-50"
                    >
                      {SECTION_TIERS.map((t) => (
                        <option key={t} value={t}>
                          {SECTION_META[t].label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Poste préféré
                    </label>
                    <select
                      value={preferredPosition}
                      onChange={(e) => setPreferredPosition(e.target.value as PlayerPosition)}
                      disabled={Boolean(editingPlayer) && !canEdit}
                      className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm bg-white disabled:bg-gray-50"
                    >
                      {POSITIONS.map((pos) => (
                        <option key={pos} value={pos}>
                          {POSITION_LABELS[pos]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Note manuelle (optionnel)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={99}
                      value={coachGradeOverride}
                      onChange={(e) => setCoachGradeOverride(e.target.value)}
                      disabled={Boolean(editingPlayer) && !canEditStats}
                      placeholder={`Auto (${computeOverallGrade(stats)})`}
                      className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm disabled:bg-gray-50"
                    />
                  </div>
                </div>

                <div className="rounded-xl bg-gray-50 border border-gray-200 p-4 space-y-3">
                  <div className="flex items-center justify-between flex-wrap gap-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-gray-600">
                      Statistiques façon jeu vidéo (0–100)
                    </span>
                    <span className="text-xs text-gray-500">
                      Bronze 35–59 · Silver 60–79 · Or 80–99
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-3">
                    {SKILL_KEYS.map((k) => (
                      <div key={k}>
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="font-semibold text-gray-700">
                            {SKILL_META[k].label}
                          </span>
                          <span className="font-display-num text-base font-bold text-gray-900">
                            {stats[k]}
                          </span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={stats[k]}
                          disabled={Boolean(editingPlayer) && !canEditStats}
                          onChange={(e) =>
                            setStats((prev) => ({ ...prev, [k]: Number(e.target.value) }))
                          }
                          className="w-full accent-blue-600 cursor-pointer"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Note technique du coach
                  </label>
                  <textarea
                    rows={2}
                    value={coachSummaryNote}
                    onChange={(e) => setCoachSummaryNote(e.target.value)}
                    disabled={Boolean(editingPlayer) && !canEdit && !canEditStats}
                    maxLength={500}
                    placeholder="Points forts, prêt pour monter en Or, repère technique principal…"
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm disabled:bg-gray-50"
                  />
                </div>

                {(canEditStats || !editingPlayer) && (
                  <label className="flex items-center gap-2 text-xs text-gray-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={recordSnapshot}
                      onChange={(e) => setRecordSnapshot(e.target.checked)}
                      className="w-4 h-4 rounded border-gray-300 text-blue-600"
                    />
                    <span>Enregistrer un point d’évolution dans l’historique du joueur</span>
                  </label>
                )}

                <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-3">
                  {editingPlayer && canDelete ? (
                    <button
                      type="button"
                      onClick={handleDelete}
                      disabled={saving}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Supprimer le joueur
                    </button>
                  ) : (
                    <div />
                  )}

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setModalOpen(false)}
                      className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
                    >
                      Fermer
                    </button>
                    {(!editingPlayer ? canCreate : canEdit || canEditStats) && (
                      <button
                        type="submit"
                        disabled={saving}
                        className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
                      >
                        {saving
                          ? 'Enregistrement…'
                          : editingPlayer
                          ? 'Enregistrer'
                          : 'Créer le joueur'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
