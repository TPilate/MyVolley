import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeftRight,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Plus,
  Search,
  Trash2,
  UserMinus,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import {
  assignPlayerToSectionImmutable,
  canAssignPlayerToSection,
  computeFocusAreas,
  computeSectionAverageStats,
  getSessionTotalPlayers,
  MAX_PLAYERS_PER_SECTION,
  MAX_PLAYERS_PER_SESSION,
  SECTION_META,
  SECTION_TIERS,
  SESSION_DEFAULT_END,
  SESSION_DEFAULT_START,
  SESSION_DURATION_MINUTES,
  SKILL_META,
} from '../lib/volleyball';
import type { Player, SectionTier, Session } from '../types/models';

export function SessionsPage() {
  const { user, can } = useAuth();
  const {
    sessions,
    players,
    coaches,
    trainings,
    saveSession,
    deleteSession,
    syncSessionAttendanceToPlayers,
  } = useData();

  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [newDate, setNewDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [newStart, setNewStart] = useState(SESSION_DEFAULT_START);
  const [newEnd, setNewEnd] = useState(SESSION_DEFAULT_END);

  // Quick-assign drawer (Mobbin Future Pro bottom-sheet / slide-over pattern)
  const [assignSection, setAssignSection] = useState<SectionTier | null>(null);
  const [poolSearch, setPoolSearch] = useState('');
  const [poolTierFilter, setPoolTierFilter] = useState<'all' | SectionTier>('all');
  const [toast, setToast] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const canCreate = can('sessions', 'create');
  const canEdit = can('sessions', 'edit');
  const canManageAttendance = can('sessions', 'manageAttendance');
  const canDelete = can('sessions', 'delete');

  const activeCoaches = coaches.filter((c) => c.status === 'active');

  const selectedSession: Session | null = useMemo(() => {
    if (sessions.length === 0) return null;
    return sessions.find((s) => s.id === selectedSessionId) || sessions[0];
  }, [sessions, selectedSessionId]);

  const playerMap = useMemo(() => {
    const m = new Map<string, Player>();
    players.forEach((p) => m.set(p.id, p));
    return m;
  }, [players]);

  const flashToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setBusy(true);
    try {
      const id = `sess_${newDate}_${Date.now().toString(36)}`;
      const now = new Date().toISOString();
      const session: Session = {
        id,
        date: newDate,
        startTime: newStart || SESSION_DEFAULT_START,
        endTime: newEnd || SESSION_DEFAULT_END,
        durationMinutes: SESSION_DURATION_MINUTES,
        maxPlayers: MAX_PLAYERS_PER_SESSION,
        status: 'planned',
        notes: '',
        sections: {
          bronze: { coachUid: '', coachName: '', maxPlayers: MAX_PLAYERS_PER_SECTION, playerIds: [], trainingId: null },
          silver: { coachUid: '', coachName: '', maxPlayers: MAX_PLAYERS_PER_SECTION, playerIds: [], trainingId: null },
          or: { coachUid: '', coachName: '', maxPlayers: MAX_PLAYERS_PER_SECTION, playerIds: [], trainingId: null },
        },
        createdBy: user.uid,
        createdAt: now,
        updatedAt: now,
      };
      await saveSession(session);
      setSelectedSessionId(id);
      setCreateOpen(false);
      flashToast(`Session created for ${newDate} (${session.startTime}–${session.endTime}).`);
    } finally {
      setBusy(false);
    }
  };

  const handleAssignPlayer = async (playerId: string, targetTier: SectionTier) => {
    if (!selectedSession || !canManageAttendance) return;
    const check = canAssignPlayerToSection(selectedSession, playerId, targetTier);
    if (!check.ok) {
      flashToast(check.reason || 'Cannot assign player.');
      return;
    }
    const updated = assignPlayerToSectionImmutable(selectedSession, playerId, targetTier);
    await saveSession(updated);
  };

  const handleRemovePlayer = async (playerId: string, tier: SectionTier) => {
    if (!selectedSession || !canManageAttendance) return;
    const updated: Session = {
      ...selectedSession,
      sections: {
        ...selectedSession.sections,
        [tier]: {
          ...selectedSession.sections[tier],
          playerIds: selectedSession.sections[tier].playerIds.filter((id) => id !== playerId),
        },
      },
    };
    await saveSession(updated);
  };

  const handleCoachChange = async (tier: SectionTier, coachUid: string) => {
    if (!selectedSession || !canEdit) return;
    const found = activeCoaches.find((c) => c.uid === coachUid);
    const updated: Session = {
      ...selectedSession,
      sections: {
        ...selectedSession.sections,
        [tier]: {
          ...selectedSession.sections[tier],
          coachUid,
          coachName: found?.displayName || '',
        },
      },
    };
    await saveSession(updated);
  };

  const handleTrainingChange = async (tier: SectionTier, trainingId: string) => {
    if (!selectedSession || !canEdit) return;
    const updated: Session = {
      ...selectedSession,
      sections: {
        ...selectedSession.sections,
        [tier]: {
          ...selectedSession.sections[tier],
          trainingId: trainingId || null,
        },
      },
    };
    await saveSession(updated);
  };

  const handleCompleteAndSync = async () => {
    if (!selectedSession || !canEdit) return;
    setBusy(true);
    try {
      await saveSession({ ...selectedSession, status: 'completed' });
      await syncSessionAttendanceToPlayers(selectedSession);
      flashToast(
        `Session marked completed — updated "Last Played" for ${getSessionTotalPlayers(selectedSession)} players.`
      );
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteSession = async () => {
    if (!selectedSession || !canDelete) return;
    if (!window.confirm(`Delete session ${selectedSession.date}?`)) return;
    await deleteSession(selectedSession.id);
    setSelectedSessionId(null);
  };

  const assignedLookup = useMemo(() => {
    const map = new Map<string, SectionTier>();
    if (!selectedSession) return map;
    for (const t of SECTION_TIERS) {
      for (const pid of selectedSession.sections[t].playerIds) {
        map.set(pid, t);
      }
    }
    return map;
  }, [selectedSession]);

  const filteredPool = useMemo(() => {
    const q = poolSearch.trim().toLowerCase();
    return players.filter((p) => {
      if (poolTierFilter !== 'all' && p.defaultSection !== poolTierFilter) return false;
      if (!q) return true;
      return `${p.firstName} ${p.lastName}`.toLowerCase().includes(q);
    });
  }, [players, poolSearch, poolTierFilter]);

  const totalAssigned = selectedSession ? getSessionTotalPlayers(selectedSession) : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Sessions & Section Rosters</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            19:00–20:45 evening sessions · 36 players max · 3 sections (Bronze, Silver, Or) capped
            at 12 each.
          </p>
        </div>
        {canCreate && (
          <button
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            New 19:00–20:45 Session
          </button>
        )}
      </div>

      {toast && (
        <div className="p-3.5 rounded-xl bg-gray-900 text-white text-xs font-medium flex items-center justify-between">
          <span>{toast}</span>
          <button onClick={() => setToast(null)} className="text-gray-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Session Date Selector Strip */}
      {sessions.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {sessions.map((s) => {
            const isSelected = selectedSession?.id === s.id;
            const tot = getSessionTotalPlayers(s);
            return (
              <button
                key={s.id}
                onClick={() => setSelectedSessionId(s.id)}
                className={`shrink-0 px-3.5 py-2 rounded-xl border text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-gray-900 text-white border-gray-900 shadow-sm'
                    : 'bg-white text-gray-700 border-gray-200 hover:border-blue-300'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold">{s.date}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase ${
                      s.status === 'completed'
                        ? isSelected
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-emerald-50 text-emerald-700'
                        : isSelected
                        ? 'bg-white/15 text-blue-200'
                        : 'bg-blue-50 text-blue-700'
                    }`}
                  >
                    {s.status}
                  </span>
                </div>
                <div
                  className={`text-[11px] mt-0.5 ${isSelected ? 'text-gray-300' : 'text-gray-500'}`}
                >
                  {s.startTime}–{s.endTime} · {tot}/{MAX_PLAYERS_PER_SESSION} players
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Active Session Workspace */}
      {!selectedSession ? (
        <div className="bg-white border border-dashed border-gray-300 rounded-2xl p-12 text-center">
          <CalendarClock className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <h2 className="text-base font-bold text-gray-800">No Sessions Scheduled Yet</h2>
          <p className="text-sm text-gray-500 mt-1 max-w-md mx-auto">
            Create your first evening session (19:00–20:45) to assign players manually across
            Bronze, Silver, and Or sections.
          </p>
          {canCreate && (
            <button
              onClick={() => setCreateOpen(true)}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Create First Session
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Session Meta Banner */}
          <div className="bg-white border border-gray-200 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4 flex-wrap">
              <div>
                <div className="text-xs uppercase tracking-wider font-semibold text-gray-400">
                  Selected Session
                </div>
                <div className="text-lg font-bold text-gray-900">
                  {selectedSession.date} · {selectedSession.startTime}–{selectedSession.endTime}
                </div>
              </div>
              <div className="h-8 w-px bg-gray-200 hidden sm:block" />
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-blue-600" />
                <span className="font-display-num text-2xl font-bold text-gray-900">
                  {totalAssigned}
                </span>
                <span className="text-xs text-gray-500">/ {MAX_PLAYERS_PER_SESSION} max</span>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {canEdit && selectedSession.status !== 'completed' && (
                <button
                  onClick={handleCompleteAndSync}
                  disabled={busy}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Complete & Update Last Played
                </button>
              )}
              {canDelete && (
                <button
                  onClick={handleDeleteSession}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              )}
            </div>
          </div>

          {/* 3-Column Section Board: Bronze | Silver | Or */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
            {SECTION_TIERS.map((tier) => {
              const slot = selectedSession.sections[tier];
              const meta = SECTION_META[tier];
              const sectionPlayers = slot.playerIds
                .map((id) => playerMap.get(id))
                .filter(Boolean) as Player[];
              const count = slot.playerIds.length;
              const isFull = count >= MAX_PLAYERS_PER_SECTION;
              const avgStats = computeSectionAverageStats(sectionPlayers);
              const groupWeaknesses =
                sectionPlayers.length > 0 ? computeFocusAreas(avgStats) : [];
              const sectionTrainings = trainings.filter((t) => t.section === tier);

              return (
                <div
                  key={tier}
                  className="bg-white border border-gray-200 rounded-2xl flex flex-col overflow-hidden"
                >
                  {/* Section Column Header */}
                  <div className="p-4 border-b border-gray-100 bg-gray-50/60">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${meta.badgeBg} ${meta.badgeText}`}
                        >
                          {meta.label}
                        </span>
                        {isFull && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-700">
                            FULL
                          </span>
                        )}
                      </div>
                      <span className="font-display-num text-xl font-bold text-gray-900">
                        {count}/{MAX_PLAYERS_PER_SECTION}
                      </span>
                    </div>

                    {/* Capacity Bar */}
                    <div className="mt-2 h-1.5 rounded-full bg-gray-200 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${Math.min(100, (count / MAX_PLAYERS_PER_SECTION) * 100)}%`,
                          backgroundColor: isFull ? '#EF4444' : meta.accentHex,
                        }}
                      />
                    </div>

                    {/* Rotating Coach & Training Selectors */}
                    <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] font-semibold uppercase tracking-wider text-gray-400 mb-1">
                          Section Coach
                        </label>
                        <select
                          value={slot.coachUid}
                          disabled={!canEdit}
                          onChange={(e) => handleCoachChange(tier, e.target.value)}
                          className="w-full rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-xs font-medium text-gray-800 disabled:bg-gray-100"
                        >
                          <option value="">Unassigned</option>
                          {activeCoaches.map((c) => (
                            <option key={c.uid} value={c.uid}>
                              {c.displayName}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold uppercase tracking-wider text-gray-400 mb-1">
                          Linked Training
                        </label>
                        <select
                          value={slot.trainingId || ''}
                          disabled={!canEdit}
                          onChange={(e) => handleTrainingChange(tier, e.target.value)}
                          className="w-full rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-xs font-medium text-gray-800 disabled:bg-gray-100"
                        >
                          <option value="">None selected</option>
                          {sectionTrainings.map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.date} · {t.title}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Group Skill Average Insight */}
                    {sectionPlayers.length > 0 && (
                      <div className="mt-3 px-2.5 py-2 rounded-lg bg-white border border-gray-200 text-[11px] flex items-center justify-between gap-2">
                        <span className="text-gray-500">
                          Group Focus:{' '}
                          <strong className="text-amber-700">
                            {groupWeaknesses.map((k) => `${SKILL_META[k].label} (${avgStats[k]})`).join(' · ')}
                          </strong>
                        </span>
                        <Link
                          to={`/trainings?section=${tier}&sessionId=${selectedSession.id}`}
                          className="text-blue-600 font-semibold hover:underline inline-flex items-center gap-1 shrink-0"
                        >
                          <ClipboardList className="w-3 h-3" />
                          Plan
                        </Link>
                      </div>
                    )}
                  </div>

                  {/* Assigned Players List */}
                  <div className="p-3 flex-1 space-y-2 min-h-[220px]">
                    {sectionPlayers.length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center py-8 text-center text-xs text-gray-400">
                        <p>No players assigned to {meta.label} yet.</p>
                      </div>
                    ) : (
                      sectionPlayers.map((p, idx) => {
                        const playingDifferentTier = p.defaultSection !== tier;
                        const otherTiers = SECTION_TIERS.filter((t) => t !== tier);
                        return (
                          <div
                            key={p.id}
                            className="p-2.5 rounded-xl border border-gray-100 bg-gray-50/70 hover:bg-white hover:border-gray-200 transition-colors flex items-center justify-between gap-2"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="w-5 text-[11px] font-bold text-gray-400 tabular-nums">
                                {idx + 1}.
                              </span>
                              <span className="w-7 h-7 rounded-lg bg-slate-900 text-white font-display-num text-sm font-bold flex items-center justify-center shrink-0">
                                {p.overallGrade}
                              </span>
                              <div className="min-w-0">
                                <div className="text-xs font-semibold text-gray-900 truncate">
                                  {p.firstName} {p.lastName}
                                </div>
                                <div className="text-[10px] text-gray-500 flex items-center gap-1.5">
                                  {playingDifferentTier ? (
                                    <span className="text-blue-600 font-semibold">
                                      Usually {SECTION_META[p.defaultSection].label}
                                    </span>
                                  ) : (
                                    <span>Regular {meta.label}</span>
                                  )}
                                  <span>· Focus: {SKILL_META[p.focusAreas[0]]?.short}</span>
                                </div>
                              </div>
                            </div>

                            {canManageAttendance && (
                              <div className="flex items-center gap-1 shrink-0">
                                {otherTiers.map((ot) => (
                                  <button
                                    key={ot}
                                    title={`Move to ${SECTION_META[ot].label}`}
                                    onClick={() => handleAssignPlayer(p.id, ot)}
                                    className="px-1.5 py-1 rounded-md border border-gray-200 bg-white hover:bg-blue-50 hover:border-blue-300 text-[10px] font-bold text-gray-600 cursor-pointer"
                                  >
                                    →{SECTION_META[ot].short}
                                  </button>
                                ))}
                                <button
                                  title="Remove from session"
                                  onClick={() => handleRemovePlayer(p.id, tier)}
                                  className="p-1 rounded-md text-gray-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                                >
                                  <UserMinus className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Quick Assign Footer Button */}
                  {canManageAttendance && (
                    <div className="p-3 border-t border-gray-100 bg-gray-50/40">
                      <button
                        disabled={isFull || totalAssigned >= MAX_PLAYERS_PER_SESSION}
                        onClick={() => {
                          setAssignSection(tier);
                          setPoolTierFilter('all');
                          setPoolSearch('');
                        }}
                        className="w-full py-2 rounded-xl border border-dashed border-gray-300 hover:border-blue-500 hover:bg-blue-50/50 disabled:opacity-50 disabled:cursor-not-allowed text-xs font-semibold text-gray-700 flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <UserPlus className="w-3.5 h-3.5 text-blue-600" />
                        <span>
                          {isFull
                            ? `${meta.label} Full (12/12)`
                            : `Assign Players to ${meta.label}`}
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Create Session Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-gray-200 w-full max-w-md p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-900">New Evening Session</h2>
              <button
                onClick={() => setCreateOpen(false)}
                className="p-1 rounded-lg text-gray-400 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateSession} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Session Date
                </label>
                <input
                  type="date"
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  required
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Start</label>
                  <input
                    type="time"
                    value={newStart}
                    onChange={(e) => setNewStart(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">End</label>
                  <input
                    type="time"
                    value={newEnd}
                    onChange={(e) => setNewEnd(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div className="rounded-xl bg-blue-50 border border-blue-100 p-3 text-xs text-blue-900">
                Capacity enforced automatically: <strong>36 players max</strong> (12 Bronze · 12
                Silver · 12 Or).
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                >
                  Create Session
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Quick-Assign Slide-Over Drawer (Mobbin Future Pro pattern) */}
      {assignSection && selectedSession && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex justify-end">
          <div className="bg-white w-full max-w-md h-full flex flex-col shadow-2xl">
            <div className="p-5 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-gray-900">
                  Assign to {SECTION_META[assignSection].label}
                </h3>
                <p className="text-xs text-gray-500">
                  {selectedSession.sections[assignSection].playerIds.length}/12 in{' '}
                  {SECTION_META[assignSection].label} · {totalAssigned}/36 total
                </p>
              </div>
              <button
                onClick={() => setAssignSection(null)}
                className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 border-b border-gray-100 space-y-2.5">
              <div className="relative">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={poolSearch}
                  onChange={(e) => setPoolSearch(e.target.value)}
                  placeholder="Search player first or last name…"
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-200 text-sm"
                />
              </div>
              <div className="flex gap-1.5">
                {(['all', 'bronze', 'silver', 'or'] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setPoolTierFilter(t)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                      poolTierFilter === t
                        ? 'bg-gray-900 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {t === 'all' ? 'All' : SECTION_META[t].label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {filteredPool.length === 0 ? (
                <div className="text-center py-8 text-xs text-gray-400">
                  No matching players. Add players in the Players tab first.
                </div>
              ) : (
                filteredPool.map((p) => {
                  const currentAssigned = assignedLookup.get(p.id);
                  const isInTarget = currentAssigned === assignSection;
                  const meta = SECTION_META[p.defaultSection];
                  return (
                    <div
                      key={p.id}
                      className="p-3 rounded-xl border border-gray-200 flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-8 h-8 rounded-lg bg-slate-900 text-white font-display-num text-base font-bold flex items-center justify-center shrink-0">
                          {p.overallGrade}
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-gray-900 truncate">
                            {p.firstName} {p.lastName}
                          </div>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <span
                              className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${meta.badgeBg} ${meta.badgeText}`}
                            >
                              {meta.label}
                            </span>
                            {currentAssigned && (
                              <span className="text-[10px] text-blue-600 font-semibold">
                                Tonight: {SECTION_META[currentAssigned].label}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {isInTarget ? (
                        <button
                          onClick={() => handleRemovePlayer(p.id, assignSection)}
                          className="px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold cursor-pointer"
                        >
                          Assigned ✓
                        </button>
                      ) : (
                        <button
                          onClick={() => handleAssignPlayer(p.id, assignSection)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                        >
                          {currentAssigned ? (
                            <>
                              <ArrowLeftRight className="w-3 h-3" />
                              Move
                            </>
                          ) : (
                            <>
                              <Plus className="w-3 h-3" />
                              Add
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
