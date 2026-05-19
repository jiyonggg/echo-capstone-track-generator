import type { Chapter, Step, StepKind, Track } from '../types';

export function emptyTrack(order = 0): Track {
  return {
    title: '새 트랙',
    description: '',
    displayOrder: order,
    chapters: [],
  };
}

export function emptyChapter(order = 0): Chapter {
  return {
    chapterOrder: order,
    title: '새 챕터',
    content: '',
    difficulty: 'MEDIUM',
    practiceWord: '',
    masteryBadgeName: null,
    steps: [],
  };
}

export function newStep(kind: StepKind, order: number): Step {
  return {
    orderIndex: order,
    kind,
    prompt: '',
    targetText: kind === 'INTRO' ? null : '',
  };
}
