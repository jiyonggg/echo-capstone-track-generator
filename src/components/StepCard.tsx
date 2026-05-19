import type { Step } from '../types';

interface StepCardProps {
  step: Step;
  index: number;
  total: number;
  onChange: (patch: Partial<Step>) => void;
  onDelete: () => void;
  onMove: (toIdx: number) => void;
}

export function StepCard({ step, index, total, onChange, onDelete, onMove }: StepCardProps) {
  return (
    <div className={`step-card ${step.kind === 'INTRO' ? 'intro-kind' : 'record-kind'}`}>
      <div className="num">{index}</div>
      <div className="seg">
        <button
          className={step.kind === 'INTRO' ? 'active intro' : ''}
          onClick={() => onChange({ kind: 'INTRO', targetText: null })}
        >
          INTRO
        </button>
        <button
          className={step.kind === 'RECORD' ? 'active record' : ''}
          onClick={() => onChange({ kind: 'RECORD', targetText: step.targetText ?? '' })}
        >
          RECORD
        </button>
      </div>
      <div>
        <textarea
          className="textarea"
          rows={2}
          value={step.prompt}
          placeholder={
            step.kind === 'INTRO'
              ? '예: R과 L을 각각 발음해 볼 겁니다.'
              : '예: 녹음 버튼을 누르고 R을 발음해 보세요.'
          }
          onChange={(e) => onChange({ prompt: e.target.value })}
        />
      </div>
      <div>
        {step.kind === 'RECORD' ? (
          <>
            <input
              className="input"
              value={step.targetText ?? ''}
              placeholder="target text (예: R, Right)"
              onChange={(e) => onChange({ targetText: e.target.value })}
            />
            <div className="hint" style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 3 }}>
              사용자가 실제로 따라 말할 단어/문장
            </div>
          </>
        ) : (
          <div
            style={{
              padding: '6px 9px',
              fontSize: 12,
              color: 'var(--text-muted)',
              background: 'var(--surface-2)',
              borderRadius: 4,
              fontStyle: 'italic',
            }}
          >
            INTRO 는 target 없음
          </div>
        )}
      </div>
      <div className="actions">
        <button
          className="btn icon ghost small"
          title="위로"
          disabled={index === 0}
          onClick={() => onMove(index - 1)}
        >
          ↑
        </button>
        <button
          className="btn icon ghost small"
          title="아래로"
          disabled={index === total - 1}
          onClick={() => onMove(index + 1)}
        >
          ↓
        </button>
        <button className="btn icon ghost small danger" title="삭제" onClick={onDelete}>
          ×
        </button>
      </div>
    </div>
  );
}
