import React, { useState } from 'react';
import { Compass, Plus, RotateCcw, Save, Trash2 } from 'lucide-react';
import { CourtSimulator, createEmptyCourtScene } from '../components/CourtSimulator';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { SECTION_META, SECTION_TIERS } from '../lib/volleyball';
import type { CourtScene, CourtScenePreset, SectionTier } from '../types/models';

function deepCloneScene(s: CourtScene): CourtScene {
  return JSON.parse(JSON.stringify(s));
}

export function CourtSimulatorPage() {
  const { user, can } = useAuth();
  const { courtScenes, saveCourtScene, deleteCourtScene } = useData();

  const [selectedPresetId, setSelectedPresetId] = useState<string | null>(null);
  const [title, setTitle] = useState('Schéma tactique personnalisé');
  const [description, setDescription] = useState(
    'Déplacez les joueurs, tracez les passes/courses/attaques, ajoutez des étapes et cliquez sur Lire pour animer la situation.'
  );
  const [sections, setSections] = useState<SectionTier[]>(['silver', 'or']);
  const [initialScene, setInitialScene] = useState<CourtScene>(() => createEmptyCourtScene());
  const [scene, setScene] = useState<CourtScene>(() => deepCloneScene(initialScene));
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const canSavePreset = selectedPresetId
    ? can('exercises', 'edit') || can('trainings', 'edit')
    : can('exercises', 'create') || can('trainings', 'create');
  const canDeletePreset = can('exercises', 'delete');

  const loadPreset = (preset: CourtScenePreset) => {
    const snap = deepCloneScene(preset.scene);
    setSelectedPresetId(preset.id);
    setTitle(preset.title);
    setDescription(preset.description);
    setSections(preset.recommendedSections || ['bronze', 'silver', 'or']);
    setInitialScene(snap);
    setScene(deepCloneScene(snap));
    setFeedback(null);
  };

  const startFresh = () => {
    const fresh = createEmptyCourtScene();
    setSelectedPresetId(null);
    setTitle('Nouveau schéma tactique');
    setDescription('');
    setSections(['bronze', 'silver', 'or']);
    setInitialScene(fresh);
    setScene(deepCloneScene(fresh));
    setFeedback(null);
  };

  const handleResetToOrigin = () => {
    setScene(deepCloneScene(initialScene));
    setFeedback('Positions réinitialisées au placement d’origine.');
    setTimeout(() => setFeedback(null), 2500);
  };

  const handleSave = async () => {
    if (!user || !title.trim() || !canSavePreset) return;
    setSaving(true);
    setFeedback(null);
    try {
      const existing = selectedPresetId
        ? courtScenes.find((c) => c.id === selectedPresetId)
        : undefined;
      const id = selectedPresetId || `scene_${Date.now().toString(36)}`;
      await saveCourtScene({
        id,
        title: title.trim(),
        category: existing?.category || 'tactical',
        recommendedSections: sections.length ? sections : ['bronze', 'silver', 'or'],
        description: description.trim(),
        scene,
        createdBy: existing?.createdBy || user.uid,
      });
      setSelectedPresetId(id);
      setInitialScene(deepCloneScene(scene));
      setFeedback('Schéma tactique enregistré dans Firestore !');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!canDeletePreset) return;
    if (!window.confirm('Supprimer ce schéma tactique enregistré ?')) return;
    await deleteCourtScene(id);
    if (selectedPresetId === id) startFresh();
  };

  const toggleSection = (tier: SectionTier) => {
    setSections((prev) =>
      prev.includes(tier) ? prev.filter((t) => t !== tier) : [...prev, tier]
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Simulateur de Terrain Volleyball
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Testez vos placements, animez les rotations et exercices étape par étape, et revenez à
            la position initiale en un clic.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleResetToOrigin}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-300 hover:bg-amber-100 text-amber-900 text-xs font-semibold cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Réinitialiser les positions
          </button>
          <button
            onClick={startFresh}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-gray-200 hover:bg-gray-50 text-gray-800 text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Terrain vierge (6 joueurs)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Atelier terrain interactif */}
        <div className="xl:col-span-8 space-y-4">
          <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
              <div className="sm:col-span-7">
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-gray-400 mb-1">
                  Titre du schéma / exercice
                </label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  maxLength={120}
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm font-semibold text-gray-900"
                />
              </div>
              <div className="sm:col-span-5 flex items-center justify-between sm:justify-end gap-2">
                <div className="flex gap-1">
                  {SECTION_TIERS.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => toggleSection(t)}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer border ${
                        sections.includes(t)
                          ? `${SECTION_META[t].badgeBg} ${SECTION_META[t].badgeText} ${SECTION_META[t].border}`
                          : 'bg-white text-gray-400 border-gray-200'
                      }`}
                    >
                      {SECTION_META[t].label}
                    </button>
                  ))}
                </div>
                {canSavePreset && (
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    {saving ? 'Enregistrement…' : 'Enregistrer'}
                  </button>
                )}
              </div>
            </div>

            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Note courte expliquant cette rotation ou ce déplacement…"
              className="w-full rounded-xl border border-gray-200 px-3 py-1.5 text-xs text-gray-600"
            />

            {feedback && (
              <div className="px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-700">
                {feedback}
              </div>
            )}

            <CourtSimulator
              scene={scene}
              initialScene={initialScene}
              onChange={setScene}
              onReset={handleResetToOrigin}
            />

            {/* Légende */}
            <div className="flex flex-wrap items-center gap-4 pt-1 text-[11px] text-gray-500">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-blue-600 inline-block" /> Équipe A
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-red-600 inline-block" /> Équipe B
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-slate-900 border border-amber-400 inline-block" />{' '}
                Coach
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-4 h-0.5 bg-yellow-400 inline-block" /> Trajectoire balle
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-4 h-0.5 border-t-2 border-dashed border-gray-500 inline-block" />{' '}
                Déplacement joueur
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-4 h-0.5 bg-red-500 inline-block" /> Attaque / Service
              </span>
            </div>
          </div>
        </div>

        {/* Schémas tactiques enregistrés */}
        <div className="xl:col-span-4 space-y-3">
          <div className="bg-white border border-gray-200 rounded-2xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <Compass className="w-4 h-4 text-blue-600" />
              <h2 className="text-sm font-bold text-gray-900">
                Schémas tactiques ({courtScenes.length})
              </h2>
            </div>

            <div className="space-y-2.5 max-h-[620px] overflow-y-auto pr-1">
              {courtScenes.map((preset) => {
                const isSelected = selectedPresetId === preset.id;
                return (
                  <div
                    key={preset.id}
                    onClick={() => loadPreset(preset)}
                    className={`p-3 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'border-blue-500 bg-blue-50/40 ring-1 ring-blue-500/20'
                        : 'border-gray-200 hover:border-blue-300 bg-gray-50/50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-xs font-bold text-gray-900 leading-snug">
                        {preset.title}
                      </div>
                      {canDeletePreset && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(preset.id);
                          }}
                          className="p-1 rounded text-gray-400 hover:text-red-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <p className="text-[11px] text-gray-500 mt-1 line-clamp-2">
                      {preset.description}
                    </p>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex gap-1">
                        {preset.recommendedSections?.map((t) => (
                          <span
                            key={t}
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${SECTION_META[t].badgeBg} ${SECTION_META[t].badgeText}`}
                          >
                            {SECTION_META[t].label}
                          </span>
                        ))}
                      </div>
                      <span className="text-[10px] font-semibold text-blue-600">
                        {preset.scene?.frames?.length || 1} étape
                        {(preset.scene?.frames?.length || 1) > 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
