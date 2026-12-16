import type {
  CoachPermissions,
  ExercisePhase,
  Player,
  PlayerPosition,
  PlayerStats,
  SectionTier,
  Session,
  SkillKey,
  TrainingBlock,
} from '../types/models';

export const SECTION_TIERS: SectionTier[] = ['bronze', 'silver', 'or'];

export const SECTION_META: Record<
  SectionTier,
  {
    label: string;
    short: string;
    maxPlayers: number;
    badgeBg: string;
    badgeText: string;
    border: string;
    accentHex: string;
    cardGradient: string;
    cardRing: string;
  }
> = {
  bronze: {
    label: 'Bronze',
    short: 'BRZ',
    maxPlayers: 12,
    badgeBg: 'bg-amber-100',
    badgeText: 'text-amber-900',
    border: 'border-amber-300',
    accentHex: '#B45309',
    cardGradient: 'from-[#1f1610] via-[#2b1c12] to-[#120d0a]',
    cardRing: 'ring-amber-600/60',
  },
  silver: {
    label: 'Silver',
    short: 'SLV',
    maxPlayers: 12,
    badgeBg: 'bg-slate-200',
    badgeText: 'text-slate-800',
    border: 'border-slate-300',
    accentHex: '#475569',
    cardGradient: 'from-[#111827] via-[#1e293b] to-[#0f172a]',
    cardRing: 'ring-slate-400/60',
  },
  or: {
    label: 'Or',
    short: 'OR',
    maxPlayers: 12,
    badgeBg: 'bg-yellow-100',
    badgeText: 'text-yellow-900',
    border: 'border-yellow-400',
    accentHex: '#CA8A04',
    cardGradient: 'from-[#1c1910] via-[#2c240d] to-[#11100a]',
    cardRing: 'ring-yellow-500/70',
  },
};

export const SKILL_META: Record<SkillKey, { label: string; short: string; color: string }> = {
  spike: { label: 'Attaque', short: 'ATT', color: '#EF4444' },
  pass: { label: 'Réception', short: 'RÉC', color: '#2563EB' },
  serve: { label: 'Service', short: 'SRV', color: '#F59E0B' },
  set: { label: 'Passe', short: 'PAS', color: '#8B5CF6' },
  block: { label: 'Bloc', short: 'BLK', color: '#0EA5E9' },
  defense: { label: 'Défense', short: 'DÉF', color: '#10B981' },
};

export const SKILL_KEYS: SkillKey[] = ['spike', 'pass', 'serve', 'set', 'block', 'defense'];

export const POSITION_LABELS: Record<PlayerPosition, string> = {
  'all-round': 'Polyvalent',
  setter: 'Passeur',
  outside: 'Récep-Attaquant',
  middle: 'Central',
  opposite: 'Pointu',
  libero: 'Libéro',
};

