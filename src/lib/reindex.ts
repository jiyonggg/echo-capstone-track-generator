import { isDifficulty, isKind, type Chapter, type Step, type Track, type TracksDoc } from '../types';

interface UnknownRecord {
  [k: string]: unknown;
}

function asObject(v: unknown): UnknownRecord {
  return v && typeof v === 'object' ? (v as UnknownRecord) : {};
}

function asArray(v: unknown): unknown[] {
  return Array.isArray(v) ? v : [];
}

function asString(v: unknown, fallback = ''): string {
  return typeof v === 'string' ? v : fallback;
}

export function reindex(input: unknown): TracksDoc {
  const root = asObject(input);
  const tracks: Track[] = asArray(root.tracks).map((rawTrack, ti) => {
    const t = asObject(rawTrack);
    const chapters: Chapter[] = asArray(t.chapters).map((rawChap, ci) => {
      const c = asObject(rawChap);
      const steps: Step[] = asArray(c.steps).map((rawStep, si) => {
        const s = asObject(rawStep);
        const kind = isKind(s.kind) ? s.kind : 'INTRO';
        return {
          orderIndex: si,
          kind,
          prompt: asString(s.prompt),
          targetText: kind === 'INTRO' ? null : asString(s.targetText, ''),
        };
      });
      const badge = c.masteryBadgeName;
      return {
        chapterOrder: ci,
        title: asString(c.title),
        content: asString(c.content),
        difficulty: isDifficulty(c.difficulty) ? c.difficulty : 'MEDIUM',
        practiceWord: asString(c.practiceWord),
        masteryBadgeName:
          typeof badge === 'string' && badge.length > 0 ? badge : null,
        steps,
      };
    });
    return {
      title: asString(t.title),
      description: asString(t.description),
      displayOrder: ti,
      chapters,
    };
  });
  return { tracks };
}
