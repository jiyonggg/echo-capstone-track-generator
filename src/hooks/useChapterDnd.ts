import { useCallback, useState, type DragEvent } from 'react';

export interface ChapterDnd {
  dragIdx: number | null;
  dropIdx: number | null;
  onItemDragStart: (idx: number) => (e: DragEvent<HTMLElement>) => void;
  onItemDragOver: (idx: number) => (e: DragEvent<HTMLElement>) => void;
  onItemDragEnd: () => void;
  onContainerDragOver: (e: DragEvent<HTMLElement>) => void;
  onContainerDrop: (e: DragEvent<HTMLElement>, commit: (from: number, to: number) => void) => void;
  reset: () => void;
}

export function useChapterDnd(): ChapterDnd {
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [dropIdx, setDropIdx] = useState<number | null>(null);

  const onItemDragStart = useCallback(
    (idx: number) => (e: DragEvent<HTMLElement>) => {
      setDragIdx(idx);
      e.dataTransfer.effectAllowed = 'move';
      try {
        e.dataTransfer.setData('text/plain', String(idx));
      } catch {
        /* noop */
      }
    },
    [],
  );

  const onItemDragOver = useCallback(
    (idx: number) => (e: DragEvent<HTMLElement>) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      const rect = e.currentTarget.getBoundingClientRect();
      const isAfter = e.clientY - rect.top > rect.height / 2;
      setDropIdx(idx + (isAfter ? 1 : 0));
    },
    [],
  );

  const onItemDragEnd = useCallback(() => {
    setDragIdx(null);
    setDropIdx(null);
  }, []);

  const onContainerDragOver = useCallback((e: DragEvent<HTMLElement>) => {
    e.preventDefault();
  }, []);

  const onContainerDrop = useCallback(
    (e: DragEvent<HTMLElement>, commit: (from: number, to: number) => void) => {
      e.preventDefault();
      if (dragIdx !== null && dropIdx !== null && dragIdx !== dropIdx) {
        commit(dragIdx, dropIdx);
      }
      setDragIdx(null);
      setDropIdx(null);
    },
    [dragIdx, dropIdx],
  );

  const reset = useCallback(() => {
    setDragIdx(null);
    setDropIdx(null);
  }, []);

  return {
    dragIdx,
    dropIdx,
    onItemDragStart,
    onItemDragOver,
    onItemDragEnd,
    onContainerDragOver,
    onContainerDrop,
    reset,
  };
}
