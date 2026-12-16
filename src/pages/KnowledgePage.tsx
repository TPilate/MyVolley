import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Search,
  ShieldAlert,
} from 'lucide-react';
import { useData } from '../contexts/DataContext';
import { SECTION_META, SKILL_KEYS, SKILL_META } from '../lib/volleyball';
import type { KnowledgeArticle, SkillKey } from '../types/models';

const CATEGORY_LABELS: Record<KnowledgeArticle['category'], string> = {
  technical_skill: 'Technical Skill & Grading Rubric',
  tactical_system: 'Tactical System',
  practice_design: 'Practice Design & Coaching',
  sports_medicine: 'Sports Medicine & Injury Prevention',
  rules_glossary: 'Rules & Court Reference',
};

export function KnowledgePage() {
  const [searchParams] = useSearchParams();
  const { knowledgeArticles } = useData();

  const initialSkill = (searchParams.get('skill') as SkillKey) || 'all';
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'all' | KnowledgeArticle['category']>('all');
  const [skillFilter, setSkillFilter] = useState<'all' | SkillKey>(
    SKILL_KEYS.includes(initialSkill as SkillKey) ? (initialSkill as SkillKey) : 'all'
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return knowledgeArticles.filter((a) => {
      if (category !== 'all' && a.category !== category) return false;
      if (skillFilter !== 'all' && !a.relatedSkills.includes(skillFilter)) return false;
      if (!q) return true;
      return `${a.title} ${a.summary} ${a.sourceBook} ${a.tags.join(' ')} ${a.keyPrinciples.join(' ')}`
        .toLowerCase()
        .includes(q);
    });
  }, [knowledgeArticles, search, category, skillFilter]);

  const activeArticle =
    filtered.find((a) => a.id === selectedId) || filtered[0] || null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Volleyball Coaching Knowledge Hub</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Structured technical checkpoints, error fixes, 0–100 grading rubrics, tactical systems,
          and sports-medicine guidelines extracted from your 10 books in{' '}
          <code className="text-xs bg-gray-100 px-1.5 py-0.5 rounded">docs/</code>.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-7 relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search cues, fixes, 5-1 system, injury prevention, rules…"
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-200 text-sm"
            />
          </div>
          <div className="md:col-span-5">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as 'all' | KnowledgeArticle['category'])}
              className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-medium"
            >
              <option value="all">All Categories ({knowledgeArticles.length})</option>
              {(Object.keys(CATEGORY_LABELS) as KnowledgeArticle['category'][]).map((cat) => (
                <option key={cat} value={cat}>
                  {CATEGORY_LABELS[cat]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            onClick={() => setSkillFilter('all')}
            className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer ${
              skillFilter === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            All Skills
          </button>
          {SKILL_KEYS.map((sk) => (
            <button
              key={sk}
              onClick={() => setSkillFilter(sk)}
              className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer ${
                skillFilter === sk
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {SKILL_META[sk].label}
            </button>
          ))}
        </div>
      </div>

      {/* Master-Detail Reader */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-2 max-h-[700px] overflow-y-auto pr-1">
          {filtered.map((art) => {
            const isSelected = activeArticle?.id === art.id;
            return (
              <div
                key={art.id}
                onClick={() => setSelectedId(art.id)}
                className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                  isSelected
                    ? 'bg-white border-blue-500 ring-1 ring-blue-500/20 shadow-sm'
                    : 'bg-white border-gray-200 hover:border-blue-300'
                }`}
              >
                <div className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
                  {CATEGORY_LABELS[art.category]}
                </div>
                <div className="mt-1 text-sm font-bold text-gray-900 leading-snug">
                  {art.title}
                </div>
                <p className="mt-1 text-xs text-gray-500 line-clamp-2">{art.summary}</p>
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-8">
          {!activeArticle ? (
            <div className="bg-white border border-gray-200 rounded-2xl p-10 text-center text-sm text-gray-400">
              No matching knowledge articles.
            </div>
          ) : (
            <div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-5">
              <div>
                <div className="flex items-center gap-2 flex-wrap mb-1.5">
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[11px] font-bold">
                    {CATEGORY_LABELS[activeArticle.category]}
                  </span>
                  {activeArticle.targetSections.map((t) => (
                    <span
                      key={t}
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${SECTION_META[t].badgeBg} ${SECTION_META[t].badgeText}`}
                    >
                      {SECTION_META[t].label}
                    </span>
                  ))}
                </div>
                <h2 className="text-xl font-bold text-gray-900">{activeArticle.title}</h2>
                <p className="mt-1.5 text-sm text-gray-600">{activeArticle.summary}</p>
              </div>

              {/* Key Principles */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500">
                  Key Principles & Benchmarks
                </h3>
                <ul className="space-y-2 text-sm text-gray-800 bg-gray-50 border border-gray-100 rounded-xl p-4 list-disc pl-6">
                  {activeArticle.keyPrinciples.map((kp, i) => (
                    <li key={i} className="leading-relaxed">
                      {kp}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Coaching Cues */}
              {activeArticle.coachingCues.length > 0 && (
                <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-4">
                  <h3 className="text-xs font-bold text-emerald-900 flex items-center gap-1.5 mb-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Short Courtside Cues
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {activeArticle.coachingCues.map((cue, i) => (
                      <span
                        key={i}
                        className="px-3 py-1 rounded-lg bg-white border border-emerald-200 text-xs font-semibold text-emerald-900"
                      >
                        “{cue}”
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Common Errors & Fixes Table */}
              {activeArticle.commonErrorsAndFixes.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                    Common Mistakes & Coaching Corrections
                  </h3>
                  <div className="space-y-2">
                    {activeArticle.commonErrorsAndFixes.map((item, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-gray-200 p-3.5 text-xs space-y-1"
                      >
                        <div className="font-bold text-red-700">Error: {item.error}</div>
                        <div className="text-gray-600">
                          <strong>Cause:</strong> {item.cause}
                        </div>
                        <div className="text-emerald-800 font-medium">
                          <strong>Fix:</strong> {item.correction}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Safety Notes */}
              {activeArticle.safetyNotes.length > 0 && (
                <div className="rounded-xl bg-red-50/70 border border-red-200 p-4 text-xs text-red-900 space-y-1">
                  <div className="font-bold flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4 text-red-600" />
                    Safety & Injury Prevention
                  </div>
                  {activeArticle.safetyNotes.map((sn, i) => (
                    <p key={i}>{sn}</p>
                  ))}
                </div>
              )}

              <div className="pt-3 border-t border-gray-100 text-xs text-gray-400 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" />
                <span>
                  {activeArticle.sourceBook} — {activeArticle.sourceChapter}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
