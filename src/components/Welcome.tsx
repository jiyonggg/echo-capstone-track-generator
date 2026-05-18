interface WelcomeProps {
  onUpload: () => void;
  onStartEmpty: () => void;
}

export function Welcome({ onUpload, onStartEmpty }: WelcomeProps) {
  return (
    <div className="welcome">
      <div className="welcome-card">
        <div className="brand-big">Echo 트랙 편집기</div>
        <div className="sub">JSON 파일을 직접 만지지 않고도 트랙·챕터·step 을 편집할 수 있어요.</div>
        <div className="actions">
          <button className="btn primary" onClick={onUpload}>
            ⬆ JSON 업로드해서 편집
          </button>
          <button className="btn" onClick={onStartEmpty}>
            + 빈 상태로 시작
          </button>
        </div>
        <div className="help">
          업로드한 JSON 의{' '}
          <code style={{ background: 'var(--surface-2)', padding: '1px 5px', borderRadius: 3 }}>
            tracks[].chapters[].steps[]
          </code>{' '}
          구조를 그대로 편집해서 다시 내려받을 수 있어요.
          <br />
          변경 사항은 브라우저에 자동 저장됩니다.
        </div>
      </div>
    </div>
  );
}