export const PHASE_META: Record<ExercisePhase, { label: string; color: string }> = {
  warmup: { label: 'Échauffement', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  technical: { label: 'Technique', color: 'bg-blue-50 text-blue-700 border-blue-200' },
  tactical: { label: 'Tactique', color: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  game: { label: 'Jeu / Match', color: 'bg-amber-50 text-amber-800 border-amber-200' },
  cooldown: { label: 'Retour au calme', color: 'bg-slate-100 text-slate-700 border-slate-200' },
};

export const SESSION_DEFAULT_START = '19:00';
export const SESSION_DEFAULT_END = '20:45';
export const SESSION_DURATION_MINUTES = 105;
export const MAX_PLAYERS_PER_SECTION = 12;
export const MAX_PLAYERS_PER_SESSION = 36;

export function fullPermissions(): CoachPermissions {
  return {
    players: { create: true, edit: true, delete: true, editStats: true },
    sessions: { create: true, edit: true, delete: true, manageAttendance: true },
    trainings: { create: true, edit: true, delete: true },
    exercises: { create: true, edit: true, delete: true },
  };
}

export function assistantCoachPermissions(): CoachPermissions {
  return {
    players: { create: true, edit: false, delete: false, editStats: true },
    sessions: { create: true, edit: true, delete: false, manageAttendance: true },
    trainings: { create: true, edit: true, delete: false },
    exercises: { create: true, edit: true, delete: false },
  };
}

export function observerCoachPermissions(): CoachPermissions {
  return {
    players: { create: false, edit: false, delete: false, editStats: false },
    sessions: { create: false, edit: false, delete: false, manageAttendance: false },
    trainings: { create: false, edit: false, delete: false },
    exercises: { create: false, edit: false, delete: false },
  };
}

export function clampStat(value: number): number {
  if (!Number.isFinite(value)) return 50;
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function computeOverallGrade(stats: PlayerStats, override?: number | null): number {
  if (typeof override === 'number' && Number.isFinite(override)) {
    return Math.max(1, Math.min(99, Math.round(override)));
  }
  const weighted =
    stats.pass * 0.2 +
    stats.spike * 0.2 +
    stats.serve * 0.16 +
    stats.defense * 0.16 +
    stats.set * 0.14 +
    stats.block * 0.14;
  return Math.max(1, Math.min(99, Math.round(weighted)));
}

export function computeFocusAreas(stats: PlayerStats): SkillKey[] {
  const sorted = [...SKILL_KEYS].sort((a, b) => stats[a] - stats[b]);
  return sorted.slice(0, 2);
}

export function suggestTierFromOverall(ovr: number): SectionTier {
  if (ovr >= 78) return 'or';
  if (ovr >= 60) return 'silver';
  return 'bronze';
}

export function computeSectionAverageStats(players: Player[]): PlayerStats {
  if (players.length === 0) {
    return { spike: 0, pass: 0, serve: 0, set: 0, block: 0, defense: 0 };
  }
  const totals: PlayerStats = { spike: 0, pass: 0, serve: 0, set: 0, block: 0, defense: 0 };
  for (const p of players) {
    for (const k of SKILL_KEYS) {
      totals[k] += p.stats[k];
    }
  }
  return {
    spike: Math.round(totals.spike / players.length),
    pass: Math.round(totals.pass / players.length),
    serve: Math.round(totals.serve / players.length),
    set: Math.round(totals.set / players.length),
    block: Math.round(totals.block / players.length),
    defense: Math.round(totals.defense / players.length),
  };
}

export function getSessionTotalPlayers(session: Session): number {
  return (
    session.sections.bronze.playerIds.length +
    session.sections.silver.playerIds.length +
    session.sections.or.playerIds.length
  );
}

export function canAssignPlayerToSection(
  session: Session,
  playerId: string,
  targetSection: SectionTier
): { ok: boolean; reason?: string } {
  const currentList = session.sections[targetSection].playerIds;
  if (currentList.includes(playerId)) {
    return { ok: false, reason: 'Ce joueur est déjà inscrit dans cette section.' };
  }
  if (currentList.length >= MAX_PLAYERS_PER_SECTION) {
    return {
      ok: false,
      reason: `La section ${SECTION_META[targetSection].label} est complète (${MAX_PLAYERS_PER_SECTION}/${MAX_PLAYERS_PER_SECTION} max).`,
    };
  }
  const alreadyInSession = SECTION_TIERS.some((t) => session.sections[t].playerIds.includes(playerId));
  const total = getSessionTotalPlayers(session);
  if (!alreadyInSession && total >= MAX_PLAYERS_PER_SESSION) {
    return {
      ok: false,
      reason: `La séance est complète (${MAX_PLAYERS_PER_SESSION}/${MAX_PLAYERS_PER_SESSION} joueurs max).`,
    };
  }
  return { ok: true };
}

export function assignPlayerToSectionImmutable(
  session: Session,
  playerId: string,
  targetSection: SectionTier
): Session {
  const check = canAssignPlayerToSection(session, playerId, targetSection);
  if (!check.ok) {
    throw new Error(check.reason);
  }
  const nextSections = {
    bronze: {
      ...session.sections.bronze,
      playerIds: session.sections.bronze.playerIds.filter((id) => id !== playerId),
    },
    silver: {
      ...session.sections.silver,
      playerIds: session.sections.silver.playerIds.filter((id) => id !== playerId),
    },
    or: {
      ...session.sections.or,
      playerIds: session.sections.or.playerIds.filter((id) => id !== playerId),
    },
  };
  nextSections[targetSection] = {
    ...nextSections[targetSection],
    playerIds: [...nextSections[targetSection].playerIds, playerId],
  };
  return { ...session, sections: nextSections };
}

export function parseClockToMinutes(clock: string): number {
  const [hStr, mStr] = clock.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return 19 * 60;
  return h * 60 + m;
}

export function formatMinutesToClock(totalMins: number): string {
  const normalized = ((totalMins % (24 * 60)) + 24 * 60) % (24 * 60);
  const h = Math.floor(normalized / 60);
  const m = normalized % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export interface TimedTrainingBlock extends TrainingBlock {
  startClock: string;
  endClock: string;
  overflowsBudget: boolean;
}

export function computeTrainingTimeline(
  blocks: TrainingBlock[],
  startTime = SESSION_DEFAULT_START,
  budgetMinutes = SESSION_DURATION_MINUTES
): {
  items: TimedTrainingBlock[];
  totalMinutes: number;
  remainingMinutes: number;
  isOverBudget: boolean;
} {
  let cursor = parseClockToMinutes(startTime);
  const budgetEnd = cursor + budgetMinutes;
  const items: TimedTrainingBlock[] = blocks.map((b) => {
    const startClock = formatMinutesToClock(cursor);
    cursor += b.durationMinutes;
    const endClock = formatMinutesToClock(cursor);
    return {
      ...b,
      startClock,
      endClock,
      overflowsBudget: cursor > budgetEnd,
    };
  });
  const totalMinutes = blocks.reduce((acc, b) => acc + b.durationMinutes, 0);
  return {
    items,
    totalMinutes,
    remainingMinutes: budgetMinutes - totalMinutes,
    isOverBudget: totalMinutes > budgetMinutes,
  };
}

export function formatRelativeDate(isoDate: string | null): string {
  if (!isoDate) return 'Jamais joué';
  const dateOnly = isoDate.slice(0, 10);
  const d = new Date(`${dateOnly}T12:00:00`);
  if (Number.isNaN(d.getTime())) return isoDate;
  const now = new Date();
  const diffDays = Math.round((now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return "Aujourd'hui";
  if (diffDays === 1) return 'Hier';
  if (diffDays > 1 && diffDays < 14) return `Il y a ${diffDays} j`;
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
}
