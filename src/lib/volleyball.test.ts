import { describe, expect, it } from 'vitest';
import {
  assignPlayerToSectionImmutable,
  canAssignPlayerToSection,
  computeFocusAreas,
  computeOverallGrade,
  computeTrainingTimeline,
  MAX_PLAYERS_PER_SECTION,
  MAX_PLAYERS_PER_SESSION,
} from './volleyball';
import type { Session, TrainingBlock } from '../types/models';

function makeSession(counts: { bronze: number; silver: number; or: number }): Session {
  return {
    id: 'sess-1',
    date: '2026-12-16',
    startTime: '19:00',
    endTime: '20:45',
    durationMinutes: 105,
    maxPlayers: MAX_PLAYERS_PER_SESSION,
    status: 'planned',
    sections: {
      bronze: {
        coachUid: '',
        coachName: '',
        maxPlayers: MAX_PLAYERS_PER_SECTION,
        playerIds: Array.from({ length: counts.bronze }, (_, i) => `b-${i}`),
        trainingId: null,
      },
      silver: {
        coachUid: '',
        coachName: '',
        maxPlayers: MAX_PLAYERS_PER_SECTION,
        playerIds: Array.from({ length: counts.silver }, (_, i) => `s-${i}`),
        trainingId: null,
      },
      or: {
        coachUid: '',
        coachName: '',
        maxPlayers: MAX_PLAYERS_PER_SECTION,
        playerIds: Array.from({ length: counts.or }, (_, i) => `o-${i}`),
        trainingId: null,
      },
    },
    createdBy: 'coach-1',
    createdAt: '2026-12-16T00:00:00Z',
    updatedAt: '2026-12-16T00:00:00Z',
  };
}

describe('volleyball domain logic', () => {
  it('computes OVR grade and flags lowest 2 skills as focus areas', () => {
    const stats = { spike: 88, pass: 52, serve: 76, set: 60, block: 74, defense: 68 };
    expect(computeOverallGrade(stats)).toBe(70);
    expect(computeOverallGrade(stats, 84)).toBe(84);
    expect(computeFocusAreas(stats)).toEqual(['pass', 'set']);
  });

  it('enforces max 12 players per section and allows moving a player from Silver to Or', () => {
    const fullSilver = makeSession({ bronze: 6, silver: 12, or: 8 });
    expect(canAssignPlayerToSection(fullSilver, 'new-player', 'silver').ok).toBe(false);
    expect(canAssignPlayerToSection(fullSilver, 'new-player', 'or').ok).toBe(true);

    // Move existing silver player s-0 up to Or
    const moved = assignPlayerToSectionImmutable(fullSilver, 's-0', 'or');
    expect(moved.sections.silver.playerIds).toHaveLength(11);
    expect(moved.sections.or.playerIds).toContain('s-0');
    expect(moved.sections.or.playerIds).toHaveLength(9);
  });

  it('enforces max 36 players across the whole session', () => {
    const fullSession = makeSession({ bronze: 12, silver: 12, or: 12 });
    expect(canAssignPlayerToSection(fullSession, 'p-37', 'bronze').ok).toBe(false);
    expect(canAssignPlayerToSection(fullSession, 'p-37', 'silver').ok).toBe(false);
    expect(canAssignPlayerToSection(fullSession, 'p-37', 'or').ok).toBe(false);
  });

  it('computes exact 19:00-20:45 (105 min) timeline clocks and overflow detection', () => {
    const blocks: TrainingBlock[] = [
      { blockId: '1', exerciseId: 'e1', title: 'Warmup', phase: 'warmup', targetSkills: ['pass'], durationMinutes: 15, customNotes: '' },
      { blockId: '2', exerciseId: 'e2', title: 'Drills', phase: 'technical', targetSkills: ['spike'], durationMinutes: 60, customNotes: '' },
      { blockId: '3', exerciseId: 'e3', title: 'Game', phase: 'game', targetSkills: ['defense'], durationMinutes: 30, customNotes: '' },
    ];
    const tl = computeTrainingTimeline(blocks);
    expect(tl.totalMinutes).toBe(105);
    expect(tl.remainingMinutes).toBe(0);
    expect(tl.isOverBudget).toBe(false);
    expect(tl.items[0].startClock).toBe('19:00');
    expect(tl.items[0].endClock).toBe('19:15');
    expect(tl.items[2].endClock).toBe('20:45');

    const overflow = computeTrainingTimeline([...blocks, { ...blocks[0], blockId: '4', durationMinutes: 10 }]);
    expect(overflow.isOverBudget).toBe(true);
    expect(overflow.items[3].overflowsBudget).toBe(true);
  });
});
