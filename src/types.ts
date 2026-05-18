export const DIFFICULTIES = ['EASY', 'MEDIUM', 'HARD'] as const;
export const KINDS = ['INTRO', 'RECORD'] as const;

export type Difficulty = (typeof DIFFICULTIES)[number];
export type StepKind = (typeof KINDS)[number];

export interface Step {
  orderIndex: number;
  kind: StepKind;
  prompt: string;
  targetText: string | null;
}

export interface Chapter {
  chapterOrder: number;
  title: string;
  content: string;
  difficulty: Difficulty;
  practiceWord: string;
  masteryBadgeName: string | null;
  steps: Step[];
}

export interface Track {
  title: string;
  description: string;
  displayOrder: number;
  chapters: Chapter[];
}

export interface TracksDoc {
  tracks: Track[];
}

export function isDifficulty(v: unknown): v is Difficulty {
  return typeof v === 'string' && (DIFFICULTIES as readonly string[]).includes(v);
}

export function isKind(v: unknown): v is StepKind {
  return typeof v === 'string' && (KINDS as readonly string[]).includes(v);
}
