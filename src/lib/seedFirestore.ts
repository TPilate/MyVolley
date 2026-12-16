import { doc, writeBatch } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import exercisesSeed from '../../seed/exercises.json';
import knowledgeSeed from '../../seed/knowledgeArticles.json';
import courtScenesSeed from '../../seed/courtScenes.json';
import templatesSeed from '../../seed/trainingTemplates.json';
import type {
  CourtScenePreset,
  Exercise,
  KnowledgeArticle,
  TrainingTemplate,
} from '../types/models';

export const SEED_COUNTS = {
  exercises: exercisesSeed.length,
  knowledgeArticles: knowledgeSeed.length,
  courtScenes: courtScenesSeed.length,
  trainingTemplates: templatesSeed.length,
  total:
    exercisesSeed.length +
    knowledgeSeed.length +
    courtScenesSeed.length +
    templatesSeed.length,
};

export async function seedVolleyballDatabase(
  authorUid: string,
  existingExerciseOwners: Record<string, string> = {},
  existingSceneOwners: Record<string, string> = {}
): Promise<{
  exercises: number;
  knowledgeArticles: number;
  courtScenes: number;
  trainingTemplates: number;
}> {
  const now = new Date().toISOString();
  try {
    const batch = writeBatch(db);

    for (const ex of exercisesSeed as Exercise[]) {
      batch.set(
        doc(db, 'exercises', ex.id),
        {
          ...ex,
          createdBy: existingExerciseOwners[ex.id] || authorUid,
          updatedAt: now,
        },
        { merge: true }
      );
    }

    for (const art of knowledgeSeed as KnowledgeArticle[]) {
      batch.set(
        doc(db, 'knowledgeArticles', art.id),
        {
          ...art,
          updatedAt: now,
        },
        { merge: true }
      );
    }

    for (const cs of courtScenesSeed as CourtScenePreset[]) {
      batch.set(
        doc(db, 'courtScenes', cs.id),
        {
          ...cs,
          createdBy: existingSceneOwners[cs.id] || authorUid,
          updatedAt: now,
        },
        { merge: true }
      );
    }

    for (const tpl of templatesSeed as TrainingTemplate[]) {
      batch.set(
        doc(db, 'trainingTemplates', tpl.id),
        {
          ...tpl,
          updatedAt: now,
        },
        { merge: true }
      );
    }

    await batch.commit();
    return {
      exercises: exercisesSeed.length,
      knowledgeArticles: knowledgeSeed.length,
      courtScenes: courtScenesSeed.length,
      trainingTemplates: templatesSeed.length,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'seed_batch');
  }
}
