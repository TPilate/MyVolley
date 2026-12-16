import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Circle,
  CopyPlus,
  Eye,
  Grid,
  MousePointer2,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Square,
  Trash2,
  Undo2,
} from 'lucide-react';
import type {
  CourtArrowKind,
  CourtFrame,
  CourtScene,
  CourtToken,
  CourtTokenType,
} from '../types/models';

interface CourtSimulatorProps {
  scene: CourtScene;
  initialScene?: CourtScene;
  onChange?: (next: CourtScene) => void;
  onReset?: () => void;
  readOnly?: boolean;
  compact?: boolean;
}

type ToolMode =
  | 'select'
  | 'arrow_ball'
  | 'arrow_move'
  | 'arrow_attack'
  | 'zone';

const TOKEN_STYLE: Record<
  CourtTokenType,
  { fill: string; stroke: string; text: string; r: number; defaultLabel: string }
> = {
  playerA: { fill: '#2563EB', stroke: '#FFFFFF', text: '#FFFFFF', r: 4.3, defaultLabel: 'J' },
  playerB: { fill: '#DC2626', stroke: '#FFFFFF', text: '#FFFFFF', r: 4.3, defaultLabel: 'B' },
  coach: { fill: '#0F172A', stroke: '#FBBF24', text: '#FDE68A', r: 4.4, defaultLabel: 'C' },
  ball: { fill: '#FACC15', stroke: '#1E3A8A', text: '#1E3A8A', r: 2.8, defaultLabel: '' },
  cart: { fill: '#334155', stroke: '#E2E8F0', text: '#FFFFFF', r: 3.6, defaultLabel: '⊞' },
  cone: { fill: '#F97316', stroke: '#FFFFFF', text: '#FFFFFF', r: 3.2, defaultLabel: '▲' },
};

const ARROW_COLOR: Record<CourtArrowKind, string> = {
  ball: '#FEF08A',
  move: '#FFFFFF',
  attack: '#EF4444',
};

export function createEmptyCourtScene(): CourtScene {
  return {
    viewMode: 'full',
    showZones: true,
    frames: [
      {
        id: 'f1',
        label: '1. Placement initial',
        tokens: [
          { id: 'p4', type: 'playerA', label: 'R4', x: 74, y: 24 },
          { id: 'p3', type: 'playerA', label: 'C', x: 76, y: 50 },
          { id: 'p2', type: 'playerA', label: 'Pt', x: 74, y: 76 },
          { id: 'p5', type: 'playerA', label: 'L', x: 34, y: 26 },
          { id: 'p6', type: 'playerA', label: 'P6', x: 30, y: 50 },
          { id: 'p1', type: 'playerA', label: 'P', x: 36, y: 74 },
          { id: 'b1', type: 'ball', label: '', x: 168, y: 50 },
          { id: 'c1', type: 'coach', label: 'C', x: 90, y: 6 },
        ],
        arrows: [],
        zones: [],
      },
    ],
  };
}

function cloneScene(s: CourtScene): CourtScene {
  return JSON.parse(JSON.stringify(s));
}

