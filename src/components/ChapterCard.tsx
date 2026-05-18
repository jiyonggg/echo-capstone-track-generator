import type { DragEvent } from 'react';
import type { Chapter } from '../types';
import { Chip } from './ui/Chip';
import { DifficultyChip } from './ui/DifficultyChip';

interface ChapterCardProps {
  chapter: Chapter;
  index: number;
  isSelected: boolean;
  isExpanded: boolean;
  isDragging: boolean;
  onSelect: () => void;
  onToggleExpand: () => void;
  onDragStart: (e: DragEvent<HTMLElement>) => void;
  onDragEnd: () => void;
}

export function ChapterCard({
  chapter,
  index,
  isSelected,
  isExpanded,
  isDragging,
  onSelect,
  onToggleExpand,
  onDragStart,
  onDragEnd,
}: ChapterCardProps) {
  return (
    <div
      className={`chap-card${isSelected ? ' selected' : ''}${isDragging ? ' dragging' : ''}`}
      draggable
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      data-chap-idx={index}
    >
      <div className="chap-head" onClick={onSelect}>
        <span className="grip" title="드래그해서 순서 변경">
          ⋮⋮
        </span>
        <span
          className={`chev${isExpanded ? ' open' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleExpand();
          }}
        >
          ▶
        </span>
        <div>
          <div className="chap-title">
            <span
              style={{
                color: 'var(--text-muted)',
                marginRight: 6,
                fontVariantNumeric: 'tabular-nums',
                fontSize: 11,
              }}
            >
              {String(index).padStart(2, '0')}
            </span>
            {chapter.title || (
              <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>제목 없음</span>
            )}
          </div>
        </div>
        <DifficultyChip value={chapter.difficulty} />
        <span className="chap-meta">{chapter.steps.length} step</span>
      </div>
      {isExpanded && (
        <div className="chap-body">
          {chapter.steps.length === 0 ? (
            <div className="step-preview empty-row">아직 step 이 없습니다.</div>
          ) : (
            chapter.steps.map((s, si) => (
              <div className="step-preview" key={si}>
                <span className="o">{si}</span>
                <Chip kind={s.kind === 'INTRO' ? 'intro' : 'record'}>{s.kind}</Chip>
                <span className="tx" title={s.prompt}>
                  {s.prompt || (
                    <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>
                      (빈 prompt)
                    </span>
                  )}
                </span>
                <span className="targ">
                  {s.kind === 'INTRO' ? '—' : s.targetText || <span style={{ fontStyle: 'italic' }}>—</span>}
                </span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
