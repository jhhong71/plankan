import type { PlanBoard } from '@/types/board';
import { cellAt } from '@/utils/grid';
import { roleAt } from '@/utils/mandalart';
import { PlanCell, type CellVisual } from './PlanCell';
import { useCellFocus } from './useCellFocus';
import { cn } from '@/utils/cn';

interface MandalartBoardProps {
  board: PlanBoard;
  selectedCellId: string | null;
  onSelect: (cellId: string) => void;
  onCommitTitle: (cellId: string, title: string) => void;
}

function visualFor(row: number, col: number): CellVisual {
  const role = roleAt(row, col);
  if (role === 'center') return 'center';
  if (role === 'key' || role === 'key-mirror') return 'key';
  return 'detail';
}

export function MandalartBoard({
  board,
  selectedCellId,
  onSelect,
  onCommitTitle,
}: MandalartBoardProps) {
  const { navigate } = useCellFocus();

  return (
    <div
      role="grid"
      aria-label="9×9 만다라트 계획표"
      className="grid grid-cols-3 gap-2 sm:gap-3"
    >
      {Array.from({ length: 3 }).map((_, br) =>
        Array.from({ length: 3 }).map((__, bc) => {
          const isCenterBlock = br === 1 && bc === 1;
          return (
            <div
              key={`block-${br}-${bc}`}
              className={cn(
                'grid grid-cols-3 gap-1 rounded-xl p-1',
                isCenterBlock ? 'bg-brand/10 ring-1 ring-brand/30' : 'bg-surface-muted/40',
              )}
            >
              {Array.from({ length: 3 }).map((___, ir) =>
                Array.from({ length: 3 }).map((____, ic) => {
                  const row = br * 3 + ir;
                  const col = bc * 3 + ic;
                  const cell = cellAt(board.cells, row, col);
                  if (!cell) return <div key={`${row}-${col}`} />;
                  return (
                    <PlanCell
                      key={cell.id}
                      cell={cell}
                      visual={visualFor(row, col)}
                      scale="sm"
                      selected={selectedCellId === cell.id}
                      settings={board.settings}
                      onSelect={() => onSelect(cell.id)}
                      onCommitTitle={(title) => onCommitTitle(cell.id, title)}
                      onNavigate={(dir) =>
                        navigate(cell, dir, board.cells, board.rows, board.columns)
                      }
                    />
                  );
                }),
              )}
            </div>
          );
        }),
      )}
    </div>
  );
}
