import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import type { Chapter, Step, StepKind } from './types';
import { useTracksDoc } from './hooks/useTracksDoc';
import { useChapterDnd } from './hooks/useChapterDnd';
import { reindex } from './lib/reindex';
import { downloadJSON } from './lib/download';
import { Header } from './components/Header';
import { Welcome } from './components/Welcome';
import { TrackSidebar } from './components/TrackSidebar';
import { ChapterRail } from './components/ChapterRail';
import { ChapterEditor } from './components/ChapterEditor';
import { JsonPane } from './components/JsonPane';
import { Toast } from './components/Toast';

const TOAST_MS = 1800;

export default function App() {
  const doc = useTracksDoc();
  const dnd = useChapterDnd();

  const [selTrack, setSelTrack] = useState(0);
  const [selChapter, setSelChapter] = useState(0);
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set());
  const [showJson, setShowJson] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const flash = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), TOAST_MS);
  }, []);

  useEffect(() => {
    if (selTrack >= doc.data.tracks.length) {
      setSelTrack(Math.max(0, doc.data.tracks.length - 1));
    }
  }, [doc.data.tracks.length, selTrack]);

  useEffect(() => {
    const t = doc.data.tracks[selTrack];
    if (t && selChapter >= t.chapters.length) {
      setSelChapter(Math.max(0, t.chapters.length - 1));
    }
  }, [doc.data, selTrack, selChapter]);

  const handleUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || !Array.isArray(parsed.tracks)) {
          throw new Error('"tracks" 배열을 찾을 수 없습니다');
        }
        const cleaned = reindex(parsed);
        doc.setData(cleaned);
        setSelTrack(0);
        setSelChapter(0);
        setExpanded(new Set());
        flash(`✓ ${cleaned.tracks.length}개 트랙 불러옴`);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        alert('JSON 파싱 실패: ' + msg);
      }
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  const handleDownload = () => {
    downloadJSON('tracks.json', reindex(doc.data));
    flash('✓ tracks.json 다운로드');
  };

  const handleReset = () => {
    if (!window.confirm('전체 내용을 비울까요?\n다운로드하지 않은 변경 사항은 사라집니다.')) {
      return;
    }
    doc.reset();
    setSelTrack(0);
    setSelChapter(0);
    setExpanded(new Set());
    flash('✓ 새 문서');
  };

  const handleStartEmpty = () => {
    const idx = doc.addTrack();
    setSelTrack(idx);
    setSelChapter(0);
  };

  const copyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(reindex(doc.data), null, 2));
      flash('✓ JSON 복사됨');
    } catch {
      flash('복사 실패');
    }
  };

  const onAddTrack = () => {
    const idx = doc.addTrack();
    setSelTrack(idx);
    setSelChapter(0);
  };

  const onDeleteTrack = (idx: number) => {
    const t = doc.data.tracks[idx];
    if (!t) return;
    if (
      !window.confirm(
        `"${t.title || '제목 없음'}" 트랙을 삭제할까요?\n포함된 ${t.chapters.length}개 챕터가 모두 사라집니다.`,
      )
    ) {
      return;
    }
    doc.deleteTrack(idx);
    setSelTrack((s) => Math.max(0, Math.min(s, doc.data.tracks.length - 2)));
    setSelChapter(0);
  };

  const onAddChapter = () => {
    if (!doc.data.tracks[selTrack]) return;
    const idx = doc.addChapter(selTrack);
    setSelChapter(idx);
  };

  const onUpdateChapter = (patch: Partial<Chapter>) => {
    doc.updateChapter(selTrack, selChapter, patch);
  };

  const onDeleteChapter = () => {
    const c = doc.data.tracks[selTrack]?.chapters[selChapter];
    if (!c) return;
    if (
      !window.confirm(
        `"${c.title || '제목 없음'}" 챕터를 삭제할까요?\n${c.steps.length}개 step 이 모두 사라집니다.`,
      )
    ) {
      return;
    }
    doc.deleteChapter(selTrack, selChapter);
    setSelChapter((s) => Math.max(0, s > 0 ? s - 1 : 0));
  };

  const onDuplicateChapter = () => {
    doc.duplicateChapter(selTrack, selChapter);
    setSelChapter((s) => s + 1);
    flash('✓ 챕터 복제됨');
  };

  const onMoveChapter = (from: number, to: number) => {
    const finalTo = doc.moveChapter(selTrack, from, to);
    setSelChapter((prev) => {
      if (prev === from) return finalTo;
      if (from < prev && finalTo >= prev) return prev - 1;
      if (from > prev && finalTo <= prev) return prev + 1;
      return prev;
    });
  };

  const onAddStep = (kind: StepKind) => doc.addStep(selTrack, selChapter, kind);
  const onUpdateStep = (idx: number, patch: Partial<Step>) =>
    doc.updateStep(selTrack, selChapter, idx, patch);
  const onDeleteStep = (idx: number) => doc.deleteStep(selTrack, selChapter, idx);
  const onMoveStep = (from: number, to: number) =>
    doc.moveStep(selTrack, selChapter, from, to);

  const expandKey = (ti: number, ci: number) => `${ti}:${ci}`;
  const toggleExpand = (ti: number, ci: number) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      const k = expandKey(ti, ci);
      if (next.has(k)) next.delete(k);
      else next.add(k);
      return next;
    });
  };

  const expandAll = () => {
    setExpanded((prev) => {
      const next = new Set(prev);
      (doc.data.tracks[selTrack]?.chapters ?? []).forEach((_, i) => next.add(expandKey(selTrack, i)));
      return next;
    });
  };

  const collapseAll = () => {
    setExpanded((prev) => {
      const next = new Set(prev);
      [...next].forEach((k) => {
        if (k.startsWith(`${selTrack}:`)) next.delete(k);
      });
      return next;
    });
  };

  const savedAgo = useMemo(() => {
    if (!doc.savedAt) return null;
    return new Date(doc.savedAt).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
  }, [doc.savedAt]);

  const track = doc.data.tracks[selTrack];
  const chapter = track?.chapters[selChapter];

  if (!doc.loaded) {
    return <div style={{ padding: 40, color: 'var(--text-muted)' }}>로딩…</div>;
  }

  if (doc.data.tracks.length === 0) {
    return (
      <div className="app">
        <Header
          stats={doc.stats}
          savedAgo={savedAgo}
          hasData={false}
          showJson={showJson}
          onUpload={() => fileInputRef.current?.click()}
          onDownload={handleDownload}
          onReset={handleReset}
          onToggleJson={() => setShowJson((s) => !s)}
        />
        <input
          type="file"
          accept="application/json,.json"
          ref={fileInputRef}
          style={{ display: 'none' }}
          onChange={handleUpload}
        />
        <Welcome
          onUpload={() => fileInputRef.current?.click()}
          onStartEmpty={handleStartEmpty}
        />
        <Toast message={toast} />
      </div>
    );
  }

  return (
    <div className="app">
      <Header
        stats={doc.stats}
        savedAgo={savedAgo}
        hasData
        showJson={showJson}
        onUpload={() => fileInputRef.current?.click()}
        onDownload={handleDownload}
        onReset={handleReset}
        onToggleJson={() => setShowJson((s) => !s)}
      />
      <input
        type="file"
        accept="application/json,.json"
        ref={fileInputRef}
        style={{ display: 'none' }}
        onChange={handleUpload}
      />

      <div className={`main${showJson ? ' with-json' : ''}`}>
        <TrackSidebar
          tracks={doc.data.tracks}
          selectedIdx={selTrack}
          totalTracks={doc.stats.tracks}
          selectedTrack={track}
          onSelect={(i) => {
            setSelTrack(i);
            setSelChapter(0);
          }}
          onAddTrack={onAddTrack}
          onUpdateTrack={doc.updateTrack}
          onDeleteTrack={onDeleteTrack}
        />

        <ChapterRail
          track={track}
          trackIdx={selTrack}
          selectedChapterIdx={selChapter}
          expanded={expanded}
          dnd={dnd}
          onSelectChapter={setSelChapter}
          onToggleExpand={toggleExpand}
          onExpandAll={expandAll}
          onCollapseAll={collapseAll}
          onAddChapter={onAddChapter}
          onMoveChapter={onMoveChapter}
        />

        <ChapterEditor
          track={track}
          chapter={chapter}
          selectedChapterIdx={selChapter}
          onUpdateChapter={onUpdateChapter}
          onDuplicateChapter={onDuplicateChapter}
          onDeleteChapter={onDeleteChapter}
          onAddStep={onAddStep}
          onUpdateStep={onUpdateStep}
          onDeleteStep={onDeleteStep}
          onMoveStep={onMoveStep}
        />

        {showJson && (
          <JsonPane
            data={reindex(doc.data)}
            onCopy={copyJson}
            onClose={() => setShowJson(false)}
          />
        )}
      </div>

      <Toast message={toast} />
    </div>
  );
}
