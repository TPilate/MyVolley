import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Clock,
  Dumbbell,
  Edit3,
  Plus,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { CourtSimulator, createEmptyCourtScene } from '../components/CourtSimulator';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import {
  PHASE_META,
  SECTION_META,
  SECTION_TIERS,
  SKILL_KEYS,
  SKILL_META,
} from '../lib/volleyball';
import type {
  CourtScene,
  Exercise,
  ExercisePhase,
  SectionTier,
  SkillKey,
} from '../types/models';

const PHASES: ExercisePhase[] = ['warmup', 'technical', 'tactical', 'game', 'cooldown'];

export function ExercisesPage() {
  const { user, can } = useAuth();
  const { exercises, saveExercise, deleteExercise } = useData();

  const [search, setSearch] = useState('');
  const [phaseFilter, setPhaseFilter] = useState<'all' | ExercisePhase>('all');
  const [skillFilter, setSkillFilter] = useState<'all' | SkillKey>('all');
  const [sectionFilter, setSectionFilter] = useState<'all' | SectionTier>('all');
  const [playerCountFilter, setPlayerCountFilter] = useState<string>('');

  const [viewing, setViewing] = useState<Exercise | null>(null);
  const [editing, setEditing] = useState<Exercise | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);

  // Editor form state
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [instructions, setInstructions] = useState('');
  const [phase, setPhase] = useState<ExercisePhase>('technical');
  const [targetSkills, setTargetSkills] = useState<SkillKey[]>(['pass']);
  const [recommendedSections, setRecommendedSections] = useState<SectionTier[]>([
    'bronze',
    'silver',
  ]);
  const [durationMinutes, setDurationMinutes] = useState(15);
  const [playersMin, setPlayersMin] = useState(6);
  const [playersOptimal, setPlayersOptimal] = useState(12);
  const [playersMax, setPlayersMax] = useState(12);
  const [coachesNeeded, setCoachesNeeded] = useState(1);
  const [equipmentText, setEquipmentText] = useState('12 volleyballs, Ball cart');
  const [cuesText, setCuesText] = useState('');
  const [mistakesText, setMistakesText] = useState('');
  const [easierForBronze, setEasierForBronze] = useState('');
  const [harderForOr, setHarderForOr] = useState('');
  const [courtScene, setCourtScene] = useState<CourtScene>(() => createEmptyCourtScene());
  const [saving, setSaving] = useState(false);

  const canCreate = can('exercises', 'create');
  const canEdit = can('exercises', 'edit');
  const canDelete = can('exercises', 'delete');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const pCount = playerCountFilter ? Number(playerCountFilter) : null;
    return exercises.filter((ex) => {
      if (phaseFilter !== 'all' && ex.phase !== phaseFilter) return false;
      if (skillFilter !== 'all' && !ex.targetSkills.includes(skillFilter)) return false;
      if (sectionFilter !== 'all' && !ex.recommendedSections.includes(sectionFilter)) return false;
      if (pCount && (pCount < ex.playersMin || pCount > ex.playersMax)) return false;
      if (!q) return true;
      return `${ex.title} ${ex.summary} ${ex.instructions} ${ex.sourceBook || ''}`
        .toLowerCase()
        .includes(q);
    });
  }, [exercises, search, phaseFilter, skillFilter, sectionFilter, playerCountFilter]);

  const openEditor = (ex?: Exercise) => {
    setViewing(null);
    if (ex) {
      setEditing(ex);
      setTitle(ex.title);
      setSummary(ex.summary);
      setInstructions(ex.instructions);
      setPhase(ex.phase);
      setTargetSkills([...ex.targetSkills]);
      setRecommendedSections([...ex.recommendedSections]);
      setDurationMinutes(ex.durationMinutes);
      setPlayersMin(ex.playersMin);
      setPlayersOptimal(ex.playersOptimal);
      setPlayersMax(ex.playersMax);
      setCoachesNeeded(ex.coachesNeeded || 1);
      setEquipmentText((ex.equipment || []).join(', '));
      setCuesText((ex.coachingCues || []).join('\n'));
      setMistakesText((ex.commonMistakes || []).join('\n'));
      setEasierForBronze(ex.variations?.easierForBronze || '');
      setHarderForOr(ex.variations?.harderForOr || '');
      setCourtScene(
        ex.courtScene ? JSON.parse(JSON.stringify(ex.courtScene)) : createEmptyCourtScene()
      );
    } else {
      setEditing(null);
      setTitle('');
      setSummary('');
      setInstructions('');
      setPhase('technical');
      setTargetSkills(['pass']);
      setRecommendedSections(['bronze', 'silver', 'or']);
      setDurationMinutes(15);
      setPlayersMin(6);
      setPlayersOptimal(12);
      setPlayersMax(12);
      setCoachesNeeded(1);
      setEquipmentText('12 volleyballs, Ball cart');
      setCuesText('');
      setMistakesText('');
      setEasierForBronze('');
      setHarderForOr('');
      setCourtScene(createEmptyCourtScene());
    }
    setEditorOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !title.trim()) return;
    setSaving(true);
    try {
      const id = editing?.id || `ex_${Date.now().toString(36)}`;
      await saveExercise({
        id,
        title: title.trim(),
        summary: summary.trim(),
        instructions: instructions.trim(),
        phase,
        targetSkills: targetSkills.length ? targetSkills : ['pass'],
        recommendedSections: recommendedSections.length
          ? recommendedSections
          : ['bronze', 'silver', 'or'],
        durationMinutes: Math.max(3, Math.min(90, Number(durationMinutes) || 15)),
        playersMin: Math.max(1, Number(playersMin) || 4),
        playersOptimal: Math.max(1, Number(playersOptimal) || 12),
        playersMax: Math.max(1, Number(playersMax) || 12),
        coachesNeeded: Math.max(0, Number(coachesNeeded) || 1),
        equipment: equipmentText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        coachingCues: cuesText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        commonMistakes: mistakesText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        variations: {
          easierForBronze: easierForBronze.trim(),
          harderForOr: harderForOr.trim(),
        },
        courtScene,
        sourceBook: editing?.sourceBook || 'Club Custom Drill',
        sourceChapter: editing?.sourceChapter || '',
        createdBy: editing?.createdBy || user.uid,
      });
      setEditorOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (ex: Exercise) => {
    if (!canDelete) return;
    if (!window.confirm(`Delete exercise "${ex.title}"?`)) return;
    await deleteExercise(ex.id);
    if (viewing?.id === ex.id) setViewing(null);
    if (editing?.id === ex.id) setEditorOpen(false);
  };

  const toggleSkill = (sk: SkillKey) => {
    setTargetSkills((prev) =>
      prev.includes(sk) ? prev.filter((s) => s !== sk) : [...prev, sk]
    );
  };

  const toggleSection = (tier: SectionTier) => {
    setRecommendedSections((prev) =>
      prev.includes(tier) ? prev.filter((t) => t !== tier) : [...prev, tier]
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Exercise Catalogue</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {exercises.length} complete volleyball drills with timing, player count, coaching cues,
            and interactive court placement diagrams.
          </p>
        </div>
        {canCreate && (
          <button
            onClick={() => openEditor()}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Exercise
          </button>
        )}
      </div>

      {/* Filters Bar */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search drill title, skill, setup, or book…"
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-200 text-sm"
            />
          </div>
          <div className="md:col-span-2">
            <select
              value={sectionFilter}
              onChange={(e) => setSectionFilter(e.target.value as 'all' | SectionTier)}
              className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-medium"
            >
              <option value="all">All Sections</option>
              {SECTION_TIERS.map((t) => (
                <option key={t} value={t}>
                  {SECTION_META[t].label}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <select
              value={phaseFilter}
              onChange={(e) => setPhaseFilter(e.target.value as 'all' | ExercisePhase)}
              className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-medium"
            >
              <option value="all">All Phases</option>
              {PHASES.map((p) => (
                <option key={p} value={p}>
                  {PHASE_META[p].label}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-3">
            <input
              type="number"
              min={2}
              max={12}
              value={playerCountFilter}
              onChange={(e) => setPlayerCountFilter(e.target.value)}
              placeholder="Filter by players tonight (2–12)"
              className="w-full rounded-xl border border-gray-200 px-3 py-2 text-xs"
            />
          </div>
        </div>

        {/* Skill Filter Pills (Hevy pattern) */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            onClick={() => setSkillFilter('all')}
            className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer ${
              skillFilter === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            All Skills ({exercises.length})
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

      {/* Catalogue Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-dashed border-gray-300 rounded-2xl p-12 text-center text-sm text-gray-500">
          No exercises match your filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((ex) => (
            <div
              key={ex.id}
              onClick={() => setViewing(ex)}
              className="bg-white border border-gray-200 rounded-2xl overflow-hidden hover:border-blue-400 hover:shadow-md transition-all cursor-pointer flex flex-col"
            >
              {/* Miniature Court Placement Preview */}
              <div className="p-2.5 bg-slate-900/5 border-b border-gray-100">
                <CourtSimulator scene={ex.courtScene} readOnly compact />
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span
                      className={`px-2 py-0.5 rounded-md border text-[10px] font-bold uppercase ${PHASE_META[ex.phase]?.color}`}
                    >
                      {PHASE_META[ex.phase]?.label}
                    </span>
                    <div className="flex items-center gap-2 text-[11px] font-semibold text-gray-600">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3 text-blue-600" />
                        {ex.durationMinutes}m
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3 h-3 text-emerald-600" />
                        {ex.playersMin}–{ex.playersMax}
                      </span>
                    </div>
                  </div>

                  <h3 className="text-sm font-bold text-gray-900 leading-snug">{ex.title}</h3>
                  <p className="mt-1 text-xs text-gray-500 line-clamp-2">{ex.summary}</p>
                </div>

                <div className="pt-2 border-t border-gray-100 flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex gap-1 flex-wrap">
                    {ex.targetSkills.map((sk) => (
                      <span
                        key={sk}
                        className="px-1.5 py-0.5 rounded bg-gray-100 text-[10px] font-semibold text-gray-700"
                      >
                        {SKILL_META[sk]?.label}
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-1">
                    {ex.recommendedSections.map((t) => (
                      <span
                        key={t}
                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${SECTION_META[t].badgeBg} ${SECTION_META[t].badgeText}`}
                      >
                        {SECTION_META[t].short}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Exercise Detail Modal */}
      {viewing && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-gray-200 w-full max-w-4xl max-h-[92vh] overflow-y-auto shadow-xl">
            <div className="sticky top-0 z-10 bg-white border-b border-gray-100 px-6 py-4 flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span
                    className={`px-2 py-0.5 rounded-md border text-[10px] font-bold uppercase ${PHASE_META[viewing.phase]?.color}`}
                  >
                    {PHASE_META[viewing.phase]?.label}
                  </span>
                  {viewing.recommendedSections.map((t) => (
                    <span
                      key={t}
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${SECTION_META[t].badgeBg} ${SECTION_META[t].badgeText}`}
                    >
                      {SECTION_META[t].label}
                    </span>
                  ))}
                </div>
                <h2 className="text-xl font-bold text-gray-900">{viewing.title}</h2>
              </div>
              <div className="flex items-center gap-2">
                {canEdit && (
                  <button
                    onClick={() => openEditor(viewing)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs font-semibold cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit
                  </button>
                )}
                {canDelete && (
                  <button
                    onClick={() => handleDelete(viewing)}
                    className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={() => setViewing(null)}
                  className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Quick Specs Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-xl bg-gray-50 border border-gray-200 p-3">
                  <div className="text-[10px] font-semibold uppercase text-gray-400">Duration</div>
                  <div className="font-display-num text-xl font-bold text-gray-900 mt-0.5">
                    {viewing.durationMinutes} min
                  </div>
                </div>
                <div className="rounded-xl bg-gray-50 border border-gray-200 p-3">
                  <div className="text-[10px] font-semibold uppercase text-gray-400">Players</div>
                  <div className="font-display-num text-xl font-bold text-gray-900 mt-0.5">
                    {viewing.playersMin}–{viewing.playersMax}{' '}
                    <span className="text-xs font-sans font-normal text-gray-500">
                      (opt {viewing.playersOptimal})
                    </span>
                  </div>
                </div>
                <div className="rounded-xl bg-gray-50 border border-gray-200 p-3">
                  <div className="text-[10px] font-semibold uppercase text-gray-400">Coaches</div>
                  <div className="font-display-num text-xl font-bold text-gray-900 mt-0.5">
                    {viewing.coachesNeeded || 1}
                  </div>
                </div>
                <div className="rounded-xl bg-gray-50 border border-gray-200 p-3">
                  <div className="text-[10px] font-semibold uppercase text-gray-400">Equipment</div>
                  <div className="text-xs font-semibold text-gray-800 mt-1">
                    {(viewing.equipment || []).join(', ') || 'Volleyballs'}
                  </div>
                </div>
              </div>

              {/* Interactive Court Placement Diagram */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
                  Court Placement & Movement Diagram
                </h3>
                <CourtSimulator scene={viewing.courtScene} readOnly />
              </div>

              {/* Setup & Step-by-step */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="space-y-3">
                  <h3 className="text-sm font-bold text-gray-900 flex items-center gap-1.5">
                    <Dumbbell className="w-4 h-4 text-blue-600" />
                    Setup & Execution
                  </h3>
                  <p className="text-xs text-gray-600 leading-relaxed">{viewing.summary}</p>
                  <div className="whitespace-pre-line text-xs text-gray-800 bg-gray-50 border border-gray-200 rounded-xl p-3.5 leading-relaxed">
                    {viewing.instructions}
                  </div>

                  {(viewing.variations?.easierForBronze || viewing.variations?.harderForOr) && (
                    <div className="rounded-xl border border-gray-200 p-3.5 space-y-2 text-xs">
                      <div className="font-bold text-gray-800">Section Scaling Variations</div>
                      {viewing.variations.easierForBronze && (
                        <p className="text-gray-700">
                          <strong className="text-amber-800">Bronze (Easier):</strong>{' '}
                          {viewing.variations.easierForBronze}
                        </p>
                      )}
                      {viewing.variations.harderForOr && (
                        <p className="text-gray-700">
                          <strong className="text-yellow-700">Or (Harder):</strong>{' '}
                          {viewing.variations.harderForOr}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <div className="space-y-4">
                  {viewing.coachingCues?.length > 0 && (
                    <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-4">
                      <h4 className="text-xs font-bold text-emerald-900 flex items-center gap-1.5 mb-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        Key Coaching Cues
                      </h4>
                      <ul className="space-y-1.5 text-xs text-emerald-900 list-disc pl-4">
                        {viewing.coachingCues.map((c, i) => (
                          <li key={i}>{c}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {viewing.commonMistakes?.length > 0 && (
                    <div className="rounded-xl bg-amber-50/70 border border-amber-200 p-4">
                      <h4 className="text-xs font-bold text-amber-900 flex items-center gap-1.5 mb-2">
                        <AlertTriangle className="w-4 h-4 text-amber-600" />
                        Watch Out For (Common Mistakes)
                      </h4>
                      <ul className="space-y-1.5 text-xs text-amber-900 list-disc pl-4">
                        {viewing.commonMistakes.map((m, i) => (
                          <li key={i}>{m}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {viewing.sourceBook && (
                    <div className="text-[11px] text-gray-400 flex items-center gap-1.5 pt-1">
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>
                        Source: {viewing.sourceBook}
                        {viewing.sourceChapter ? ` — ${viewing.sourceChapter}` : ''}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Exercise Modal */}
      {editorOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-gray-200 w-full max-w-5xl max-h-[94vh] overflow-y-auto shadow-xl">
            <div className="sticky top-0 z-10 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">
                {editing ? `Edit Exercise: ${editing.title}` : 'New Exercise'}
              </h2>
              <button
                onClick={() => setEditorOpen(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-6">
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Title *</label>
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    maxLength={140}
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
                  />
                </div>
                <div className="md:col-span-3">
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Phase</label>
                  <select
                    value={phase}
                    onChange={(e) => setPhase(e.target.value as ExercisePhase)}
                    className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm"
                  >
                    {PHASES.map((p) => (
                      <option key={p} value={p}>
                        {PHASE_META[p].label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="md:col-span-3">
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Duration (min)
                  </label>
                  <input
                    type="number"
                    min={3}
                    max={90}
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(Number(e.target.value))}
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Min Players</label>
                  <input
                    type="number"
                    min={1}
                    max={24}
                    value={playersMin}
                    onChange={(e) => setPlayersMin(Number(e.target.value))}
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Optimal</label>
                  <input
                    type="number"
                    min={1}
                    max={24}
                    value={playersOptimal}
                    onChange={(e) => setPlayersOptimal(Number(e.target.value))}
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Max Players</label>
                  <input
                    type="number"
                    min={1}
                    max={36}
                    value={playersMax}
                    onChange={(e) => setPlayersMax(Number(e.target.value))}
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Coaches</label>
                  <input
                    type="number"
                    min={0}
                    max={6}
                    value={coachesNeeded}
                    onChange={(e) => setCoachesNeeded(Number(e.target.value))}
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Equipment (comma)
                  </label>
                  <input
                    value={equipmentText}
                    onChange={(e) => setEquipmentText(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6">
                <div>
                  <div className="text-xs font-semibold text-gray-700 mb-1.5">Target Skills</div>
                  <div className="flex flex-wrap gap-1.5">
                    {SKILL_KEYS.map((sk) => (
                      <button
                        type="button"
                        key={sk}
                        onClick={() => toggleSkill(sk)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                          targetSkills.includes(sk)
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'bg-white text-gray-600 border-gray-200'
                        }`}
                      >
                        {SKILL_META[sk].label}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-semibold text-gray-700 mb-1.5">
                    Recommended Sections
                  </div>
                  <div className="flex gap-1.5">
                    {SECTION_TIERS.map((t) => (
                      <button
                        type="button"
                        key={t}
                        onClick={() => toggleSection(t)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                          recommendedSections.includes(t)
                            ? `${SECTION_META[t].badgeBg} ${SECTION_META[t].badgeText} ${SECTION_META[t].border}`
                            : 'bg-white text-gray-400 border-gray-200'
                        }`}
                      >
                        {SECTION_META[t].label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Summary</label>
                <input
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  maxLength={300}
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Step-by-Step Setup & Execution *
                </label>
                <textarea
                  rows={4}
                  required
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Coaching Cues (1 per line)
                  </label>
                  <textarea
                    rows={3}
                    value={cuesText}
                    onChange={(e) => setCuesText(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Common Mistakes (1 per line)
                  </label>
                  <textarea
                    rows={3}
                    value={mistakesText}
                    onChange={(e) => setMistakesText(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Variation — Easier (Bronze)
                  </label>
                  <input
                    value={easierForBronze}
                    onChange={(e) => setEasierForBronze(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Variation — Harder (Or)
                  </label>
                  <input
                    value={harderForOr}
                    onChange={(e) => setHarderForOr(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-xs"
                  />
                </div>
              </div>

              {/* Embedded Court Placement Editor */}
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
                  Court Placement Diagram (Drag players, draw passes & movement paths)
                </div>
                <CourtSimulator scene={courtScene} onChange={setCourtScene} />
              </div>

              <div className="pt-4 border-t border-gray-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                >
                  {saving ? 'Saving…' : 'Save Exercise'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
