import { useMemo } from 'react';
import { colorizeJSON } from '../lib/colorizeJSON';

interface JsonPaneProps {
  data: unknown;
  onCopy: () => void;
  onClose: () => void;
}

export function JsonPane({ data, onCopy, onClose }: JsonPaneProps) {
  const html = useMemo(() => colorizeJSON(data), [data]);
  return (
    <aside className="json-pane">
      <div className="json-pane-head">
        <h2>JSON 미리보기</h2>
        <div className="spacer" />
        <button className="btn small" onClick={onCopy}>
          복사
        </button>
        <button className="btn small" onClick={onClose}>
          ×
        </button>
      </div>
      <pre dangerouslySetInnerHTML={{ __html: html }} />
    </aside>
  );
}
