import { DIFFICULTIES, type Chapter, type Step, type StepKind, type Track } from '../types';
import { DifficultyChip } from './ui/DifficultyChip';
import { Field } from './ui/Field';
import { StepCard } from './StepCard';

interface ChapterEditorProps {
  track: Track | undefined;
  chapter: Chapter | undefined;
  selectedChapterIdx: number;
  onUpdateChapter: (patch: Partial<Chapter>) => void;
  onDuplicateChapter: () => void;
  onDeleteChapter: () => void;
  onAddStep: (kind: StepKind) => void;
  onUpdateStep: (idx: number, patch: Partial<Step>) => void;
  onDeleteStep: (idx: number) => void;
  onMoveStep: (from: number, to: number) => void;
}

export function ChapterEditor({
  track,
  chapter,
  selectedChapterIdx,
  onUpdateChapter,
  onDuplicateChapter,
  onDeleteChapter,
  onAddStep,
  onUpdateStep,
  onDeleteStep,
  onMoveStep,
}: ChapterEditorProps) {
  if (!chapter || !track) {
    return (
      <main className="col editor">
        <div className="empty center">
          <div className="icon">←</div>
          <h3>편집할 챕터를 선택하세요</h3>
          <p>왼쪽 챕터 레일에서 카드를 클릭하면 여기서 모든 필드와 step 을 편집할 수 있어요.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="col editor">
      <div className="editor-head">
        <div className="title-block">
          <div className="breadcrumb">
            <span>{track.title || '제목 없는 트랙'}</span>
            <span className="sep">›</span>
            <span>챕터 {String(selectedChapterIdx).padStart(2, '0')}</span>
          </div>
          <h1>
            {chapter.title || (
              <em style={{ color: 'var(--text-muted)' }}>제목 없는 챕터</em>
            )}
          </h1>
        </div>
        <DifficultyChip value={chapter.difficulty} />
        <div className="actions">
          <button className="btn small" onClick={onDuplicateChapter}>
            ⎘ 복제
          </button>
          <button className="btn small danger" onClick={onDeleteChapter}>
            × 삭제
          </button>
        </div>
      </div>

      <div className="editor-body">
        <div className="field-grid">
          <Field label="제목" full>
            <input
              className="input"
              value={chapter.title}
              onChange={(e) => onUpdateChapter({ title: e.target.value })}
            />
          </Field>
          <Field label="설명 / 본문" full hint="챕터 카드에 표시될 짧은 설명">
            <textarea
              className="textarea"
              value={chapter.content}
              onChange={(e) => onUpdateChapter({ content: e.target.value })}
            />
          </Field>
          <Field label="난이도">
            <select
              className="select"
              value={chapter.difficulty}
              onChange={(e) => onUpdateChapter({ difficulty: e.target.value as Chapter['difficulty'] })}
            >
              {DIFFICULTIES.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </Field>
          <Field label="연습 단어 (practiceWord)">
            <input
              className="input"
              value={chapter.practiceWord}
              onChange={(e) => onUpdateChapter({ practiceWord: e.target.value })}
            />
          </Field>
          <Field label="마스터 뱃지 이름" hint="비워두면 null 로 저장됩니다." full>
            <input
              className="input"
              value={chapter.masteryBadgeName ?? ''}
              placeholder="(없음)"
              onChange={(e) =>
                onUpdateChapter({
                  masteryBadgeName: e.target.value.trim() === '' ? null : e.target.value,
                })
              }
            />
          </Field>
        </div>

        <div className="section-head">
          <h3>Steps</h3>
          <span className="hint">{chapter.steps.length} 개 · orderIndex 는 저장 시 자동 부여</span>
          <div className="spacer" />
          <button className="btn small" onClick={() => onAddStep('INTRO')}>
            + INTRO
          </button>
          <button className="btn small" onClick={() => onAddStep('RECORD')}>
            + RECORD
          </button>
        </div>

        {chapter.steps.length === 0 ? (
          <div
            className="empty"
            style={{ padding: '24px 12px', border: '1px dashed var(--border)', borderRadius: 6 }}
          >
            <h3 style={{ fontSize: 13 }}>이 챕터에 step 이 없어요</h3>
            <p style={{ fontSize: 12 }}>
              <strong>INTRO</strong> 는 설명만, <strong>RECORD</strong> 는 사용자가 따라 말할 단어/문장을 포함합니다.
            </p>
            <div className="empty-actions">
              <button className="btn small" onClick={() => onAddStep('INTRO')}>
                + INTRO
              </button>
              <button className="btn small" onClick={() => onAddStep('RECORD')}>
                + RECORD
              </button>
            </div>
          </div>
        ) : (
          chapter.steps.map((s, si) => (
            <StepCard
              key={si}
              step={s}
              index={si}
              total={chapter.steps.length}
              onChange={(patch) => onUpdateStep(si, patch)}
              onDelete={() => onDeleteStep(si)}
              onMove={(toIdx) => onMoveStep(si, toIdx)}
            />
          ))
        )}
      </div>
    </main>
  );
}
