export type SectionTier = 'bronze' | 'silver' | 'or';

export type SkillKey = 'spike' | 'pass' | 'serve' | 'set' | 'block' | 'defense';

export type ExercisePhase = 'warmup' | 'technical' | 'tactical' | 'game' | 'cooldown';

export type PlayerPosition = 'all-round' | 'setter' | 'outside' | 'middle' | 'opposite' | 'libero';

export type CoachRole = 'superadmin' | 'coach';

export type CoachStatus = 'pending' | 'active' | 'disabled';

export interface CoachPermissions {
  players: {
    create: boolean;
    edit: boolean;
    delete: boolean;
    editStats: boolean;
  };
  sessions: {
    create: boolean;
    edit: boolean;
    delete: boolean;
    manageAttendance: boolean;
  };
  trainings: {
    create: boolean;
    edit: boolean;
    delete: boolean;
  };
  exercises: {
    create: boolean;
    edit: boolean;
    delete: boolean;
  };
}

export interface CoachProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  role: CoachRole;
  status: CoachStatus;
  permissions: CoachPermissions;
  createdAt?: string;
  updatedAt?: string;
}

export type AllowedCoachPreset = 'head' | 'assistant' | 'observer';

export interface AllowedCoach {
  email: string; // normalized lowercase doc ID
  note: string;
  defaultPreset: AllowedCoachPreset;
  addedBy: string;
  createdAt: string;
}

export interface PlayerStats {
  spike: number;
  pass: number;
  serve: number;
  set: number;
  block: number;
  defense: number;
}

export interface StatSnapshot {
  id: string;
  date: string;
  stats: PlayerStats;
  overallGrade: number;
  recordedByUid: string;
  recordedByName: string;
  note?: string;
}

export interface Player {
  id: string;
  firstName: string;
  lastName: string;
  defaultSection: SectionTier;
  preferredPosition: PlayerPosition;
  stats: PlayerStats;
  overallGrade: number;
  coachGradeOverride?: number | null;
  focusAreas: SkillKey[];
  lastPlayedAt: string | null;
  lastSectionPlayed: SectionTier | null;
  attendanceCount: number;
  coachSummaryNote: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface SessionSectionSlot {
  coachUid: string;
  coachName: string;
  maxPlayers: number; // Always 12
  playerIds: string[];
  trainingId: string | null;
}

export interface Session {
  id: string;
  date: string; // YYYY-MM-DD
  startTime: string; // "19:00"
  endTime: string; // "20:45"
  durationMinutes: number; // 105
  maxPlayers: number; // 36
  status: 'planned' | 'in_progress' | 'completed';
  notes?: string;
  sections: Record<SectionTier, SessionSectionSlot>;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export type CourtTokenType = 'playerA' | 'playerB' | 'coach' | 'ball' | 'cart' | 'cone';
export type CourtArrowKind = 'ball' | 'move' | 'attack';

export interface CourtToken {
  id: string;
  type: CourtTokenType;
  label: string;
  x: number; // 0..180
  y: number; // 0..100
}

export interface CourtArrow {
  id: string;
  kind: CourtArrowKind;
  from: { x: number; y: number };
  to: { x: number; y: number };
}

export interface CourtZone {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
  color: string;
}

export interface CourtFrame {
  id: string;
  label: string;
  tokens: CourtToken[];
  arrows: CourtArrow[];
  zones: CourtZone[];
}

export interface CourtScene {
  viewMode: 'full' | 'half';
  showZones: boolean;
  frames: CourtFrame[];
}

export interface CourtScenePreset {
  id: string;
  title: string;
  category: string;
  recommendedSections: SectionTier[];
  description: string;
  scene: CourtScene;
  createdBy?: string;
  updatedAt?: string;
}

export interface Exercise {
  id: string;
  title: string;
  summary: string;
  instructions: string;
  coachingCues: string[];
  commonMistakes: string[];
  variations: {
    easierForBronze: string;
    harderForOr: string;
  };
  phase: ExercisePhase;
  targetSkills: SkillKey[];
  recommendedSections: SectionTier[];
  durationMinutes: number;
  playersMin: number;
  playersOptimal: number;
  playersMax: number;
  coachesNeeded: number;
  equipment: string[];
  courtScene: CourtScene;
  sourceBook?: string;
  sourceChapter?: string;
  createdBy?: string;
  updatedAt?: string;
}

export interface TrainingBlock {
  blockId: string;
  exerciseId: string;
  title: string;
  phase: ExercisePhase;
  targetSkills: SkillKey[];
  durationMinutes: number;
  customNotes: string;
}

export interface Training {
  id: string;
  title: string;
  section: SectionTier;
  sessionId: string | null;
  date: string; // YYYY-MM-DD
  coachUid: string;
  coachName: string;
  targetDurationMinutes: number; // 105
  focusSkills: SkillKey[];
  blocks: TrainingBlock[];
  isTemplate: boolean;
  summary?: string;
  sharedSummaryRating?: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface CoachEvaluation {
  coachUid: string;
  coachName: string;
  rating: number; // 1..5
  subScores: {
    intensity: number; // 1..5
    engagement: number; // 1..5
    progression: number; // 1..5
  };
  coachNote: string;
  nextWeekRecommendations: string;
  updatedAt: string;
}

export interface PersonalTrainingNote {
  coachUid: string;
  personalRating: number; // 1..5
  personalNote: string;
  updatedAt: string;
}

export interface KnowledgeArticle {
  id: string;
  title: string;
  category:
    | 'technical_skill'
    | 'tactical_system'
    | 'practice_design'
    | 'sports_medicine'
    | 'rules_glossary';
  relatedSkills: SkillKey[];
  targetSections: SectionTier[];
  summary: string;
  keyPrinciples: string[];
  coachingCues: string[];
  commonErrorsAndFixes: Array<{
    error: string;
    cause: string;
    correction: string;
  }>;
  safetyNotes: string[];
  sourceBook: string;
  sourceChapter: string;
  tags: string[];
}

export interface TrainingTemplate {
  id: string;
  title: string;
  section: SectionTier;
  targetDurationMinutes: number;
  focusSkills: SkillKey[];
  summary: string;
  blocks: TrainingBlock[];
}
