import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Chapter, Step, StepKind, Track, TracksDoc } from '../types';
import { emptyChapter, emptyTrack, newStep } from '../lib/factories';
import { reindex } from '../lib/reindex';
import { clearTracks, loadTracks, saveTracks } from '../lib/storage';

type TracksUpdater = (tracks: Track[]) => Track[];

export interface TracksDocApi {
  data: TracksDoc;
  loaded: boolean;
  savedAt: number | null;
  stats: { tracks: number; chapters: number; steps: number };
  setData: (next: TracksDoc) => void;
  reset: () => void;
  reindexed: () => TracksDoc;

  addTrack: () => number;
  updateTrack: (idx: number, patch: Partial<Track>) => void;
  deleteTrack: (idx: number) => void;

  addChapter: (trackIdx: number) => number;
  updateChapter: (trackIdx: number, chapterIdx: number, patch: Partial<Chapter>) => void;
  deleteChapter: (trackIdx: number, chapterIdx: number) => void;
  duplicateChapter: (trackIdx: number, chapterIdx: number) => void;
  moveChapter: (trackIdx: number, fromIdx: number, toIdx: number) => number;

  addStep: (trackIdx: number, chapterIdx: number, kind: StepKind) => void;
  updateStep: (
    trackIdx: number,
    chapterIdx: number,
    stepIdx: number,
    patch: Partial<Step>,
  ) => void;
  deleteStep: (trackIdx: number, chapterIdx: number, stepIdx: number) => void;
  moveStep: (
    trackIdx: number,
    chapterIdx: number,
    fromIdx: number,
    toIdx: number,
  ) => void;
}

const EMPTY_DOC: TracksDoc = { tracks: [] };

