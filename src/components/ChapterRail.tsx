import { Fragment } from 'react';
import type { Track } from '../types';
import type { ChapterDnd } from '../hooks/useChapterDnd';
import { ChapterCard } from './ChapterCard';

interface ChapterRailProps {
  track: Track | undefined;
  selectedChapterIdx: number;
  trackIdx: number;
  expanded: Set<string>;
  dnd: ChapterDnd;
  onSelectChapter: (idx: number) => void;
  onToggleExpand: (trackIdx: number, chapterIdx: number) => void;
  onExpandAll: () => void;
  onCollapseAll: () => void;
  onAddChapter: () => void;
  onMoveChapter: (from: number, to: number) => void;
}

export function ChapterRail({
  track,
  selectedChapterIdx,
  trackIdx,
  expanded,
  dnd,
  onSelectChapter,
  onToggleExpand,
  onExpandAll,
  onCollapseAll,
  onAddChapter,
  onMoveChapter,
}: ChapterRailProps) {
  const chapters = track?.chapters ?? [];

  return (
    <section className="col">
      <div className="col-head">
        <h2>챕터</h2>
        <span style={{ color: 'var(--text-muted)', fontSize: 11, fontVariantNumeric: 'tabular-nums' }}>
          {chapters.length}
        </span>
        <div className="spacer" />
        <button className="btn small ghost" onClick={onExpandAll} title="모두 펼치기">
          ▾▾
        </button>
        <button className="btn small ghost" onClick={onCollapseAll} title="모두 접기">
          ▸▸
        </button>
        <button className="btn small" onClick={onAddChapter} disabled={!track}>
          + 챕터
        </button>
      </div>
      <div
        className="col-body"
        onDrop={(e) => dnd.onContainerDrop(e, onMoveChapter)}
        onDragOver={dnd.onContainerDragOver}
      >
        {!track ? (
          <div className="empty">
            <div className="icon">·</div>
            <p>먼저 트랙을 선택하세요.</p>
          </div>
        ) : chapters.length === 0 ? (
          <div className="empty">
            <div className="icon">+</div>
            <h3>아직 챕터가 없어요</h3>
            <p>"+ 챕터" 버튼으로 첫 번째 챕터를 추가해 보세요.</p>
            <button className="btn primary small" onClick={onAddChapter}>
              + 첫 챕터 추가
            </button>
          </div>
        ) : (
          <>
            {chapters.map((c, i) => (
              <Fragment key={i}>
                {dnd.dragIdx !== null && dnd.dropIdx === i && <div className="drop-indicator" />}
                <div onDragOver={dnd.onItemDragOver(i)}>
                  <ChapterCard
                    chapter={c}
                    index={i}
                    isSelected={i === selectedChapterIdx}
                    isExpanded={expanded.has(`${trackIdx}:${i}`)}
                    isDragging={i === dnd.dragIdx}
                    onSelect={() => onSelectChapter(i)}
                    onToggleExpand={() => onToggleExpand(trackIdx, i)}
                    onDragStart={dnd.onItemDragStart(i)}
                    onDragEnd={dnd.onItemDragEnd}
                  />
                </div>
              </Fragment>
            ))}
            {dnd.dragIdx !== null && dnd.dropIdx === chapters.length && (
              <div className="drop-indicator" />
            )}
            <div className="add-row" onClick={onAddChapter}>
              + 챕터 추가
            </div>
          </>
        )}
      </div>
    </section>
  );
}
