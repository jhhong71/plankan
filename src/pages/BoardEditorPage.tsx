import { useEffect, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MousePointerClick } from 'lucide-react';
import type { MobileView, PlanCell } from '@/types/board';
import { useBoardStore } from '@/stores/boardStore';
import { useUiStore } from '@/stores/uiStore';
import { useIsMobile } from '@/utils/useMediaQuery';
import { MandalartBoard } from '@/components/board/MandalartBoard';
import { FreeGridBoard } from '@/components/board/FreeGridBoard';
import { FocusBoard } from '@/components/board/FocusBoard';
import { ListBoard } from '@/components/board/ListBoard';
import { CellDetailPanel } from '@/components/editor/CellDetailPanel';
import { BoardToolbar } from '@/components/editor/BoardToolbar';
import { GridControls } from '@/components/editor/GridControls';
import { MobileViewSwitch } from '@/components/editor/MobileViewSwitch';
import { ExpandModal } from '@/components/editor/ExpandModal';
import { ExportModal } from '@/components/editor/ExportModal';
import { BottomSheet } from '@/components/common/BottomSheet';

export function BoardEditorPage() {
  const { id } = useParams<{ id: string }>();
  const current = useBoardStore((s) => s.current);
  const history = useBoardStore((s) => s.history);
  const saveStatus = useBoardStore((s) => s.saveStatus);
  const loadBoard = useBoardStore((s) => s.loadBoard);
  const updateCell = useBoardStore((s) => s.updateCell);
  const setBoardTitle = useBoardStore((s) => s.setBoardTitle);
  const resizeGrid = useBoardStore((s) => s.resizeGrid);
  const expandTo9x9 = useBoardStore((s) => s.expandTo9x9);
  const undo = useBoardStore((s) => s.undo);
  const redo = useBoardStore((s) => s.redo);

  const selectedCellId = useUiStore((s) => s.selectedCellId);
  const selectCell = useUiStore((s) => s.selectCell);
  const setFocusIndex = useUiStore((s) => s.setFocusIndex);
  const mobileViewOverride = useUiStore((s) => s.mobileViewOverride);
  const setMobileView = useUiStore((s) => s.setMobileView);

  const isMobile = useIsMobile();
  const boardRef = useRef<HTMLDivElement>(null);
  const [expandOpen, setExpandOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);

  // 보드 로드 & 진입 시 선택 초기화
  useEffect(() => {
    if (id && current?.id !== id) loadBoard(id);
  }, [id, current?.id, loadBoard]);

  useEffect(() => {
    selectCell(null);
    setFocusIndex(null);
    setMobileView(null);
  }, [id, selectCell, setFocusIndex, setMobileView]);

  // 실행 취소/다시 실행 단축키
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      if (!mod) return;
      const key = e.key.toLowerCase();
      const editing =
        document.activeElement instanceof HTMLTextAreaElement ||
        document.activeElement instanceof HTMLInputElement;
      if (key === 'z' && !e.shiftKey) {
        if (editing) return;
        e.preventDefault();
        undo();
      } else if ((key === 'z' && e.shiftKey) || key === 'y') {
        if (editing) return;
        e.preventDefault();
        redo();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [undo, redo]);

  if (!current || current.id !== id) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-3 text-ink-soft">
        <p>계획표를 불러오는 중…</p>
        <Link to="/" className="text-sm text-brand hover:underline">
          홈으로 돌아가기
        </Link>
      </div>
    );
  }

  const selectedCell: PlanCell | undefined = current.cells.find((c) => c.id === selectedCellId);
  const isMandalart = current.boardType === 'mandalart-9x9';
  const isFree = current.boardType === 'free-grid' || current.boardType === 'custom-grid';
  const mobileView: MobileView = mobileViewOverride ?? current.settings.mobileView;

  function handleSelect(cellId: string) {
    selectCell(cellId);
  }
  function handleCommitTitle(cellId: string, title: string) {
    updateCell(cellId, { title });
  }
  function handleDetailChange(patch: Partial<PlanCell>) {
    if (selectedCellId) updateCell(selectedCellId, patch);
  }

  function renderBoard() {
    if (!current) return null;
    if (isMandalart) {
      if (isMobile) {
        if (mobileView === 'focus')
          return (
            <FocusBoard
              board={current}
              selectedCellId={selectedCellId}
              onSelect={handleSelect}
              onCommitTitle={handleCommitTitle}
            />
          );
        if (mobileView === 'list')
          return (
            <ListBoard board={current} selectedCellId={selectedCellId} onSelect={handleSelect} />
          );
      }
      return (
        <MandalartBoard
          board={current}
          selectedCellId={selectedCellId}
          onSelect={handleSelect}
          onCommitTitle={handleCommitTitle}
        />
      );
    }
    return (
      <FreeGridBoard
        board={current}
        selectedCellId={selectedCellId}
        onSelect={handleSelect}
        onCommitTitle={handleCommitTitle}
        draggable={isFree && !isMobile}
        highlightCenter={current.boardType === 'quick-3x3'}
      />
    );
  }

  return (
    <div className="flex h-screen flex-col">
      <BoardToolbar
        board={current}
        saveStatus={saveStatus}
        canUndo={history.past.length > 0}
        canRedo={history.future.length > 0}
        onUndo={undo}
        onRedo={redo}
        onRename={setBoardTitle}
        onExpand={current.boardType === 'quick-3x3' ? () => setExpandOpen(true) : undefined}
        onExport={() => setExportOpen(true)}
      />

      <div className="flex min-h-0 flex-1">
        {/* 보드 영역 */}
        <main className="min-w-0 flex-1 overflow-auto p-3 sm:p-6">
          <div className="mx-auto flex max-w-4xl flex-col gap-3">
            {isMobile && isMandalart && (
              <MobileViewSwitch
                value={mobileView}
                onChange={(v) => {
                  setMobileView(v);
                  if (v !== 'focus') setFocusIndex(null);
                }}
              />
            )}
            {isFree && <GridControls board={current} onResize={resizeGrid} />}

            <div ref={boardRef} className="rounded-2xl">
              {renderBoard()}
            </div>
          </div>
        </main>

        {/* 데스크톱 상세 패널 */}
        {!isMobile && (
          <aside className="w-[360px] shrink-0 overflow-y-auto border-l border-border bg-surface p-5">
            {selectedCell ? (
              <CellDetailPanel
                key={selectedCell.id}
                cell={selectedCell}
                autoProgress={current.settings.autoProgress}
                onChange={handleDetailChange}
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-3 text-center text-ink-soft">
                <MousePointerClick size={28} />
                <p className="text-sm">
                  칸을 선택하면 여기에서
                  <br />
                  상태·진행률·마감일 등을 설정할 수 있어요.
                </p>
              </div>
            )}
          </aside>
        )}
      </div>

      {/* 모바일 상세: 바텀시트 */}
      {isMobile && (
        <BottomSheet
          open={!!selectedCell}
          onClose={() => selectCell(null)}
          title={selectedCell?.title.trim() || '목표 편집'}
        >
          {selectedCell && (
            <CellDetailPanel
              key={selectedCell.id}
              cell={selectedCell}
              autoProgress={current.settings.autoProgress}
              onChange={handleDetailChange}
            />
          )}
        </BottomSheet>
      )}

      <ExpandModal
        open={expandOpen}
        board={current}
        onClose={() => setExpandOpen(false)}
        onConfirm={() => {
          expandTo9x9();
          setExpandOpen(false);
          selectCell(null);
        }}
      />
      <ExportModal
        open={exportOpen}
        board={current}
        getCaptureEl={() => boardRef.current}
        onClose={() => setExportOpen(false)}
      />
    </div>
  );
}