export function useTracksDoc(): TracksDocApi {
  const [data, setDataState] = useState<TracksDoc>(EMPTY_DOC);
  const [loaded, setLoaded] = useState(false);
  const [savedAt, setSavedAt] = useState<number | null>(null);

  useEffect(() => {
    const stored = loadTracks();
    if (stored) setDataState(stored);
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    if (saveTracks(data)) setSavedAt(Date.now());
  }, [data, loaded]);

  const updateTracks = useCallback((fn: TracksUpdater) => {
    setDataState((d) => ({ ...d, tracks: fn(d.tracks) }));
  }, []);

  const setData = useCallback((next: TracksDoc) => {
    setDataState(next);
  }, []);

  const reset = useCallback(() => {
    setDataState(EMPTY_DOC);
    clearTracks();
  }, []);

  const reindexed = useCallback(() => reindex(data), [data]);

  const addTrack = useCallback((): number => {
    let inserted = 0;
    updateTracks((ts) => {
      inserted = ts.length;
      return [...ts, emptyTrack(ts.length)];
    });
    return inserted;
  }, [updateTracks]);

  const updateTrack = useCallback(
    (idx: number, patch: Partial<Track>) => {
      updateTracks((ts) => ts.map((t, i) => (i === idx ? { ...t, ...patch } : t)));
    },
    [updateTracks],
  );

  const deleteTrack = useCallback(
    (idx: number) => {
      updateTracks((ts) => ts.filter((_, i) => i !== idx));
    },
    [updateTracks],
  );

  const addChapter = useCallback(
    (trackIdx: number): number => {
      let inserted = 0;
      updateTracks((ts) =>
        ts.map((t, i) => {
          if (i !== trackIdx) return t;
          inserted = t.chapters.length;
          return { ...t, chapters: [...t.chapters, emptyChapter(t.chapters.length)] };
        }),
      );
      return inserted;
    },
    [updateTracks],
  );

  const updateChapter = useCallback(
    (trackIdx: number, chapterIdx: number, patch: Partial<Chapter>) => {
      updateTracks((ts) =>
        ts.map((t, i) =>
          i === trackIdx
            ? {
                ...t,
                chapters: t.chapters.map((c, j) =>
                  j === chapterIdx ? { ...c, ...patch } : c,
                ),
              }
            : t,
        ),
      );
    },
    [updateTracks],
  );

  const deleteChapter = useCallback(
    (trackIdx: number, chapterIdx: number) => {
      updateTracks((ts) =>
        ts.map((t, i) =>
          i === trackIdx ? { ...t, chapters: t.chapters.filter((_, j) => j !== chapterIdx) } : t,
        ),
      );
    },
    [updateTracks],
  );

  const duplicateChapter = useCallback(
    (trackIdx: number, chapterIdx: number) => {
      updateTracks((ts) =>
        ts.map((t, i) => {
          if (i !== trackIdx) return t;
          const arr = [...t.chapters];
          const src = arr[chapterIdx];
          if (!src) return t;
          const copy: Chapter = JSON.parse(JSON.stringify(src));
          copy.title = (copy.title || '') + ' (복사본)';
          arr.splice(chapterIdx + 1, 0, copy);
          return { ...t, chapters: arr };
        }),
      );
    },
    [updateTracks],
  );

  const moveChapter = useCallback(
    (trackIdx: number, fromIdx: number, toIdx: number): number => {
      let finalTo = toIdx;
      updateTracks((ts) =>
        ts.map((t, i) => {
          if (i !== trackIdx) return t;
          const arr = [...t.chapters];
          finalTo = Math.max(
            0,
            Math.min(arr.length - 1, toIdx > fromIdx ? toIdx - 1 : toIdx),
          );
          const [item] = arr.splice(fromIdx, 1);
          arr.splice(finalTo, 0, item);
          return { ...t, chapters: arr };
        }),
      );
      return finalTo;
    },
    [updateTracks],
  );

  const addStep = useCallback(
    (trackIdx: number, chapterIdx: number, kind: StepKind) => {
      updateTracks((ts) =>
        ts.map((t, i) =>
          i === trackIdx
            ? {
                ...t,
                chapters: t.chapters.map((c, j) =>
                  j === chapterIdx
                    ? { ...c, steps: [...c.steps, newStep(kind, c.steps.length)] }
                    : c,
                ),
              }
            : t,
        ),
      );
    },
    [updateTracks],
  );

  const updateStep = useCallback(
    (trackIdx: number, chapterIdx: number, stepIdx: number, patch: Partial<Step>) => {
      updateTracks((ts) =>
        ts.map((t, i) =>
          i === trackIdx
            ? {
                ...t,
                chapters: t.chapters.map((c, j) =>
                  j === chapterIdx
                    ? {
                        ...c,
                        steps: c.steps.map((s, k) => (k === stepIdx ? { ...s, ...patch } : s)),
                      }
                    : c,
                ),
              }
            : t,
        ),
      );
    },
    [updateTracks],
  );

  const deleteStep = useCallback(
    (trackIdx: number, chapterIdx: number, stepIdx: number) => {
      updateTracks((ts) =>
        ts.map((t, i) =>
          i === trackIdx
            ? {
                ...t,
                chapters: t.chapters.map((c, j) =>
                  j === chapterIdx
                    ? { ...c, steps: c.steps.filter((_, k) => k !== stepIdx) }
                    : c,
                ),
              }
            : t,
        ),
      );
    },
    [updateTracks],
  );

  const moveStep = useCallback(
    (trackIdx: number, chapterIdx: number, fromIdx: number, toIdx: number) => {
      updateTracks((ts) =>
        ts.map((t, i) =>
          i === trackIdx
            ? {
                ...t,
                chapters: t.chapters.map((c, j) => {
                  if (j !== chapterIdx) return c;
                  const arr = [...c.steps];
                  if (toIdx < 0 || toIdx >= arr.length) return c;
                  const [item] = arr.splice(fromIdx, 1);
                  arr.splice(toIdx, 0, item);
                  return { ...c, steps: arr };
                }),
              }
            : t,
        ),
      );
    },
    [updateTracks],
  );

  const stats = useMemo(() => {
    let chapters = 0;
    let steps = 0;
    data.tracks.forEach((t) => {
      chapters += t.chapters.length;
      t.chapters.forEach((c) => (steps += c.steps.length));
    });
    return { tracks: data.tracks.length, chapters, steps };
  }, [data]);

  return {
    data,
    loaded,
    savedAt,
    stats,
    setData,
    reset,
    reindexed,
    addTrack,
    updateTrack,
    deleteTrack,
    addChapter,
    updateChapter,
    deleteChapter,
    duplicateChapter,
    moveChapter,
    addStep,
    updateStep,
    deleteStep,
    moveStep,
  };
}
