import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  setDoc,
} from 'firebase/firestore';
import {
  ArrowDown,
  ArrowUp,
  Clock,
  Copy,
  History,
  Lock,
  MessageSquare,
  Plus,
  Save,
  Search,
  Sparkles,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { CourtSimulator } from '../components/CourtSimulator';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  computeTrainingTimeline,
  PHASE_META,
  SECTION_META,
  SECTION_TIERS,
  SESSION_DEFAULT_START,
  SESSION_DURATION_MINUTES,
  SKILL_META,
} from '../lib/volleyball';
import type {
  CoachEvaluation,
  Exercise,
  PersonalTrainingNote,
  SectionTier,
  SkillKey,
  Training,
  TrainingBlock,
  TrainingTemplate,
} from '../types/models';

export function TrainingsPage() {
  const [searchParams] = useSearchParams();
  const { user, coach, can } = useAuth();
  const {
    trainings,
    exercises,
    trainingTemplates,
    saveTraining,
    deleteTraining,
  } = useData();

  const initialSection = (searchParams.get('section') as SectionTier) || 'silver';
  const [sectionTab, setSectionTab] = useState<SectionTier>(
    SECTION_TIERS.includes(initialSection) ? initialSection : 'silver'
  );
  const [selectedTrainingId, setSelectedTrainingId] = useState<string | null>(null);

  // Builder form state
  const [builderOpen, setBuilderOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [section, setSection] = useState<SectionTier>('silver');
  const [blocks, setBlocks] = useState<TrainingBlock[]>([]);
  const [pickerSearch, setPickerSearch] = useState('');
  const [expandedBlockId, setExpandedBlockId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Previous training handoff evaluations cache
  const [handoffNotes, setHandoffNotes] = useState<Record<string, CoachEvaluation[]>>({});

  // Dual Evaluation state for currently viewed training
  const [sharedEvals, setSharedEvals] = useState<CoachEvaluation[]>([]);
  const [mySharedRating, setMySharedRating] = useState(4);
  const [myIntensity, setMyIntensity] = useState(4);
  const [myEngagement, setMyEngagement] = useState(4);
  const [myProgression, setMyProgression] = useState(4);
  const [myCoachNote, setMyCoachNote] = useState('');
  const [myNextWeekRec, setMyNextWeekRec] = useState('');
  const [myPersonalRating, setMyPersonalRating] = useState(4);
  const [myPersonalNote, setMyPersonalNote] = useState('');
  const [evalSavedMsg, setEvalSavedMsg] = useState<string | null>(null);

  const canCreate = can('trainings', 'create');
  const canEdit = can('trainings', 'edit');
  const canDelete = can('trainings', 'delete');

  const sectionTrainings = useMemo(
    () => trainings.filter((t) => t.section === sectionTab),
    [trainings, sectionTab]
  );

  const selectedTraining: Training | null = useMemo(() => {
    if (sectionTrainings.length === 0) return null;
    return sectionTrainings.find((t) => t.id === selectedTrainingId) || sectionTrainings[0];
  }, [sectionTrainings, selectedTrainingId]);

  const exerciseMap = useMemo(() => {
    const m = new Map<string, Exercise>();
    exercises.forEach((e) => m.set(e.id, e));
    return m;
  }, [exercises]);

  // Previous trainings for the builder's chosen section (coach rotation handoff!)
  const previousForBuilderSection = useMemo(
    () =>
      trainings
        .filter((t) => t.section === section && t.id !== editingId)
        .slice(0, 3),
    [trainings, section, editingId]
  );

  useEffect(() => {
    let active = true;
    const targets = previousForBuilderSection.filter((t) => !handoffNotes[t.id]);
    if (targets.length === 0) return;
    Promise.all(
      targets.map(async (t) => {
        try {
          const snap = await getDocs(collection(db, 'trainings', t.id, 'coachEvaluations'));
          return [t.id, snap.docs.map((d) => d.data() as CoachEvaluation)] as const;
        } catch {
          return [t.id, [] as CoachEvaluation[]] as const;
        }
      })
    ).then((entries) => {
      if (!active) return;
      setHandoffNotes((prev) => {
        const next = { ...prev };
        for (const [id, evals] of entries) next[id] = evals;
        return next;
      });
    });
    return () => {
      active = false;
    };
  }, [previousForBuilderSection, handoffNotes]);

  // Real-time listener for Shared Coach Evaluations + Private Personal Note on selectedTraining
  useEffect(() => {
    if (!selectedTraining || !user) {
      setSharedEvals([]);
      setMyCoachNote('');
      setMyNextWeekRec('');
      setMyPersonalNote('');
      return;
    }

    const unsubShared = onSnapshot(
      collection(db, 'trainings', selectedTraining.id, 'coachEvaluations'),
      (snap) => {
        const list = snap.docs.map((d) => d.data() as CoachEvaluation);
        setSharedEvals(list);
        const mine = list.find((e) => e.coachUid === user.uid);
        if (mine) {
          setMySharedRating(mine.rating);
          setMyIntensity(mine.subScores?.intensity ?? 4);
          setMyEngagement(mine.subScores?.engagement ?? 4);
          setMyProgression(mine.subScores?.progression ?? 4);
          setMyCoachNote(mine.coachNote || '');
          setMyNextWeekRec(mine.nextWeekRecommendations || '');
        } else {
          setMySharedRating(4);
          setMyIntensity(4);
          setMyEngagement(4);
          setMyProgression(4);
          setMyCoachNote('');
          setMyNextWeekRec('');
        }
      },
      (err) =>
        handleFirestoreError(
          err,
          OperationType.LIST,
          `trainings/${selectedTraining.id}/coachEvaluations`
        )
    );

    // Strictly private personal note doc
    getDoc(doc(db, 'trainings', selectedTraining.id, 'personalNotes', user.uid))
      .then((snap) => {
        if (snap.exists()) {
          const data = snap.data() as PersonalTrainingNote;
          setMyPersonalRating(data.personalRating ?? 4);
          setMyPersonalNote(data.personalNote || '');
        } else {
          setMyPersonalRating(4);
          setMyPersonalNote('');
        }
      })
      .catch(() => {});

    return () => unsubShared();
  }, [selectedTraining, user]);

  const openNewBuilder = (template?: TrainingTemplate) => {
    setEditingId(null);
    const sec = template?.section || sectionTab;
    setSection(sec);
    setDate(new Date().toISOString().slice(0, 10));
    setTitle(template ? template.title : `${SECTION_META[sec].label} Evening Training`);
    setBlocks(template ? template.blocks.map((b) => ({ ...b })) : []);
    setPickerSearch('');
    setBuilderOpen(true);
  };

  const openEditBuilder = (tr: Training) => {
    setEditingId(tr.id);
    setSection(tr.section);
    setDate(tr.date);
    setTitle(tr.title);
    setBlocks(tr.blocks.map((b) => ({ ...b })));
    setPickerSearch('');
    setBuilderOpen(true);
  };

  const addExerciseToBlocks = (ex: Exercise) => {
    const newBlock: TrainingBlock = {
      blockId: `blk_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
      exerciseId: ex.id,
      title: ex.title,
      phase: ex.phase,
      targetSkills: [...ex.targetSkills],
      durationMinutes: ex.durationMinutes,
      customNotes: '',
    };
    setBlocks((prev) => [...prev, newBlock]);
  };

  const moveBlock = (index: number, delta: -1 | 1) => {
    setBlocks((prev) => {
      const next = [...prev];
      const target = index + delta;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const handleSaveTraining = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !coach || !title.trim()) return;
    setSaving(true);
    try {
      const id = editingId || `tr_${section}_${Date.now().toString(36)}`;
      const focusSet = new Set<SkillKey>();
      blocks.forEach((b) => b.targetSkills.forEach((sk) => focusSet.add(sk)));
      const now = new Date().toISOString();
      const existing = editingId ? trainings.find((t) => t.id === editingId) : undefined;
      await saveTraining({
        id,
        title: title.trim(),
        section,
        sessionId: existing?.sessionId ?? searchParams.get('sessionId') ?? null,
        date,
        coachUid: existing?.coachUid || user.uid,
        coachName: existing?.coachName || coach.displayName,
        targetDurationMinutes: SESSION_DURATION_MINUTES,
        focusSkills: Array.from(focusSet),
        blocks,
        isTemplate: false,
        sharedSummaryRating: existing?.sharedSummaryRating ?? null,
        createdAt: existing?.createdAt || now,
        updatedAt: now,
      });
      setSectionTab(section);
      setSelectedTrainingId(id);
      setBuilderOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteTraining = async (tr: Training) => {
    if (!canDelete) return;
    if (!window.confirm(`Delete training "${tr.title}"?`)) return;
    await deleteTraining(tr.id);
    setSelectedTrainingId(null);
  };

  const saveSharedEvaluation = async () => {
    if (!selectedTraining || !user || !coach) return;
    const now = new Date().toISOString();
    const payload: CoachEvaluation = {
      coachUid: user.uid,
      coachName: coach.displayName,
      rating: mySharedRating,
      subScores: {
        intensity: myIntensity,
        engagement: myEngagement,
        progression: myProgression,
      },
      coachNote: myCoachNote.trim(),
      nextWeekRecommendations: myNextWeekRec.trim(),
      updatedAt: now,
    };
    try {
      await setDoc(
        doc(db, 'trainings', selectedTraining.id, 'coachEvaluations', user.uid),
        payload
      );
      setEvalSavedMsg('Shared Coach Evaluation saved — visible to next week’s rotating coach!');
      setTimeout(() => setEvalSavedMsg(null), 3500);
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.WRITE,
        `trainings/${selectedTraining.id}/coachEvaluations/${user.uid}`
      );
    }
  };

  const savePersonalNote = async () => {
    if (!selectedTraining || !user) return;
    const now = new Date().toISOString();
    const payload: PersonalTrainingNote = {
      coachUid: user.uid,
      personalRating: myPersonalRating,
      personalNote: myPersonalNote.trim(),
      updatedAt: now,
    };
    try {
      await setDoc(
        doc(db, 'trainings', selectedTraining.id, 'personalNotes', user.uid),
        payload
      );
      setEvalSavedMsg('Private Personal Note saved — visible ONLY to you.');
      setTimeout(() => setEvalSavedMsg(null), 3500);
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.WRITE,
        `trainings/${selectedTraining.id}/personalNotes/${user.uid}`
      );
    }
  };

  const builderTimeline = computeTrainingTimeline(blocks);
  const selectedTimeline = selectedTraining
    ? computeTrainingTimeline(selectedTraining.blocks)
    : null;

  const pickerExercises = useMemo(() => {
    const q = pickerSearch.trim().toLowerCase();
    return exercises.filter((ex) => {
      if (!q) return true;
      return `${ex.title} ${ex.phase} ${ex.targetSkills.join(' ')}`.toLowerCase().includes(q);
    });
  }, [exercises, pickerSearch]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Trainings & Coach Handoff</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Build 19:00–20:45 (105 min) plans, review what the previous coach ran for this section,
            and log both Shared Coach Notes and Private Personal Notes.
          </p>
        </div>
        {canCreate && (
          <button
            onClick={() => openNewBuilder()}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            New Training Plan
          </button>
        )}
      </div>

      {/* Section Switcher + Quick Templates */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="inline-flex rounded-xl bg-gray-100 p-1">
          {SECTION_TIERS.map((tier) => (
            <button
              key={tier}
              onClick={() => {
                setSectionTab(tier);
                setSelectedTrainingId(null);
              }}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                sectionTab === tier
                  ? 'bg-gray-900 text-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {SECTION_META[tier].label} ({trainings.filter((t) => t.section === tier).length})
            </button>
          ))}
        </div>

        {canCreate && trainingTemplates.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-semibold text-gray-500 inline-flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              105m Blueprints:
            </span>
            {trainingTemplates.map((tpl) => (
              <button
                key={tpl.id}
                onClick={() => openNewBuilder(tpl)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-gray-200 hover:border-blue-400 bg-gray-50 hover:bg-blue-50/40 text-xs font-medium text-gray-700 cursor-pointer"
              >
                <Copy className="w-3 h-3 text-blue-600" />
                {SECTION_META[tpl.section].label} Blueprint
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Split View: Section Training History (Left) + Selected Training & Dual Notes (Right) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left List of Section Trainings */}
        <div className="xl:col-span-4 space-y-2.5">
          <div className="text-xs font-bold uppercase tracking-wider text-gray-400 px-1">
            {SECTION_META[sectionTab].label} Training Log (Newest First)
          </div>
          {sectionTrainings.length === 0 ? (
            <div className="bg-white border border-dashed border-gray-300 rounded-2xl p-8 text-center">
              <p className="text-xs text-gray-500">
                No trainings recorded for {SECTION_META[sectionTab].label} yet.
              </p>
              {canCreate && (
                <button
                  onClick={() =>
                    openNewBuilder(trainingTemplates.find((t) => t.section === sectionTab))
                  }
                  className="mt-3 px-3.5 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer"
                >
                  Start from 105-min Blueprint
                </button>
              )}
            </div>
          ) : (
            sectionTrainings.map((tr) => {
              const isSelected = selectedTraining?.id === tr.id;
              const mins = tr.blocks.reduce((acc, b) => acc + b.durationMinutes, 0);
              return (
                <div
                  key={tr.id}
                  onClick={() => setSelectedTrainingId(tr.id)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-white border-blue-500 ring-1 ring-blue-500/20 shadow-sm'
                      : 'bg-white border-gray-200 hover:border-blue-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] text-gray-500">
                    <span className="font-semibold text-gray-700">{tr.date}</span>
                    <span>Coach {tr.coachName}</span>
                  </div>
                  <div className="mt-1 text-sm font-bold text-gray-900">{tr.title}</div>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1">
                      {tr.focusSkills.slice(0, 4).map((sk) => (
                        <span
                          key={sk}
                          className="px-1.5 py-0.5 rounded bg-gray-100 text-[10px] font-semibold text-gray-600"
                        >
                          {SKILL_META[sk]?.label}
                        </span>
                      ))}
                    </div>
                    <span className="text-[11px] font-semibold text-blue-600 shrink-0">
                      {mins}m · {tr.blocks.length} drills
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right: Selected Training Timeline + Dual Evaluation Panel */}
        <div className="xl:col-span-8 space-y-5">
          {!selectedTraining || !selectedTimeline ? (
            <div className="bg-white border border-gray-200 rounded-2xl p-10 text-center text-sm text-gray-400">
              Select a training on the left or create a new one to view its 19:00–20:45 timeline
              and evaluations.
            </div>
          ) : (
            <>
              {/* Training Plan Card */}
              <div className="bg-white border border-gray-200 rounded-2xl p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-gray-100">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${SECTION_META[selectedTraining.section].badgeBg} ${SECTION_META[selectedTraining.section].badgeText}`}
                      >
                        {SECTION_META[selectedTraining.section].label}
                      </span>
                      <span className="text-xs font-semibold text-gray-500">
                        {selectedTraining.date} · {SESSION_DEFAULT_START}–20:45
                      </span>
                      <span className="text-xs text-gray-500">
                        · Built by <strong>{selectedTraining.coachName}</strong>
                      </span>
                    </div>
                    <h2 className="mt-1.5 text-xl font-bold text-gray-900">
                      {selectedTraining.title}
                    </h2>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {canEdit && (
                      <button
                        onClick={() => openEditBuilder(selectedTraining)}
                        className="px-3 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 text-xs font-semibold text-gray-700 cursor-pointer"
                      >
                        Edit Plan
                      </button>
                    )}
                    {canDelete && (
                      <button
                        onClick={() => handleDeleteTraining(selectedTraining)}
                        className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Timeline Blocks */}
                <div className="space-y-2.5">
                  {selectedTimeline.items.map((blk) => {
                    const ex = exerciseMap.get(blk.exerciseId);
                    const isExpanded = expandedBlockId === blk.blockId;
                    return (
                      <div
                        key={blk.blockId}
                        className={`rounded-xl border p-3.5 transition-colors ${
                          blk.overflowsBudget
                            ? 'border-red-300 bg-red-50/40'
                            : 'border-gray-200 bg-gray-50/50'
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="px-2.5 py-1 rounded-lg bg-white border border-gray-200 text-xs font-bold tabular-nums text-gray-800 shrink-0">
                              {blk.startClock}–{blk.endClock}
                            </div>
                            <div className="min-w-0">
                              <div className="text-sm font-bold text-gray-900 truncate">
                                {blk.title}
                              </div>
                              {blk.customNotes && (
                                <div className="text-xs text-gray-500 mt-0.5">{blk.customNotes}</div>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span
                              className={`px-2 py-0.5 rounded border text-[10px] font-bold uppercase ${PHASE_META[blk.phase]?.color}`}
                            >
                              {blk.durationMinutes}m
                            </span>
                            {ex && (
                              <button
                                onClick={() =>
                                  setExpandedBlockId(isExpanded ? null : blk.blockId)
                                }
                                className="px-2.5 py-1 rounded-lg bg-white border border-gray-200 text-[11px] font-semibold text-blue-600 hover:bg-blue-50 cursor-pointer"
                              >
                                {isExpanded ? 'Hide Court' : 'Court & Cues'}
                              </button>
                            )}
                          </div>
                        </div>

                        {isExpanded && ex && (
                          <div className="mt-3 pt-3 border-t border-gray-200 grid grid-cols-1 lg:grid-cols-12 gap-4">
                            <div className="lg:col-span-7">
                              <CourtSimulator scene={ex.courtScene} readOnly />
                            </div>
                            <div className="lg:col-span-5 space-y-2 text-xs">
                              <div className="font-bold text-gray-800">
                                Players: {ex.playersMin}–{ex.playersMax} · Equipment:{' '}
                                {(ex.equipment || []).join(', ')}
                              </div>
                              <p className="text-gray-600 whitespace-pre-line">{ex.instructions}</p>
                              {ex.coachingCues?.length > 0 && (
                                <ul className="list-disc pl-4 text-emerald-800 space-y-1">
                                  {ex.coachingCues.map((c, i) => (
                                    <li key={i}>{c}</li>
                                  ))}
                                </ul>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Dual-Note Evaluation Section: Shared Coach Note + Private Personal Note */}
              {evalSavedMsg && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">
                  {evalSavedMsg}
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {/* 1. Shared Coach Note (Visible to all coaches & next week's rotating coach) */}
                <div className="bg-white border border-gray-200 rounded-2xl p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <MessageSquare className="w-4 h-4 text-blue-600" />
                      <h3 className="text-sm font-bold text-gray-900">
                        Shared Coach Evaluation
                      </h3>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[10px] font-semibold">
                      Visible to all coaches
                    </span>
                  </div>

                  {/* Star Rating */}
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-semibold text-gray-600 mr-1">Overall:</span>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setMySharedRating(n)}
                        className="cursor-pointer"
                      >
                        <Star
                          className={`w-5 h-5 ${
                            n <= mySharedRating
                              ? 'text-amber-400 fill-amber-400'
                              : 'text-gray-300'
                          }`}
                        />
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs">
                    {(
                      [
                        ['Intensity', myIntensity, setMyIntensity],
                        ['Engagement', myEngagement, setMyEngagement],
                        ['Progression', myProgression, setMyProgression],
                      ] as const
                    ).map(([lbl, val, setter]) => (
                      <div key={lbl} className="rounded-lg bg-gray-50 p-2 border border-gray-100">
                        <div className="text-[10px] font-semibold text-gray-500">{lbl}</div>
                        <select
                          value={val}
                          onChange={(e) => setter(Number(e.target.value))}
                          className="mt-1 w-full bg-white border border-gray-200 rounded px-1.5 py-1 text-xs font-bold"
                        >
                          {[1, 2, 3, 4, 5].map((n) => (
                            <option key={n} value={n}>
                              {n}/5
                            </option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Coach Feedback (How did the session go?)
                    </label>
                    <textarea
                      rows={3}
                      value={myCoachNote}
                      onChange={(e) => setMyCoachNote(e.target.value)}
                      placeholder="What worked well, where players struggled, group energy..."
                      className="w-full rounded-xl border border-gray-200 px-3 py-2 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Handoff Note for Next Week’s Coach
                    </label>
                    <input
                      value={myNextWeekRec}
                      onChange={(e) => setMyNextWeekRec(e.target.value)}
                      placeholder="e.g. Repeat 15 min of serve-receive seams next week"
                      className="w-full rounded-xl border border-gray-200 px-3 py-2 text-xs"
                    />
                  </div>

                  <button
                    onClick={saveSharedEvaluation}
                    className="w-full py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    Save Shared Coach Note
                  </button>

                  {/* Other Coaches' Shared Evaluations */}
                  {sharedEvals.length > 0 && (
                    <div className="pt-3 border-t border-gray-100 space-y-2">
                      <div className="text-[11px] font-bold uppercase text-gray-400">
                        All Coach Views ({sharedEvals.length})
                      </div>
                      {sharedEvals.map((ev) => (
                        <div
                          key={ev.coachUid}
                          className="p-3 rounded-xl bg-gray-50 border border-gray-100 text-xs space-y-1"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-gray-900">{ev.coachName}</span>
                            <span className="text-amber-600 font-bold">{ev.rating}/5 ★</span>
                          </div>
                          {ev.coachNote && <p className="text-gray-700">{ev.coachNote}</p>}
                          {ev.nextWeekRecommendations && (
                            <p className="text-blue-700 font-medium">
                              Next week: {ev.nextWeekRecommendations}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* 2. Strictly Private Personal Note (Firestore rule enforces uid == coachUid) */}
                <div className="bg-slate-900 text-white border border-slate-800 rounded-2xl p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Lock className="w-4 h-4 text-amber-400" />
                      <h3 className="text-sm font-bold">My Personal Note</h3>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-semibold">
                      Private to you only
                    </span>
                  </div>

                  <p className="text-xs text-slate-400 leading-relaxed">
                    Every coach sees a session differently. Your personal rating and reflection are
                    protected by Firestore rules so no other coach can read them.
                  </p>

                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-semibold text-slate-300 mr-1">My Rating:</span>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setMyPersonalRating(n)}
                        className="cursor-pointer"
                      >
                        <Star
                          className={`w-5 h-5 ${
                            n <= myPersonalRating
                              ? 'text-amber-400 fill-amber-400'
                              : 'text-slate-600'
                          }`}
                        />
                      </button>
                    ))}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Personal Reflections
                    </label>
                    <textarea
                      rows={6}
                      value={myPersonalNote}
                      onChange={(e) => setMyPersonalNote(e.target.value)}
                      placeholder="Private notes on what you want to tweak next time you run these drills..."
                      className="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-xs text-white placeholder:text-slate-500"
                    />
                  </div>

                  <button
                    onClick={savePersonalNote}
                    className="w-full py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold cursor-pointer"
                  >
                    Save Private Personal Note
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Fullscreen Split-Pane Training Builder Modal (ClickUp Planner + Rotating Coach Continuity) */}
      {builderOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
          <div className="bg-white rounded-2xl border border-gray-200 w-full max-w-7xl h-[92vh] flex flex-col overflow-hidden shadow-2xl">
            {/* Builder Top Bar */}
            <div className="px-5 py-3.5 border-b border-gray-200 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 flex-wrap flex-1">
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Training title…"
                  className="font-bold text-base text-gray-900 border border-gray-200 rounded-xl px-3 py-1.5 min-w-[220px] flex-1 max-w-md"
                />
                <select
                  value={section}
                  onChange={(e) => setSection(e.target.value as SectionTier)}
                  className="rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-xs font-bold"
                >
                  {SECTION_TIERS.map((t) => (
                    <option key={t} value={t}>
                      {SECTION_META[t].label}
                    </option>
                  ))}
                </select>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="rounded-xl border border-gray-200 px-3 py-1.5 text-xs font-medium"
                />
              </div>

              <div className="flex items-center gap-2">
                <div
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
                    builderTimeline.isOverBudget
                      ? 'bg-red-100 text-red-700'
                      : builderTimeline.totalMinutes === 105
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-blue-50 text-blue-700'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>
                    {builderTimeline.totalMinutes} / {SESSION_DURATION_MINUTES} min
                  </span>
                </div>
                <button
                  onClick={handleSaveTraining}
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  {saving ? 'Saving…' : 'Save Training'}
                </button>
                <button
                  onClick={() => setBuilderOpen(false)}
                  className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* 3-Pane Workspace: Previous Training Handoff | 19:00-20:45 Timeline | Exercise Picker */}
            <div className="flex-1 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
              {/* Pane 1: Previous Training Continuity for this Section */}
              <div className="lg:col-span-3 border-r border-gray-200 bg-amber-50/30 p-4 overflow-y-auto space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
                  <History className="w-4 h-4 text-amber-600" />
                  <span>Previous {SECTION_META[section].label} Trainings</span>
                </div>
                <p className="text-[11px] text-gray-600">
                  Check what the previous coach worked on with {SECTION_META[section].label} so you
                  build progression without repeating drills.
                </p>

                {previousForBuilderSection.length === 0 ? (
                  <div className="p-3 rounded-xl bg-white border border-gray-200 text-xs text-gray-400">
                    No prior {SECTION_META[section].label} training logged yet.
                  </div>
                ) : (
                  previousForBuilderSection.map((prev) => {
                    const evals = handoffNotes[prev.id] || [];
                    return (
                      <div
                        key={prev.id}
                        className="p-3 rounded-xl bg-white border border-amber-200/80 space-y-2 text-xs"
                      >
                        <div className="flex items-center justify-between text-[11px] text-gray-500">
                          <strong>{prev.date}</strong>
                          <span>{prev.coachName}</span>
                        </div>
                        <div className="font-bold text-gray-900">{prev.title}</div>
                        <div className="flex flex-wrap gap-1">
                          {prev.focusSkills.map((sk) => (
                            <span
                              key={sk}
                              className="px-1.5 py-0.5 rounded bg-amber-100/70 text-amber-900 text-[10px] font-semibold"
                            >
                              {SKILL_META[sk]?.label}
                            </span>
                          ))}
                        </div>
                        <ul className="text-[11px] text-gray-600 list-disc pl-4 space-y-0.5">
                          {prev.blocks.slice(0, 5).map((b) => (
                            <li key={b.blockId} className="truncate">
                              {b.title} ({b.durationMinutes}m)
                            </li>
                          ))}
                        </ul>
                        {evals.length > 0 && (
                          <div className="pt-2 border-t border-gray-100 space-y-1">
                            {evals.map((ev) => (
                              <div key={ev.coachUid} className="text-[11px]">
                                <span className="font-bold text-blue-700">
                                  {ev.coachName} ({ev.rating}/5):
                                </span>{' '}
                                <span className="text-gray-700">
                                  {ev.nextWeekRecommendations || ev.coachNote}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              {/* Pane 2: 19:00-20:45 Timeline Builder */}
              <div className="lg:col-span-5 p-4 overflow-y-auto space-y-3 bg-[#F9FAFB]">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-gray-700">
                    19:00–20:45 Sequence ({blocks.length} exercises)
                  </span>
                  <span
                    className={`font-semibold ${
                      builderTimeline.isOverBudget ? 'text-red-600' : 'text-gray-500'
                    }`}
                  >
                    {builderTimeline.remainingMinutes >= 0
                      ? `${builderTimeline.remainingMinutes} min remaining`
                      : `${Math.abs(builderTimeline.remainingMinutes)} min over 20:45!`}
                  </span>
                </div>

                {builderTimeline.items.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-gray-300 bg-white p-8 text-center text-xs text-gray-500">
                    Click <strong>+ Add</strong> on any exercise in the catalogue on the right to
                    assemble your 105-minute training.
                  </div>
                ) : (
                  builderTimeline.items.map((blk, idx) => (
                    <div
                      key={blk.blockId}
                      className={`p-3 rounded-xl bg-white border space-y-2 ${
                        blk.overflowsBudget ? 'border-red-300' : 'border-gray-200'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-bold tabular-nums text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                              {blk.startClock}–{blk.endClock}
                            </span>
                            <span className="text-xs font-bold text-gray-900 truncate">
                              {blk.title}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => moveBlock(idx, -1)}
                            className="p-1 rounded hover:bg-gray-100 text-gray-500 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveBlock(idx, 1)}
                            className="p-1 rounded hover:bg-gray-100 text-gray-500 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setBlocks((prev) => prev.filter((b) => b.blockId !== blk.blockId))
                            }
                            className="p-1 rounded hover:bg-red-50 text-red-500 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min={3}
                          max={60}
                          value={blk.durationMinutes}
                          onChange={(e) =>
                            setBlocks((prev) =>
                              prev.map((b) =>
                                b.blockId === blk.blockId
                                  ? { ...b, durationMinutes: Math.max(3, Number(e.target.value) || 5) }
                                  : b
                              )
                            )
                          }
                          className="w-16 rounded-lg border border-gray-200 px-2 py-1 text-xs font-semibold"
                        />
                        <span className="text-[11px] text-gray-400">min</span>
                        <input
                          value={blk.customNotes}
                          onChange={(e) =>
                            setBlocks((prev) =>
                              prev.map((b) =>
                                b.blockId === blk.blockId
                                  ? { ...b, customNotes: e.target.value }
                                  : b
                              )
                            )
                          }
                          placeholder="Custom coaching focus for tonight…"
                          className="flex-1 rounded-lg border border-gray-200 px-2.5 py-1 text-xs"
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Pane 3: Searchable Exercise Catalogue Picker */}
              <div className="lg:col-span-4 border-l border-gray-200 p-4 overflow-y-auto space-y-3 bg-white">
                <div className="relative">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    value={pickerSearch}
                    onChange={(e) => setPickerSearch(e.target.value)}
                    placeholder="Filter catalogue drills…"
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-200 text-xs"
                  />
                </div>
                <div className="space-y-2">
                  {pickerExercises.map((ex) => {
                    const fitsSection = ex.recommendedSections.includes(section);
                    return (
                      <div
                        key={ex.id}
                        className="p-3 rounded-xl border border-gray-200 hover:border-blue-300 flex items-start justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-gray-900 leading-snug">
                            {ex.title}
                          </div>
                          <div className="mt-1 flex items-center gap-1.5 flex-wrap text-[10px] text-gray-500">
                            <span className="font-semibold text-blue-600">
                              {ex.durationMinutes}m
                            </span>
                            <span>
                              · {ex.playersMin}–{ex.playersMax}p
                            </span>
                            {fitsSection && (
                              <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold">
                                {SECTION_META[section].label} ✓
                              </span>
                            )}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => addExerciseToBlocks(ex)}
                          className="px-2.5 py-1.5 rounded-lg bg-gray-900 hover:bg-blue-600 text-white text-[11px] font-semibold shrink-0 cursor-pointer"
                        >
                          + Add
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
