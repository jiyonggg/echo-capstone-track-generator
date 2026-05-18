import type { Track } from '../types';
import { Field } from './ui/Field';

interface TrackSidebarProps {
  tracks: Track[];
  selectedIdx: number;
  totalTracks: number;
  selectedTrack: Track | undefined;
  onSelect: (idx: number) => void;
  onAddTrack: () => void;
  onUpdateTrack: (idx: number, patch: Partial<Track>) => void;
  onDeleteTrack: (idx: number) => void;
}

export function TrackSidebar({
  tracks,
  selectedIdx,
  totalTracks,
  selectedTrack,
  onSelect,
  onAddTrack,
  onUpdateTrack,
  onDeleteTrack,
}: TrackSidebarProps) {
  return (
    <aside className="col">
      <div className="col-head">
        <h2>트랙</h2>
        <span style={{ color: 'var(--text-muted)', fontSize: 11, fontVariantNumeric: 'tabular-nums' }}>
          {totalTracks}
        </span>
        <div className="spacer" />
        <button className="btn small icon" onClick={onAddTrack} title="새 트랙 추가">
          +
        </button>
      </div>
      <div className="col-body">
        {tracks.map((t, i) => (
          <div
            key={i}
            className={`track-row${i === selectedIdx ? ' selected' : ''}`}
            onClick={() => onSelect(i)}
          >
            <span className="title">
              {t.title || <em style={{ color: 'var(--text-muted)' }}>제목 없음</em>}
            </span>
            <span className="count">{t.chapters.length}</span>
          </div>
        ))}
      </div>
      {selectedTrack && (
        <div className="col-foot">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <Field label="트랙 제목">
              <input
                className="input small"
                value={selectedTrack.title}
                onChange={(e) => onUpdateTrack(selectedIdx, { title: e.target.value })}
              />
            </Field>
            <Field label="설명">
              <textarea
                className="textarea"
                style={{ minHeight: 50, fontSize: 12 }}
                value={selectedTrack.description}
                onChange={(e) => onUpdateTrack(selectedIdx, { description: e.target.value })}
              />
            </Field>
            <button
              className="btn small danger"
              onClick={() => onDeleteTrack(selectedIdx)}
              style={{ alignSelf: 'flex-start' }}
            >
              트랙 삭제
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}
