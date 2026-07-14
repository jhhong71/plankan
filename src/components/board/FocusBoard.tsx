import { ArrowLeft } from 'lucide-react';
import type { PlanBoard } from '@/types/board';
import { cellAt } from '@/utils/grid';
import { MANDALART_DIRECTIONS, roleAt } from '@/utils/mandalart';
import { PlanCell } from './PlanCell';
import { useCellFocus } from './useCellFocus';
import { useUiStore } from '@/stores/uiStore';
import { cn } from '@/utils/cn';

interface FocusBoardProps {
  board: PlanBoard;
  selectedCellId: string | null;
  onSelect: (cellId: string) => void;
  onCommitTitle: (cellId: string, title: string) => void;
}

/** 모바일 집중 보기: 9×9의 특정 3×3 영역만 확대 (5.4 / 10) */
export function FocusBoard({ board, selectedCellId, onSelect, onCommitTitle }: FocusBoardProps) {
  const focusIndex = useUiStore((s) => s.focusIndex);
  const setFocusIndex = useUiStore((s) => s.setFocusIndex);
  const { navigate } = useCellFocus();

  // 어떤 3×3 블록을 볼지 결정
  const block =
    focusIndex === null
      ? { originRow: 3, originCol: 3, center: true }
      : {
          originRow: MANDALART_DIRECTIONS[focusIndex].blockRow * 3,
          originCol: MANDALART_DIRECTIONS[focusIndex].blockCol * 3,
          center: false,
        };

  const keyCell =
    focusIndex !== null
      ? cellAt(
          board.cells,
          MANDALART_DIRECTIONS[focusIndex].keyRow,
          MANDALART_DIRECTIONS[focusIndex].keyCol,
        )
      : null;

  return (
    <div>
      {/* 핵심 목표 이동 칩 */}
      <div className="mb-3 flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setFocusIndex(null)}
          className={cn(
            'shrink-0 rounded-full border px-3 py-1.5 text-sm transition-colors',
            focusIndex === null
              ? 'border-brand bg-brand text-white'
              : 'border-border bg-surface text-ink-soft',
          )}
        >
          중앙
        </button>
        {MANDALART_DIRECTIONS.map((dir, i) => {
          const kc = cellAt(board.cells, dir.keyRow, dir.keyCol);
          return (
            <button
              key={i}
              type="button"
              onClick={() => setFocusIndex(i)}
              className={cn(
                'shrink-0 rounded-full border px-3 py-1.5 text-sm transition-colors',
                focusIndex === i
                  ? 'border-brand bg-brand text-white'
                  : 'border-border bg-surface text-ink-soft',
              )}
            >
              {kc?.title.trim() || `핵심 ${i + 1}`}
            </button>
          );
        })}
      </div>

      {!block.center && (
        <button
          type="button"
          onClick={() => setFocusIndex(null)}
          className="mb-2 inline-flex items-center gap-1 text-sm text-ink-soft"
        >
          <ArrowLeft size={15} /> 중앙으로 · {keyCell?.title.trim() || '핵심 목표'}
        </button>
      )}

      <div className="grid grid-cols-3 gap-2">
        {Array.from({ length: 3 }).map((_, ir) =>
          Array.from({ length: 3 }).map((__, ic) => {
            const row = block.originRow + ir;
            const col = block.originCol + ic;
            const cell = cellAt(board.cells, row, col);
            if (!cell) return <div key={`${row}-${col}`} />;
            const role = roleAt(row, col);
            const visual =
              role === 'center' ? 'center' : role === 'key' || role === 'key-mirror' ? 'key' : 'detail';
            const isKeyInCenter = block.center && role === 'key';
            return (
              <div key={cell.id} className="relative">
                <PlanCell
                  cell={cell}
                  visual={visual}
                  scale="lg"
                  selected={selectedCellId === cell.id}
                  settings={board.settings}
                  onSelect={() => onSelect(cell.id)}
                  onCommitTitle={(title) => onCommitTitle(cell.id, title)}
                  onNavigate={(dir) => navigate(cell, dir, board.cells, board.rows, board.columns)}
                />
                {isKeyInCenter && (
                  <button
                    type="button"
                    aria-label="이 핵심 목표의 세부 영역 열기"
                    onClick={() => {
                      const idx = MANDALART_DIRECTIONS.findIndex(
                        (d) => d.keyRow === row && d.keyCol === col,
                      );
                      if (idx >= 0) setFocusIndex(idx);
                    }}
                    className="absolute bottom-1 right-1 rounded-full bg-brand px-2 py-0.5 text-[10px] font-medium text-white"
                  >
                    열기
                  </button>
                )}
              </div>
            );
          }),
        )}
      </div>
    </div>
  );
}
