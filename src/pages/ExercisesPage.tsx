import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardList,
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
  SESSION_DURATION_MINUTES,
  SKILL_KEYS,
  SKILL_META,
} from '../lib/volleyball';
import type {
  CourtScene,
  Exercise,
  ExercisePhase,
  SectionTier,
  SkillKey,
  Training,
  TrainingBlock,
} from '../types/models';

const PHASES: ExercisePhase[] = ['warmup', 'technical', 'tactical', 'game', 'cooldown'];

export function ExercisesPage() {
  const navigate = useNavigate();
  const { user, can } = useAuth();
  const { exercises, trainings, saveExercise, deleteExercise, saveTraining } = useData();

  const [search, setSearch] = useState('');
  const [phaseFilter, setPhaseFilter] = useState<'all' | ExercisePhase>('all');
  const [skillFilter, setSkillFilter] = useState<'all' | SkillKey>('all');
  const [sectionFilter, setSectionFilter] = useState<'all' | SectionTier>('all');
  const [playerCountFilter, setPlayerCountFilter] = useState<string>('');

  const [viewing, setViewing] = useState<Exercise | null>(null);
  const [trainingPickerOpen, setTrainingPickerOpen] = useState(false);
  const [pickerSection, setPickerSection] = useState<SectionTier>('silver');
  const [addingToTrainingId, setAddingToTrainingId] = useState<string | null>(null);
  const [addedFeedback, setAddedFeedback] = useState<{
    trainingId: string;
    trainingTitle: string;
    section: SectionTier;
  } | null>(null);
  const [addError, setAddError] = useState<string | null>(null);

  const [editing, setEditing] = useState<Exercise | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);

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
  const [equipmentText, setEquipmentText] = useState('12 ballons, Chariot');
  const [cuesText, setCuesText] = useState('');
  const [mistakesText, setMistakesText] = useState('');
  const [easierForBronze, setEasierForBronze] = useState('');
  const [harderForOr, setHarderForOr] = useState('');
  const [initialCourtScene, setInitialCourtScene] = useState<CourtScene>(() =>
    createEmptyCourtScene()
  );
  const [courtScene, setCourtScene] = useState<CourtScene>(() => createEmptyCourtScene());
  const [saving, setSaving] = useState(false);

  const canCreate = can('exercises', 'create');
  const canEdit = can('exercises', 'edit');
  const canDelete = can('exercises', 'delete');
  const canCreateTraining = can('trainings', 'create');
  const canEditTraining = can('trainings', 'edit');

  const openExerciseDetail = (ex: Exercise) => {
    setViewing(ex);
    setTrainingPickerOpen(false);
    setAddedFeedback(null);
    setAddError(null);
    setPickerSection(ex.recommendedSections[0] || 'silver');
  };

  const handleAddToExistingTraining = async (tr: Training, ex: Exercise) => {
    if (!canEditTraining) return;
    if (tr.blocks.length >= 30) {
      setAddError('Cet entraînement contient déjà le maximum de 30 blocs.');
      return;
    }
    setAddingToTrainingId(tr.id);
    setAddError(null);
    try {
      const newBlock: TrainingBlock = {
        blockId: `blk_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
        exerciseId: ex.id,
        title: ex.title,
        phase: ex.phase,
        targetSkills: [...ex.targetSkills],
        durationMinutes: ex.durationMinutes,
        customNotes: '',
      };
      const nextBlocks = [...tr.blocks, newBlock];
      const focusSet = new Set<SkillKey>();
      nextBlocks.forEach((b) => b.targetSkills.forEach((sk) => focusSet.add(sk)));
      await saveTraining({
        ...tr,
        focusSkills: Array.from(focusSet),
        blocks: nextBlocks,
        updatedAt: new Date().toISOString(),
      });
      setAddedFeedback({
        trainingId: tr.id,
        trainingTitle: tr.title,
        section: tr.section,
      });
    } catch (err) {
      setAddError(
        err instanceof Error ? err.message : 'Impossible d’ajouter l’exercice à cet entraînement.'
      );
    } finally {
      setAddingToTrainingId(null);
    }
  };

  const handleCreateTrainingWithExercise = (ex: Exercise, targetSection: SectionTier) => {
    setViewing(null);
    navigate(`/trainings?section=${targetSection}&addExercise=${encodeURIComponent(ex.id)}`);
  };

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
      const clonedScene = ex.courtScene
        ? JSON.parse(JSON.stringify(ex.courtScene))
        : createEmptyCourtScene();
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
      setInitialCourtScene(JSON.parse(JSON.stringify(clonedScene)));
      setCourtScene(clonedScene);
    } else {
      const fresh = createEmptyCourtScene();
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
      setEquipmentText('12 ballons, Chariot');
      setCuesText('');
      setMistakesText('');
      setEasierForBronze('');
      setHarderForOr('');
      setInitialCourtScene(JSON.parse(JSON.stringify(fresh)));
      setCourtScene(fresh);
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
        sourceBook: editing?.sourceBook || 'Exercice personnalisé du club',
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
    if (!window.confirm(`Supprimer l’exercice « ${ex.title} » ?`)) return;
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
          <h1 className="text-2xl font-bold text-gray-900">Catalogue d’exercices</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {exercises.length} exercices complets avec durée, nombre de joueurs, repères techniques
            et schéma de placement sur le terrain.
          </p>
        </div>
        {canCreate && (
          <button
            onClick={() => openEditor()}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Ajouter un exercice
          </button>
        )}
      </div>

      {/* Filtres */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher un titre, thème, consigne ou livre…"
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-200 text-sm"
            />
          </div>
          <div className="md:col-span-2">
            <select
              value={sectionFilter}
              onChange={(e) => setSectionFilter(e.target.value as 'all' | SectionTier)}
              className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-medium"
            >
              <option value="all">Toutes sections</option>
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
              <option value="all">Toutes phases</option>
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
              placeholder="Effectif présent (2–12 joueurs)"
              className="w-full rounded-xl border border-gray-200 px-3 py-2 text-xs"
            />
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
            Toutes compétences ({exercises.length})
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

      {/* Grille des exercices */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-dashed border-gray-300 rounded-2xl p-12 text-center text-sm text-gray-500">
          Aucun exercice ne correspond à vos filtres.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((ex) => (
            <div
              key={ex.id}
              onClick={() => openExerciseDetail(ex)}
              className="bg-white border border-gray-200 rounded-2xl overflow-hidden hover:border-blue-400 hover:shadow-md transition-all cursor-pointer flex flex-col"
            >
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
                        {ex.durationMinutes} min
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

      {/* Modale Fiche Exercice */}
      {viewing && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-gray-200 w-full max-w-4xl max-h-[92vh] overflow-y-auto shadow-xl">
            <div className="sticky top-0 z-10 bg-white border-b border-gray-100 px-6 py-4 flex items-start justify-between gap-4 flex-wrap">
              <div className="min-w-0 flex-1">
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
              <div className="flex items-center gap-2 flex-wrap">
                {(canEditTraining || canCreateTraining) && (
                  <button
                    onClick={() => {
                      setTrainingPickerOpen((prev) => !prev);
                      setAddError(null);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
                  >
                    <ClipboardList className="w-3.5 h-3.5" />
                    Ajouter à un entraînement
                  </button>
                )}
                {canEdit && (
                  <button
                    onClick={() => openEditor(viewing)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs font-semibold cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Modifier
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
              {/* Panneau d'ajout rapide à un entraînement */}
              {trainingPickerOpen && (canEditTraining || canCreateTraining) && (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <ClipboardList className="w-4 h-4 text-emerald-700" />
                      <h3 className="text-sm font-bold text-emerald-950">
                        Ajouter « {viewing.title} » ({viewing.durationMinutes} min) à un entraînement
                      </h3>
                    </div>
                    <div className="flex items-center gap-1">
                      {SECTION_TIERS.map((tier) => (
                        <button
                          key={tier}
                          type="button"
                          onClick={() => setPickerSection(tier)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                            pickerSection === tier
                              ? 'bg-emerald-700 text-white border-emerald-700'
                              : 'bg-white text-gray-700 border-emerald-200 hover:bg-emerald-100/60'
                          }`}
                        >
                          {SECTION_META[tier].label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {addedFeedback && (
                    <div className="flex items-center justify-between gap-3 flex-wrap rounded-xl bg-white border border-emerald-300 px-3.5 py-2.5 text-xs text-emerald-900">
                      <span className="inline-flex items-center gap-1.5 font-semibold">
                        <Check className="w-4 h-4 text-emerald-600" />
                        Exercice ajouté à « {addedFeedback.trainingTitle} » !
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setViewing(null);
                          navigate(
                            `/trainings?section=${addedFeedback.section}&trainingId=${encodeURIComponent(addedFeedback.trainingId)}`
                          );
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700 cursor-pointer"
                      >
                        Voir l’entraînement
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  {addError && (
                    <div className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700 font-medium">
                      {addError}
                    </div>
                  )}

                  {canEditTraining && (
                    <div className="space-y-2">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-900/70">
                        Entraînements {SECTION_META[pickerSection].label} existants
                      </div>
                      {trainings.filter((t) => t.section === pickerSection).length === 0 ? (
                        <p className="text-xs text-emerald-900/70 italic">
                          Aucun entraînement {SECTION_META[pickerSection].label} enregistré pour le
                          moment.
                        </p>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                          {trainings
                            .filter((t) => t.section === pickerSection)
                            .map((tr) => {
                              const currentMin = tr.blocks.reduce(
                                (sum, b) => sum + b.durationMinutes,
                                0
                              );
                              const busy = addingToTrainingId === tr.id;
                              return (
                                <div
                                  key={tr.id}
                                  className="flex items-center justify-between gap-2 bg-white border border-emerald-200/80 rounded-xl px-3 py-2"
                                >
                                  <div className="min-w-0">
                                    <div className="text-xs font-bold text-gray-900 truncate">
                                      {tr.title}
                                    </div>
                                    <div className="text-[11px] text-gray-500">
                                      {tr.date} • {currentMin}/{SESSION_DURATION_MINUTES} min (
                                      {tr.blocks.length} blocs)
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() => handleAddToExistingTraining(tr, viewing)}
                                    className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
                                  >
                                    <Plus className="w-3.5 h-3.5" />
                                    {busy ? 'Ajout...' : 'Ajouter'}
                                  </button>
                                </div>
                              );
                            })}
                        </div>
                      )}
                    </div>
                  )}

                  {canCreateTraining && (
                    <div className="pt-2 border-t border-emerald-200/80 flex items-center justify-between gap-3 flex-wrap">
                      <span className="text-xs text-emerald-950/80">
                        Ou démarrez directement une nouvelle séance avec cet exercice :
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCreateTrainingWithExercise(viewing, pickerSection)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-emerald-300 text-emerald-800 hover:bg-emerald-100 text-xs font-bold cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Nouvel entraînement {SECTION_META[pickerSection].label}
                      </button>
                    </div>
                  )}
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-xl bg-gray-50 border border-gray-200 p-3">
                  <div className="text-[10px] font-semibold uppercase text-gray-400">Durée</div>
                  <div className="font-display-num text-xl font-bold text-gray-900 mt-0.5">
                    {viewing.durationMinutes} min
                  </div>
                </div>
                <div className="rounded-xl bg-gray-50 border border-gray-200 p-3">
                  <div className="text-[10px] font-semibold uppercase text-gray-400">Joueurs</div>
                  <div className="font-display-num text-xl font-bold text-gray-900 mt-0.5">
                    {viewing.playersMin}–{viewing.playersMax}{' '}
                    <span className="text-xs font-sans font-normal text-gray-500">
                      (idéal {viewing.playersOptimal})
                    </span>
                  </div>
                </div>
                <div className="rounded-xl bg-gray-50 border border-gray-200 p-3">
                  <div className="text-[10px] font-semibold uppercase text-gray-400">Coachs</div>
                  <div className="font-display-num text-xl font-bold text-gray-900 mt-0.5">
                    {viewing.coachesNeeded || 1}
                  </div>
                </div>
                <div className="rounded-xl bg-gray-50 border border-gray-200 p-3">
                  <div className="text-[10px] font-semibold uppercase text-gray-400">Matériel</div>
                  <div className="text-xs font-semibold text-gray-800 mt-1">
                    {(viewing.equipment || []).join(', ') || 'Ballons'}
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
                  Placement sur le terrain & déplacements
                </h3>
                <CourtSimulator scene={viewing.courtScene} readOnly />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="space-y-3">
                  <h3 className="text-sm font-bold text-gray-900 flex items-center gap-1.5">
                    <Dumbbell className="w-4 h-4 text-blue-600" />
                    Mise en place & déroulement
                  </h3>
                  <p className="text-xs text-gray-600 leading-relaxed">{viewing.summary}</p>
                  <div className="whitespace-pre-line text-xs text-gray-800 bg-gray-50 border border-gray-200 rounded-xl p-3.5 leading-relaxed">
                    {viewing.instructions}
                  </div>

                  {(viewing.variations?.easierForBronze || viewing.variations?.harderForOr) && (
                    <div className="rounded-xl border border-gray-200 p-3.5 space-y-2 text-xs">
                      <div className="font-bold text-gray-800">Adaptations par niveau</div>
                      {viewing.variations.easierForBronze && (
                        <p className="text-gray-700">
                          <strong className="text-amber-800">Bronze (simplifié) :</strong>{' '}
                          {viewing.variations.easierForBronze}
                        </p>
                      )}
                      {viewing.variations.harderForOr && (
                        <p className="text-gray-700">
                          <strong className="text-yellow-700">Or (intensifié) :</strong>{' '}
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
                        Consignes clés du coach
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
                        Erreurs fréquentes à corriger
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
                        Source : {viewing.sourceBook}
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

      {/* Modale Création / Édition Exercice */}
      {editorOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-gray-200 w-full max-w-5xl max-h-[94vh] overflow-y-auto shadow-xl">
            <div className="sticky top-0 z-10 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">
                {editing ? `Modifier : ${editing.title}` : 'Nouvel exercice'}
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
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Titre *</label>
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
                    Durée (min)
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
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Joueurs min</label>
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
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Idéal</label>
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
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Joueurs max</label>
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
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Coachs</label>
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
                    Matériel (virgules)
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
                  <div className="text-xs font-semibold text-gray-700 mb-1.5">
                    Compétences travaillées
                  </div>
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
                    Sections recommandées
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
                <label className="block text-xs font-semibold text-gray-700 mb-1">Résumé</label>
                <input
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  maxLength={300}
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Mise en place & déroulement détaillé *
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
                    Consignes clés (1 par ligne)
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
                    Erreurs fréquentes (1 par ligne)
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
                    Variante plus simple (Bronze)
                  </label>
                  <input
                    value={easierForBronze}
                    onChange={(e) => setEasierForBronze(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Variante plus exigeante (Or)
                  </label>
                  <input
                    value={harderForOr}
                    onChange={(e) => setHarderForOr(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
                  Schéma de placement sur le terrain (déplacez les joueurs, tracez les trajectoires)
                </div>
                <CourtSimulator
                  scene={courtScene}
                  initialScene={initialCourtScene}
                  onChange={setCourtScene}
                />
              </div>

              <div className="pt-4 border-t border-gray-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-700"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                >
                  {saving ? 'Enregistrement…' : 'Enregistrer l’exercice'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