export function CourtSimulator({
  scene,
  initialScene,
  onChange,
  onReset,
  readOnly = false,
  compact = false,
}: CourtSimulatorProps) {
  const safeScene: CourtScene =
    scene && scene.frames && scene.frames.length > 0 ? scene : createEmptyCourtScene();

  // Keep a fallback initial snapshot in case the parent doesn't supply initialScene
  const fallbackInitialRef = useRef<CourtScene>(cloneScene(initialScene || safeScene));
  useEffect(() => {
    if (initialScene) {
      fallbackInitialRef.current = cloneScene(initialScene);
    }
  }, [initialScene]);

  const [activeFrameIdx, setActiveFrameIdx] = useState(0);
  const [tool, setTool] = useState<ToolMode>('select');
  const [selectedTokenId, setSelectedTokenId] = useState<string | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [draftArrow, setDraftArrow] = useState<{
    x1: number;
    y1: number;
    x2: number;
    y2: number;
  } | null>(null);
  const [draftZone, setDraftZone] = useState<{
    x1: number;
    y1: number;
    x2: number;
    y2: number;
  } | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [playProgress, setPlayProgress] = useState(0);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const frameCount = safeScene.frames.length;
  const clampedIdx = Math.min(activeFrameIdx, frameCount - 1);
  const activeFrame: CourtFrame = safeScene.frames[clampedIdx];

  useEffect(() => {
    if (activeFrameIdx >= frameCount) {
      setActiveFrameIdx(Math.max(0, frameCount - 1));
    }
  }, [activeFrameIdx, frameCount]);

  useEffect(() => {
    if (!isPlaying || frameCount < 2) {
      setIsPlaying(false);
      return;
    }
    let rafId = 0;
    let lastTime = performance.now();
    const speedFramesPerSec = 0.7;

    const tick = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      setPlayProgress((prev) => {
        const next = prev + dt * speedFramesPerSec;
        return next >= frameCount - 1 ? 0 : next;
      });
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, frameCount]);

  const renderedFrame = useMemo(() => {
    if (!isPlaying || frameCount < 2) {
      return activeFrame;
    }
    const baseIdx = Math.min(Math.floor(playProgress), frameCount - 2);
    const t = playProgress - baseIdx;
    const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    const fA = safeScene.frames[baseIdx];
    const fB = safeScene.frames[baseIdx + 1];
    const bMap = new Map(fB.tokens.map((tk) => [tk.id, tk]));

    const tokens: CourtToken[] = fA.tokens.map((tk) => {
      const target = bMap.get(tk.id);
      if (!target) return tk;
      return {
        ...tk,
        x: tk.x + (target.x - tk.x) * ease,
        y: tk.y + (target.y - tk.y) * ease,
      };
    });
    return {
      ...fA,
      tokens,
    };
  }, [isPlaying, frameCount, playProgress, safeScene.frames, activeFrame]);

  const updateFrame = (updater: (f: CourtFrame) => CourtFrame) => {
    if (!onChange || readOnly) return;
    const nextFrames = safeScene.frames.map((f, idx) => (idx === clampedIdx ? updater(f) : f));
    onChange({ ...safeScene, frames: nextFrames });
  };

  const toSvgCoords = (e: React.PointerEvent<SVGSVGElement>): { x: number; y: number } => {
    const svg = svgRef.current;
    if (!svg) return { x: 90, y: 50 };
    const rect = svg.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 180;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    return {
      x: Math.max(3, Math.min(177, Math.round(x * 10) / 10)),
      y: Math.max(3, Math.min(97, Math.round(y * 10) / 10)),
    };
  };

  const handleSvgPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (readOnly || isPlaying) return;
    const pt = toSvgCoords(e);
    if (tool.startsWith('arrow_')) {
      setDraftArrow({ x1: pt.x, y1: pt.y, x2: pt.x, y2: pt.y });
      return;
    }
    if (tool === 'zone') {
      setDraftZone({ x1: pt.x, y1: pt.y, x2: pt.x, y2: pt.y });
      return;
    }
    setSelectedTokenId(null);
  };

  const handleSvgPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (readOnly || isPlaying) return;
    const pt = toSvgCoords(e);
    if (draggingId) {
      updateFrame((f) => ({
        ...f,
        tokens: f.tokens.map((tk) => (tk.id === draggingId ? { ...tk, x: pt.x, y: pt.y } : tk)),
      }));
      return;
    }
    if (draftArrow) {
      setDraftArrow((prev) => (prev ? { ...prev, x2: pt.x, y2: pt.y } : null));
    }
    if (draftZone) {
      setDraftZone((prev) => (prev ? { ...prev, x2: pt.x, y2: pt.y } : null));
    }
  };

  const handleSvgPointerUp = () => {
    if (draggingId) {
      setDraggingId(null);
    }
    if (draftArrow) {
      const dist = Math.hypot(draftArrow.x2 - draftArrow.x1, draftArrow.y2 - draftArrow.y1);
      if (dist >= 4) {
        const kind = tool.replace('arrow_', '') as CourtArrowKind;
        updateFrame((f) => ({
          ...f,
          arrows: [
            ...f.arrows,
            {
              id: `a_${Date.now().toString(36)}`,
              kind,
              from: { x: draftArrow.x1, y: draftArrow.y1 },
              to: { x: draftArrow.x2, y: draftArrow.y2 },
            },
          ],
        }));
      }
      setDraftArrow(null);
    }
    if (draftZone) {
      const w = Math.abs(draftZone.x2 - draftZone.x1);
      const h = Math.abs(draftZone.y2 - draftZone.y1);
      if (w >= 5 && h >= 5) {
        updateFrame((f) => ({
          ...f,
          zones: [
            ...f.zones,
            {
              id: `z_${Date.now().toString(36)}`,
              x: Math.min(draftZone.x1, draftZone.x2),
              y: Math.min(draftZone.y1, draftZone.y2),
              width: w,
              height: h,
              label: 'Cible',
              color: 'rgba(37, 99, 235, 0.24)',
            },
          ],
        }));
      }
      setDraftZone(null);
    }
  };

  const addToken = (type: CourtTokenType) => {
    if (readOnly || !onChange) return;
    setIsPlaying(false);
    setTool('select');
    const existingOfType = activeFrame.tokens.filter((t) => t.type === type).length;
    const label =
      type === 'playerA' || type === 'playerB'
        ? String(existingOfType + 1)
        : TOKEN_STYLE[type].defaultLabel;
    const newTok: CourtToken = {
      id: `tk_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
      type,
      label,
      x: type === 'playerB' ? 128 : type === 'coach' ? 90 : 56,
      y: 25 + ((existingOfType * 13) % 52),
    };
    updateFrame((f) => ({ ...f, tokens: [...f.tokens, newTok] }));
    setSelectedTokenId(newTok.id);
  };

  const deleteSelectedToken = () => {
    if (!selectedTokenId) return;
    updateFrame((f) => ({
      ...f,
      tokens: f.tokens.filter((t) => t.id !== selectedTokenId),
    }));
    setSelectedTokenId(null);
  };

  const undoLastDrawing = () => {
    updateFrame((f) => {
      if (f.arrows.length > 0) return { ...f, arrows: f.arrows.slice(0, -1) };
      if (f.zones.length > 0) return { ...f, zones: f.zones.slice(0, -1) };
      return f;
    });
  };

  const handleResetPositions = () => {
    if (readOnly) return;
    setIsPlaying(false);
    setPlayProgress(0);
    setActiveFrameIdx(0);
    setSelectedTokenId(null);
    if (onReset) {
      onReset();
    } else if (onChange) {
      onChange(cloneScene(initialScene || fallbackInitialRef.current));
    }
  };

  const addKeyframe = () => {
    if (!onChange || readOnly) return;
    setIsPlaying(false);
    const cloned: CourtFrame = {
      id: `f_${Date.now().toString(36)}`,
      label: `${frameCount + 1}. Étape suivante`,
      tokens: activeFrame.tokens.map((t) => ({ ...t })),
      arrows: [],
      zones: activeFrame.zones.map((z) => ({ ...z })),
    };
    const nextFrames = [...safeScene.frames, cloned];
    onChange({ ...safeScene, frames: nextFrames });
    setActiveFrameIdx(nextFrames.length - 1);
  };

  const deleteActiveFrame = () => {
    if (!onChange || readOnly || frameCount <= 1) return;
    const nextFrames = safeScene.frames.filter((_, i) => i !== clampedIdx);
    onChange({ ...safeScene, frames: nextFrames });
    setActiveFrameIdx(Math.max(0, clampedIdx - 1));
  };

  const rotateTeamAClockwise = () => {
    const teamA = activeFrame.tokens.filter((t) => t.type === 'playerA');
    if (teamA.length < 2) return;
    const cx = 52;
    const cy = 50;
    const ordered = [...teamA].sort(
      (a, b) => Math.atan2(a.y - cy, a.x - cx) - Math.atan2(b.y - cy, b.x - cx)
    );
    const nextPos = new Map<string, { x: number; y: number }>();
    ordered.forEach((tk, idx) => {
      const target = ordered[(idx + 1) % ordered.length];
      nextPos.set(tk.id, { x: target.x, y: target.y });
    });
    updateFrame((f) => ({
      ...f,
      tokens: f.tokens.map((tk) => {
        const pos = nextPos.get(tk.id);
        return pos ? { ...tk, x: pos.x, y: pos.y } : tk;
      }),
    }));
  };

  const selectedToken = activeFrame.tokens.find((t) => t.id === selectedTokenId) || null;

  return (
    <div className="space-y-2.5">
      {/* Barre d'outils éditeur */}
      {!readOnly && (
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-2.5 flex flex-wrap items-center justify-between gap-2">
          {/* Modes d'interaction */}
          <div className="flex items-center gap-1 flex-wrap">
            {(
              [
                { id: 'select', label: 'Déplacer', icon: MousePointer2 },
                { id: 'arrow_ball', label: 'Passe / Balle', icon: ArrowRight },
                { id: 'arrow_move', label: 'Course', icon: ArrowRight },
                { id: 'arrow_attack', label: 'Attaque', icon: ArrowRight },
                { id: 'zone', label: 'Zone', icon: Square },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setTool(item.id);
                  }}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                    tool === item.id
                      ? 'bg-gray-900 text-white'
                      : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Ajout pions + Rotation + Réinitialiser */}
          <div className="flex items-center gap-1 flex-wrap">
            <button
              type="button"
              onClick={() => addToken('playerA')}
              className="px-2 py-1.5 rounded-lg bg-blue-600 text-white text-[11px] font-semibold hover:bg-blue-700 cursor-pointer"
            >
              + Équipe A
            </button>
            <button
              type="button"
              onClick={() => addToken('playerB')}
              className="px-2 py-1.5 rounded-lg bg-red-600 text-white text-[11px] font-semibold hover:bg-red-700 cursor-pointer"
            >
              + Équipe B
            </button>
            <button
              type="button"
              onClick={() => addToken('coach')}
              className="px-2 py-1.5 rounded-lg bg-slate-800 text-amber-200 text-[11px] font-semibold hover:bg-slate-900 cursor-pointer"
            >
              + Coach
            </button>
            <button
              type="button"
              onClick={() => addToken('ball')}
              className="px-2 py-1.5 rounded-lg bg-yellow-400 text-blue-950 text-[11px] font-semibold hover:bg-yellow-300 cursor-pointer"
            >
              + Ballon
            </button>
            <button
              type="button"
              onClick={() => addToken('cone')}
              className="px-2 py-1.5 rounded-lg bg-orange-500 text-white text-[11px] font-semibold hover:bg-orange-600 cursor-pointer"
            >
              + Plot
            </button>
            <button
              type="button"
              onClick={rotateTeamAClockwise}
              title="Rotation horaire de l'équipe A"
              className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-white border border-gray-200 text-gray-700 hover:bg-gray-100 text-[11px] font-semibold cursor-pointer"
            >
              <RotateCw className="w-3.5 h-3.5" />
              Rotation
            </button>
            <button
              type="button"
              onClick={handleResetPositions}
              title="Remettre tous les joueurs à leur position d'origine"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-50 border border-amber-300 text-amber-900 hover:bg-amber-100 text-[11px] font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Réinitialiser
            </button>
            <button
              type="button"
              onClick={undoLastDrawing}
              title="Annuler la dernière flèche ou zone"
              className="p-1.5 rounded-lg bg-white border border-gray-200 text-gray-600 hover:bg-gray-100 cursor-pointer"
            >
              <Undo2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onChange?.({ ...safeScene, showZones: !safeScene.showZones })}
              title="Afficher / masquer les zones 1 à 6"
              className={`p-1.5 rounded-lg border cursor-pointer ${
                safeScene.showZones
                  ? 'bg-blue-50 border-blue-200 text-blue-700'
                  : 'bg-white border-gray-200 text-gray-500'
              }`}
            >
              <Grid className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Bandeau pion sélectionné */}
      {!readOnly && selectedToken && (
        <div className="px-3 py-2 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <Circle className="w-3.5 h-3.5 text-blue-600 fill-blue-600" />
            <span className="font-semibold text-blue-900">Étiquette du pion sélectionné :</span>
            <input
              value={selectedToken.label}
              maxLength={4}
              onChange={(e) =>
                updateFrame((f) => ({
                  ...f,
                  tokens: f.tokens.map((t) =>
                    t.id === selectedToken.id ? { ...t, label: e.target.value } : t
                  ),
                }))
              }
              className="w-16 px-2 py-0.5 rounded-md border border-blue-300 bg-white text-gray-900 font-bold text-xs"
            />
          </div>
          <button
            type="button"
            onClick={deleteSelectedToken}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white border border-red-200 text-red-600 hover:bg-red-50 font-semibold cursor-pointer"
          >
            <Trash2 className="w-3 h-3" />
            Supprimer
          </button>
        </div>
      )}

      {/* Terrain réglementaire SVG 9m x 18m */}
      <div className="relative rounded-2xl overflow-hidden border border-slate-300 shadow-sm bg-[#1E4E8C] select-none">
        <svg
          ref={svgRef}
          viewBox="0 0 180 100"
          className={`w-full block touch-none ${
            readOnly ? 'cursor-default' : tool === 'select' ? 'cursor-grab' : 'cursor-crosshair'
          }`}
          onPointerDown={handleSvgPointerDown}
          onPointerMove={handleSvgPointerMove}
          onPointerUp={handleSvgPointerUp}
          onPointerLeave={handleSvgPointerUp}
        >
          <defs>
            <marker
              id="arrow-ball"
              markerWidth="6"
              markerHeight="6"
              refX="5"
              refY="3"
              orient="auto"
            >
              <path d="M0,0 L6,3 L0,6 Z" fill="#FEF08A" />
            </marker>
            <marker
              id="arrow-move"
              markerWidth="6"
              markerHeight="6"
              refX="5"
              refY="3"
              orient="auto"
            >
              <path d="M0,0 L6,3 L0,6 Z" fill="#FFFFFF" />
            </marker>
            <marker
              id="arrow-attack"
              markerWidth="6"
              markerHeight="6"
              refX="5"
              refY="3"
              orient="auto"
            >
              <path d="M0,0 L6,3 L0,6 Z" fill="#EF4444" />
            </marker>
          </defs>

          <rect x="0" y="0" width="180" height="100" fill="#1E56A0" />

          <rect
            x="15"
            y="12"
            width="150"
            height="76"
            fill="#E8A96B"
            stroke="#FFFFFF"
            strokeWidth="1.2"
          />

          <rect x="65" y="12.6" width="50" height="74.8" fill="#DF9A57" opacity="0.55" />

          <line x1="65" y1="12" x2="65" y2="88" stroke="#FFFFFF" strokeWidth="1" />
          <line x1="115" y1="12" x2="115" y2="88" stroke="#FFFFFF" strokeWidth="1" />
          <line
            x1="65"
            y1="7"
            x2="65"
            y2="12"
            stroke="#FFFFFF"
            strokeWidth="0.7"
            strokeDasharray="1.5 1.5"
          />
          <line
            x1="65"
            y1="88"
            x2="65"
            y2="93"
            stroke="#FFFFFF"
            strokeWidth="0.7"
            strokeDasharray="1.5 1.5"
          />
          <line
            x1="115"
            y1="7"
            x2="115"
            y2="12"
            stroke="#FFFFFF"
            strokeWidth="0.7"
            strokeDasharray="1.5 1.5"
          />
          <line
            x1="115"
            y1="88"
            x2="115"
            y2="93"
            stroke="#FFFFFF"
            strokeWidth="0.7"
            strokeDasharray="1.5 1.5"
          />

          <line x1="90" y1="10" x2="90" y2="90" stroke="#0F172A" strokeWidth="2" />
          <line
            x1="90"
            y1="10"
            x2="90"
            y2="90"
            stroke="#FFFFFF"
            strokeWidth="0.9"
            strokeDasharray="2 2"
          />
          <circle cx="90" cy="11" r="1.4" fill="#EF4444" stroke="#FFFFFF" strokeWidth="0.5" />
          <circle cx="90" cy="89" r="1.4" fill="#EF4444" stroke="#FFFFFF" strokeWidth="0.5" />

          {safeScene.showZones && (
            <g opacity="0.32" fontSize="5" fontWeight="700" fill="#7C2D12" textAnchor="middle">
              <text x="38" y="26">Z5</text>
              <text x="38" y="52">Z6</text>
              <text x="38" y="78">Z1</text>
              <text x="77" y="26">Z4</text>
              <text x="77" y="52">Z3</text>
              <text x="77" y="78">Z2</text>
              <text x="103" y="26">Z2</text>
              <text x="103" y="52">Z3</text>
              <text x="103" y="78">Z4</text>
              <text x="142" y="26">Z1</text>
              <text x="142" y="52">Z6</text>
              <text x="142" y="78">Z5</text>
            </g>
          )}

          {renderedFrame.zones.map((z) => (
            <g key={z.id}>
              <rect
                x={z.x}
                y={z.y}
                width={z.width}
                height={z.height}
                rx="2"
                fill={z.color}
                stroke="rgba(255,255,255,0.65)"
                strokeWidth="0.6"
                strokeDasharray="2 1.5"
              />
              {z.label && (
                <text
                  x={z.x + z.width / 2}
                  y={z.y + z.height / 2 + 1.4}
                  textAnchor="middle"
                  fontSize="3.4"
                  fontWeight="700"
                  fill="#0F172A"
                >
                  {z.label}
                </text>
              )}
            </g>
          ))}

          {draftZone && (
            <rect
              x={Math.min(draftZone.x1, draftZone.x2)}
              y={Math.min(draftZone.y1, draftZone.y2)}
              width={Math.abs(draftZone.x2 - draftZone.x1)}
              height={Math.abs(draftZone.y2 - draftZone.y1)}
              fill="rgba(37,99,235,0.22)"
              stroke="#FFFFFF"
              strokeWidth="0.6"
              strokeDasharray="2 1.5"
            />
          )}

          {renderedFrame.arrows.map((a) => (
            <line
              key={a.id}
              x1={a.from.x}
              y1={a.from.y}
              x2={a.to.x}
              y2={a.to.y}
              stroke={ARROW_COLOR[a.kind]}
              strokeWidth={a.kind === 'attack' ? '1.35' : '1.05'}
              strokeDasharray={a.kind === 'move' ? '2.5 2' : undefined}
              markerEnd={`url(#arrow-${a.kind})`}
              opacity="0.95"
            />
          ))}

          {draftArrow && (
            <line
              x1={draftArrow.x1}
              y1={draftArrow.y1}
              x2={draftArrow.x2}
              y2={draftArrow.y2}
              stroke="#FFFFFF"
              strokeWidth="1.1"
              strokeDasharray="2 2"
              markerEnd="url(#arrow-move)"
            />
          )}

          {renderedFrame.tokens.map((tk) => {
            const st = TOKEN_STYLE[tk.type];
            const isSelected = !readOnly && selectedTokenId === tk.id;
            return (
              <g
                key={tk.id}
                transform={`translate(${tk.x}, ${tk.y})`}
                className={
                  !readOnly && tool === 'select' ? 'cursor-grab active:cursor-grabbing' : ''
                }
                onPointerDown={(e) => {
                  if (readOnly || tool !== 'select' || isPlaying) return;
                  e.stopPropagation();
                  setSelectedTokenId(tk.id);
                  setDraggingId(tk.id);
                }}
              >
                {isSelected && (
                  <circle
                    r={st.r + 1.8}
                    fill="none"
                    stroke="#FACC15"
                    strokeWidth="0.9"
                    strokeDasharray="1.8 1.2"
                  />
                )}
                {tk.type === 'cone' ? (
                  <polygon
                    points={`0,${-st.r} ${st.r},${st.r} ${-st.r},${st.r}`}
                    fill={st.fill}
                    stroke={st.stroke}
                    strokeWidth="0.7"
                  />
                ) : tk.type === 'cart' ? (
                  <rect
                    x={-st.r}
                    y={-st.r}
                    width={st.r * 2}
                    height={st.r * 2}
                    rx="1"
                    fill={st.fill}
                    stroke={st.stroke}
                    strokeWidth="0.7"
                  />
                ) : (
                  <circle r={st.r} fill={st.fill} stroke={st.stroke} strokeWidth="0.9" />
                )}
                {tk.label && tk.type !== 'cone' && (
                  <text
                    y="1.25"
                    textAnchor="middle"
                    fontSize={tk.label.length > 2 ? '2.6' : '3.3'}
                    fontWeight="800"
                    fill={st.text}
                    pointerEvents="none"
                  >
                    {tk.label}
                  </text>
                )}
              </g>
            );
          })}
        </svg>

        {!compact && (
          <div className="absolute bottom-2 left-2.5 px-2.5 py-1 rounded-lg bg-slate-900/75 text-white text-[11px] font-semibold backdrop-blur-xs">
            {isPlaying
              ? `Lecture : ${safeScene.frames[Math.min(Math.floor(playProgress), frameCount - 1)].label}`
              : activeFrame.label}
          </div>
        )}
      </div>

      {/* Frise d'animation multi-étapes */}
      {!compact && (
        <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-gray-200 rounded-xl p-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            {frameCount >= 2 && (
              <button
                type="button"
                onClick={() => {
                  if (isPlaying) {
                    setIsPlaying(false);
                  } else {
                    setPlayProgress(0);
                    setIsPlaying(true);
                  }
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  isPlaying
                    ? 'bg-amber-500 text-white hover:bg-amber-600'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlaying ? 'Pause' : 'Lire'}</span>
              </button>
            )}

            {safeScene.frames.map((f, idx) => (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setActiveFrameIdx(idx);
                }}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                  !isPlaying && idx === clampedIdx
                    ? 'bg-gray-900 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {f.label}
              </button>
            ))}

            {!readOnly && (
              <button
                type="button"
                onClick={addKeyframe}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-dashed border-gray-300 hover:border-blue-500 hover:text-blue-600 text-xs font-semibold text-gray-600 cursor-pointer"
              >
                <CopyPlus className="w-3.5 h-3.5" />
                Ajouter étape
              </button>
            )}
          </div>

          {!readOnly ? (
            <div className="flex items-center gap-2">
              <input
                value={activeFrame.label}
                onChange={(e) => updateFrame((f) => ({ ...f, label: e.target.value }))}
                maxLength={40}
                className="px-2 py-1 rounded-lg border border-gray-200 text-xs w-40"
                placeholder="Nom de l'étape"
              />
              {frameCount > 1 && (
                <button
                  type="button"
                  onClick={deleteActiveFrame}
                  title="Supprimer cette étape"
                  className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2 text-[11px] text-gray-500 px-1">
              <Eye className="w-3.5 h-3.5" />
              <span>Terrain 9m × 18m</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
