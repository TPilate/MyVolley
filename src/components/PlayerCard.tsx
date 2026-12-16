import React from 'react';
import {
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from 'recharts';
import { Calendar, Target, TrendingUp } from 'lucide-react';
import {
  formatRelativeDate,
  POSITION_LABELS,
  SECTION_META,
  SKILL_KEYS,
  SKILL_META,
  suggestTierFromOverall,
} from '../lib/volleyball';
import type { Player } from '../types/models';

interface PlayerCardProps {
  player: Player;
  onClick?: () => void;
  compact?: boolean;
}

export function PlayerCard({ player, onClick, compact = false }: PlayerCardProps) {
  const tierMeta = SECTION_META[player.defaultSection];
  const suggestedTier = suggestTierFromOverall(player.overallGrade);
  const tierMismatch = suggestedTier !== player.defaultSection;

  const radarData = SKILL_KEYS.map((k) => ({
    skill: SKILL_META[k].short,
    value: player.stats[k],
    fullMark: 100,
  }));

  return (
    <div
      onClick={onClick}
      className={`group relative overflow-hidden rounded-2xl bg-gradient-to-br ${tierMeta.cardGradient} text-white ring-1 ${tierMeta.cardRing} shadow-md transition-all ${
        onClick ? 'cursor-pointer hover:-translate-y-0.5 hover:shadow-lg' : ''
      } ${compact ? 'p-4' : 'p-5'}`}
    >
      <div
        className="pointer-events-none absolute -top-16 -right-16 w-44 h-44 rounded-full blur-3xl opacity-25"
        style={{ backgroundColor: tierMeta.accentHex }}
      />

      {/* Ligne supérieure : Note globale + Identité + Section */}
      <div className="relative z-10 flex items-start justify-between gap-3">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="flex flex-col items-center justify-center w-14 h-14 rounded-xl bg-white/10 border border-white/15 backdrop-blur-sm shrink-0">
            <span className="font-display-num text-3xl font-extrabold leading-none tracking-tight">
              {player.overallGrade}
            </span>
            <span className="text-[9px] font-semibold uppercase tracking-widest text-white/60 mt-0.5">
              NOTE
            </span>
          </div>
          <div className="min-w-0">
            <h3 className="text-base font-bold leading-tight truncate text-white">
              {player.firstName} {player.lastName}
            </h3>
            <div className="mt-1 flex items-center gap-1.5 flex-wrap">
              <span
                className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider"
                style={{
                  backgroundColor: `${tierMeta.accentHex}33`,
                  color: '#FDE68A',
                  border: `1px solid ${tierMeta.accentHex}88`,
                }}
              >
                {tierMeta.label}
              </span>
              <span className="text-[11px] text-slate-300">
                {POSITION_LABELS[player.preferredPosition] || player.preferredPosition}
              </span>
            </div>
          </div>
        </div>

        {tierMismatch && (
          <div
            title={`La note ${player.overallGrade} correspond plutôt au niveau ${SECTION_META[suggestedTier].label}`}
            className="px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[10px] font-semibold inline-flex items-center gap-1 shrink-0"
          >
            <TrendingUp className="w-3 h-3" />
            <span>{SECTION_META[suggestedTier].label} ?</span>
          </div>
        )}
      </div>

      {/* Milieu : Radar + Grille 6 stats jeu vidéo */}
      <div className="relative z-10 mt-3 grid grid-cols-12 items-center gap-2">
        <div className="col-span-6 h-36">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="72%" data={radarData}>
              <PolarGrid stroke="rgba(255,255,255,0.14)" />
              <PolarAngleAxis
                dataKey="skill"
                tick={{ fill: '#CBD5E1', fontSize: 10, fontWeight: 600 }}
              />
              <Radar
                dataKey="value"
                stroke="#60A5FA"
                strokeWidth={2}
                fill="#3B82F6"
                fillOpacity={0.35}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className="col-span-6 grid grid-cols-2 gap-x-3 gap-y-1.5">
          {SKILL_KEYS.map((k) => {
            const val = player.stats[k];
            const isWeak = player.focusAreas.includes(k);
            return (
              <div
                key={k}
                className="flex items-baseline justify-between border-b border-white/10 pb-1"
              >
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  {SKILL_META[k].short}
                </span>
                <span
                  className={`font-display-num text-lg font-bold leading-none ${
                    val >= 80
                      ? 'text-emerald-400'
                      : isWeak
                      ? 'text-amber-300'
                      : 'text-white'
                  }`}
                >
                  {val}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Pied de carte : Axes à travailler + Dernière séance */}
      <div className="relative z-10 mt-3 pt-3 border-t border-white/10 flex items-center justify-between gap-2 text-[11px] text-slate-300">
        <div className="flex items-center gap-1.5 min-w-0 truncate">
          <Target className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span className="truncate">
            À travailler :{' '}
            <strong className="text-amber-200">
              {player.focusAreas.map((f) => SKILL_META[f].label).join(', ')}
            </strong>
          </span>
        </div>
        <div className="flex items-center gap-1 text-slate-400 shrink-0">
          <Calendar className="w-3 h-3" />
          <span>{formatRelativeDate(player.lastPlayedAt)}</span>
        </div>
      </div>
    </div>
  );
}
