import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { seedVolleyballDatabase } from '../lib/seedFirestore';
import {
  clampStat,
  computeFocusAreas,
  computeOverallGrade,
  SECTION_TIERS,
} from '../lib/volleyball';
import { useAuth } from './AuthContext';
import type {
  AllowedCoach,
  AllowedCoachPreset,
  CoachPermissions,
  CoachProfile,
  CoachRole,
  CoachStatus,
  CourtScenePreset,
  Exercise,
  KnowledgeArticle,
  Player,
  PlayerStats,
  SectionTier,
  Session,
  Training,
  TrainingTemplate,
} from '../types/models';

interface DataContextValue {
  players: Player[];
  sessions: Session[];
  exercises: Exercise[];
  trainings: Training[];
  knowledgeArticles: KnowledgeArticle[];
  courtScenes: CourtScenePreset[];
  trainingTemplates: TrainingTemplate[];
  coaches: CoachProfile[];
  allowedCoaches: AllowedCoach[];
  dataLoaded: boolean;
  seeding: boolean;
  seedDatabase: () => Promise<void>;

  // Players
  savePlayer: (
    player: Omit<Player, 'id' | 'overallGrade' | 'focusAreas' | 'createdAt' | 'updatedAt' | 'createdBy'> & {
      id?: string;
    },
    recordSnapshot?: boolean
  ) => Promise<string>;
  deletePlayer: (playerId: string) => Promise<void>;

  // Sessions
  saveSession: (session: Session) => Promise<void>;
  deleteSession: (sessionId: string) => Promise<void>;
  syncSessionAttendanceToPlayers: (session: Session) => Promise<void>;

  // Exercises
  saveExercise: (exercise: Exercise) => Promise<void>;
  deleteExercise: (exerciseId: string) => Promise<void>;

  // Trainings
  saveTraining: (training: Training) => Promise<void>;
  deleteTraining: (trainingId: string) => Promise<void>;

  // Court Scenes
  saveCourtScene: (preset: CourtScenePreset) => Promise<void>;
  deleteCourtScene: (presetId: string) => Promise<void>;

