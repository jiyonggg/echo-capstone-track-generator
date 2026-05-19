interface HeaderProps {
  stats: { tracks: number; chapters: number; steps: number };
  savedAgo: string | null;
  hasData: boolean;
  showJson: boolean;
  onUpload: () => void;
  onDownload: () => void;
  onReset: () => void;
  onToggleJson: () => void;
}

export function Header({
  stats,
  savedAgo,
  hasData,
  showJson,
  onUpload,
  onDownload,
  onReset,
  onToggleJson,
}: HeaderProps) {
  return (
    <header className="header">
      <div className="brand">
        Echo <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>·</span> 트랙 편집기
        <span className="badge">admin</span>
      </div>
      {hasData && (
        <div className="stat">
          <span>{stats.tracks} 트랙</span>
          <span className="sep">·</span>
          <span>{stats.chapters} 챕터</span>
          <span className="sep">·</span>
          <span>{stats.steps} step</span>
          {savedAgo && (
            <>
              <span className="sep">·</span>
              <span className="saved">{savedAgo} 자동저장</span>
            </>
          )}
        </div>
      )}
      <div className="spacer" />
      <button className="btn small" onClick={onUpload}>
        ⬆ 업로드
      </button>
      <button className="btn small" onClick={onToggleJson}>
        {showJson ? '✕ JSON' : '⌥ JSON 미리보기'}
      </button>
      <button className="btn small ghost" onClick={onReset} title="전체 비우기">
        ↺
      </button>
      <button className="btn accent small" onClick={onDownload} disabled={!hasData}>
        ⬇ JSON 다운로드
      </button>
    </header>
  );
}