  // Superadmin Coach & Allowlist Management
  updateCoachAccess: (
    targetUid: string,
    updates: { role?: CoachRole; status?: CoachStatus; permissions?: CoachPermissions }
  ) => Promise<void>;
  addAllowedCoachEmail: (
    email: string,
    note: string,
    defaultPreset: AllowedCoachPreset
  ) => Promise<void>;
  removeAllowedCoachEmail: (email: string) => Promise<void>;
}

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({ children }: { children: React.ReactNode }) {
  const { user, coach, isActiveCoach, isSuperAdmin } = useAuth();

  const [players, setPlayers] = useState<Player[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [trainings, setTrainings] = useState<Training[]>([]);
  const [knowledgeArticles, setKnowledgeArticles] = useState<KnowledgeArticle[]>([]);
  const [courtScenes, setCourtScenes] = useState<CourtScenePreset[]>([]);
  const [trainingTemplates, setTrainingTemplates] = useState<TrainingTemplate[]>([]);
  const [coachesRaw, setCoachesRaw] = useState<CoachProfile[]>([]);
  const [privateEmails, setPrivateEmails] = useState<Record<string, string>>({});
  const [allowedCoaches, setAllowedCoaches] = useState<AllowedCoach[]>([]);
  const [loadedFlags, setLoadedFlags] = useState({ exercises: false, knowledge: false });
  const [seeding, setSeeding] = useState(false);
  const autoSeededRef = useRef(false);

  const coaches: CoachProfile[] = coachesRaw.map((c) => ({
    ...c,
    email: privateEmails[c.uid] || c.email || '',
  }));

  useEffect(() => {
    if (!user || !isActiveCoach) {
      setPlayers([]);
      setSessions([]);
      setExercises([]);
      setTrainings([]);
      setKnowledgeArticles([]);
      setCourtScenes([]);
      setTrainingTemplates([]);
      setCoachesRaw([]);
      setPrivateEmails({});
      setAllowedCoaches([]);
      setLoadedFlags({ exercises: false, knowledge: false });
      return;
    }

    const unsubs: Array<() => void> = [];

    unsubs.push(
      onSnapshot(
        collection(db, 'players'),
        (snap) => {
          const list = snap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<Player, 'id'>) }))
            .sort((a, b) => b.overallGrade - a.overallGrade);
          setPlayers(list);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'players')
      )
    );

    unsubs.push(
      onSnapshot(
        collection(db, 'sessions'),
        (snap) => {
          const list = snap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<Session, 'id'>) }))
            .sort((a, b) => b.date.localeCompare(a.date));
          setSessions(list);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'sessions')
      )
    );

    unsubs.push(
      onSnapshot(
        collection(db, 'exercises'),
        (snap) => {
          const list = snap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<Exercise, 'id'>) }))
            .sort((a, b) => a.title.localeCompare(b.title));
          setExercises(list);
          setLoadedFlags((prev) => ({ ...prev, exercises: true }));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'exercises')
      )
    );

    unsubs.push(
      onSnapshot(
        collection(db, 'trainings'),
        (snap) => {
          const list = snap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<Training, 'id'>) }))
            .sort((a, b) => b.date.localeCompare(a.date));
          setTrainings(list);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'trainings')
      )
    );

    unsubs.push(
      onSnapshot(
        collection(db, 'knowledgeArticles'),
        (snap) => {
          const list = snap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<KnowledgeArticle, 'id'>) }))
            .sort((a, b) => a.title.localeCompare(b.title));
          setKnowledgeArticles(list);
          setLoadedFlags((prev) => ({ ...prev, knowledge: true }));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'knowledgeArticles')
      )
    );

    unsubs.push(
      onSnapshot(
        collection(db, 'courtScenes'),
        (snap) => {
          const list = snap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<CourtScenePreset, 'id'>) }))
            .sort((a, b) => a.title.localeCompare(b.title));
          setCourtScenes(list);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'courtScenes')
      )
    );

    unsubs.push(
      onSnapshot(
        collection(db, 'trainingTemplates'),
        (snap) => {
          const list = snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<TrainingTemplate, 'id'>),
          }));
          setTrainingTemplates(list);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'trainingTemplates')
      )
    );

    unsubs.push(
      onSnapshot(
        collection(db, 'coaches'),
        (snap) => {
          const list = snap.docs.map((d) => ({
            uid: d.id,
            email: '',
            ...(d.data() as Omit<CoachProfile, 'uid' | 'email'>),
          }));
          setCoachesRaw(list);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'coaches')
      )
    );

    if (isSuperAdmin) {
      unsubs.push(
        onSnapshot(
          collection(db, 'coaches_private'),
          (snap) => {
            const map: Record<string, string> = {};
            snap.docs.forEach((d) => {
              map[d.id] = String(d.data().email || '');
            });
            setPrivateEmails(map);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'coaches_private')
        )
      );

      unsubs.push(
        onSnapshot(
          collection(db, 'allowedCoaches'),
          (snap) => {
            const list = snap.docs
              .map((d) => ({
                email: d.id,
                ...(d.data() as Omit<AllowedCoach, 'email'>),
              }))
              .sort((a, b) => a.email.localeCompare(b.email));
            setAllowedCoaches(list);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'allowedCoaches')
        )
      );
    }

    return () => {
      unsubs.forEach((u) => u());
    };
  }, [user, isActiveCoach, isSuperAdmin]);

  // Auto-seed the docs/ volleyball knowledge base on first Superadmin load when DB is empty
  useEffect(() => {
    if (
      isSuperAdmin &&
      user &&
      loadedFlags.exercises &&
      loadedFlags.knowledge &&
      exercises.length === 0 &&
      knowledgeArticles.length === 0 &&
      !autoSeededRef.current &&
      !seeding
    ) {
      autoSeededRef.current = true;
      setSeeding(true);
      seedVolleyballDatabase(user.uid).finally(() => setSeeding(false));
    }
  }, [
    isSuperAdmin,
    user,
    loadedFlags.exercises,
    loadedFlags.knowledge,
    exercises.length,
    knowledgeArticles.length,
    seeding,
  ]);

  const seedDatabase = async () => {
    if (!user) return;
    setSeeding(true);
    try {
      const exOwners: Record<string, string> = {};
      exercises.forEach((e) => {
        if (e.createdBy) exOwners[e.id] = e.createdBy;
      });
      const sceneOwners: Record<string, string> = {};
      courtScenes.forEach((c) => {
        if (c.createdBy) sceneOwners[c.id] = c.createdBy;
      });
      await seedVolleyballDatabase(user.uid, exOwners, sceneOwners);
    } finally {
      setSeeding(false);
    }
  };

  const savePlayer: DataContextValue['savePlayer'] = async (input, recordSnapshot = false) => {
    if (!user || !coach) throw new Error('Not authenticated');
    const now = new Date().toISOString();
    const id = input.id || `pl_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const cleanStats: PlayerStats = {
      spike: clampStat(input.stats.spike),
      pass: clampStat(input.stats.pass),
      serve: clampStat(input.stats.serve),
      set: clampStat(input.stats.set),
      block: clampStat(input.stats.block),
      defense: clampStat(input.stats.defense),
    };
    const overallGrade = computeOverallGrade(cleanStats, input.coachGradeOverride);
    const focusAreas = computeFocusAreas(cleanStats);
    const existing = players.find((p) => p.id === id);

    const payload: Omit<Player, 'id'> = {
      firstName: input.firstName.trim(),
      lastName: input.lastName.trim(),
      defaultSection: input.defaultSection,
      preferredPosition: input.preferredPosition || 'all-round',
      stats: cleanStats,
      overallGrade,
      coachGradeOverride: input.coachGradeOverride ?? null,
      focusAreas,
      lastPlayedAt: input.lastPlayedAt ?? existing?.lastPlayedAt ?? null,
      lastSectionPlayed: input.lastSectionPlayed ?? existing?.lastSectionPlayed ?? null,
      attendanceCount: input.attendanceCount ?? existing?.attendanceCount ?? 0,
      coachSummaryNote: (input.coachSummaryNote || '').trim(),
      createdBy: existing?.createdBy || user.uid,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };

    try {
      await setDoc(doc(db, 'players', id), payload);
      if (recordSnapshot) {
        const snapId = `snap_${Date.now()}`;
        await setDoc(doc(db, 'players', id, 'statHistory', snapId), {
          date: now,
          stats: cleanStats,
          overallGrade,
          recordedByUid: user.uid,
          recordedByName: coach.displayName,
          note: payload.coachSummaryNote.slice(0, 200),
        });
      }
      return id;
    } catch (err) {
      handleFirestoreError(err, existing ? OperationType.UPDATE : OperationType.CREATE, `players/${id}`);
    }
  };

  const deletePlayer = async (playerId: string) => {
    try {
      await deleteDoc(doc(db, 'players', playerId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `players/${playerId}`);
    }
  };

  const saveSession = async (session: Session) => {
    if (!user) throw new Error('Not authenticated');
    const now = new Date().toISOString();
    const { id, ...rest } = session;
    const payload = {
      ...rest,
      createdBy: rest.createdBy || user.uid,
      createdAt: rest.createdAt || now,
      updatedAt: now,
    };
    try {
      await setDoc(doc(db, 'sessions', id), payload);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `sessions/${id}`);
    }
  };

  const deleteSession = async (sessionId: string) => {
    try {
      await deleteDoc(doc(db, 'sessions', sessionId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `sessions/${sessionId}`);
    }
  };

  const syncSessionAttendanceToPlayers = async (session: Session) => {
    const now = new Date().toISOString();
    try {
      const batch = writeBatch(db);
      for (const tier of SECTION_TIERS) {
        for (const pid of session.sections[tier].playerIds) {
          const p = players.find((pl) => pl.id === pid);
          if (!p) continue;
          const isNewer = !p.lastPlayedAt || session.date >= p.lastPlayedAt.slice(0, 10);
          batch.update(doc(db, 'players', pid), {
            lastPlayedAt: isNewer ? session.date : p.lastPlayedAt,
            lastSectionPlayed: isNewer ? (tier as SectionTier) : p.lastSectionPlayed,
            attendanceCount: (p.attendanceCount || 0) + 1,
            updatedAt: now,
          });
        }
      }
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `sessions/${session.id}/sync_players`);
    }
  };

  const saveExercise = async (exercise: Exercise) => {
    if (!user) throw new Error('Not authenticated');
    const now = new Date().toISOString();
    const { id, ...rest } = exercise;
    try {
      await setDoc(doc(db, 'exercises', id), {
        ...rest,
        createdBy: rest.createdBy || user.uid,
        updatedAt: now,
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `exercises/${id}`);
    }
  };

  const deleteExercise = async (exerciseId: string) => {
    try {
      await deleteDoc(doc(db, 'exercises', exerciseId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `exercises/${exerciseId}`);
    }
  };

  const saveTraining = async (training: Training) => {
    if (!user) throw new Error('Not authenticated');
    const now = new Date().toISOString();
    const { id, ...rest } = training;
    try {
      await setDoc(doc(db, 'trainings', id), {
        ...rest,
        coachUid: rest.coachUid || user.uid,
        createdAt: rest.createdAt || now,
        updatedAt: now,
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `trainings/${id}`);
    }
  };

  const deleteTraining = async (trainingId: string) => {
    try {
      await deleteDoc(doc(db, 'trainings', trainingId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `trainings/${trainingId}`);
    }
  };

  const saveCourtScene = async (preset: CourtScenePreset) => {
    if (!user) throw new Error('Not authenticated');
    const now = new Date().toISOString();
    const { id, ...rest } = preset;
    try {
      await setDoc(doc(db, 'courtScenes', id), {
        ...rest,
        createdBy: rest.createdBy || user.uid,
        updatedAt: now,
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `courtScenes/${id}`);
    }
  };

  const deleteCourtScene = async (presetId: string) => {
    try {
      await deleteDoc(doc(db, 'courtScenes', presetId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `courtScenes/${presetId}`);
    }
  };

  const updateCoachAccess: DataContextValue['updateCoachAccess'] = async (targetUid, updates) => {
    const now = new Date().toISOString();
    try {
      await updateDoc(doc(db, 'coaches', targetUid), {
        ...updates,
        updatedAt: now,
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `coaches/${targetUid}`);
    }
  };

  const addAllowedCoachEmail: DataContextValue['addAllowedCoachEmail'] = async (
    email,
    note,
    defaultPreset
  ) => {
    if (!user) throw new Error('Not authenticated');
    const normalized = email.trim().toLowerCase();
    const now = new Date().toISOString();
    const existing = allowedCoaches.find((a) => a.email === normalized);
    try {
      await setDoc(doc(db, 'allowedCoaches', normalized), {
        email: normalized,
        note: note.trim(),
        defaultPreset,
        addedBy: existing?.addedBy || user.uid,
        createdAt: existing?.createdAt || now,
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `allowedCoaches/${normalized}`);
    }
  };

  const removeAllowedCoachEmail = async (email: string) => {
    const normalized = email.trim().toLowerCase();
    const now = new Date().toISOString();
    try {
      await deleteDoc(doc(db, 'allowedCoaches', normalized));
      // Also mark any matching non-superadmin coach profile as disabled for clean Admin state
      const matched = coaches.find(
        (c) => (c.email || '').toLowerCase() === normalized && c.role !== 'superadmin'
      );
      if (matched) {
        await updateDoc(doc(db, 'coaches', matched.uid), {
          status: 'disabled',
          updatedAt: now,
        });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `allowedCoaches/${normalized}`);
    }
  };

  return (
    <DataContext.Provider
      value={{
        players,
        sessions,
        exercises,
        trainings,
        knowledgeArticles,
        courtScenes,
        trainingTemplates,
        coaches,
        allowedCoaches,
        dataLoaded: loadedFlags.exercises && loadedFlags.knowledge,
        seeding,
        seedDatabase,
        savePlayer,
        deletePlayer,
        saveSession,
        deleteSession,
        syncSessionAttendanceToPlayers,
        saveExercise,
        deleteExercise,
        saveTraining,
        deleteTraining,
        saveCourtScene,
        deleteCourtScene,
        updateCoachAccess,
        addAllowedCoachEmail,
        removeAllowedCoachEmail,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used inside DataProvider');
  return ctx;
}
