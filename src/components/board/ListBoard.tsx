import type { PlanBoard, PlanCell } from '@/types/board';
import { derivedStatus } from '@/utils/progress';
import { resolveColor } from '@/constants/categories';
import { StatusDot } from '@/components/common/StatusBadge';
import { cn } from '@/utils/cn';

interface ListBoardProps {
  board: PlanBoard;
  selectedCellId: string | null;
  onSelect: (cellId: string) => void;
}

/** 목록 보기: 모든 목표를 단계별 목록으로 (10. 모바일) */
export function ListBoard({ board, selectedCellId, onSelect }: ListBoardProps) {
  const rows: { cell: PlanCell; depth: number }[] = [];

  if (board.boardType === 'mandalart-9x9') {
    const center = board.cells.find((c) => c.role === 'center');
    if (center) rows.push({ cell: center, depth: 0 });
    const keys = board.cells
      .filter((c) => c.role === 'key')
      .sort((a, b) => a.row - b.row || a.column - b.column);
    for (const key of keys) {
      rows.push({ cell: key, depth: 1 });
      // 연결된 세부 행동
      const mirror = board.cells.find(
        (c) => c.role === 'key-mirror' && c.linkedGoalId === key.linkedGoalId,
      );
      if (mirror) {
        const details = board.cells
          .filter((c) => c.parentCellId === mirror.id && c.title.trim() !== '')
          .sort((a, b) => a.row - b.row || a.column - b.column);
        for (const d of details) rows.push({ cell: d, depth: 2 });
      }
    }
  } else {
    const center = board.cells.find((c) => c.role === 'center');
    if (center) rows.push({ cell: center, depth: 0 });
    for (const c of board.cells) {
      if (c.role === 'center') continue;
      if (c.title.trim() !== '') rows.push({ cell: c, depth: center ? 1 : 0 });
    }
  }

  if (rows.length === 0) {
    return (
      <p className="py-12 text-center text-ink-soft">
        아직 입력된 목표가 없어요. 다른 보기에서 칸을 채워보세요.
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-1.5">
      {rows.map(({ cell, depth }) => {
        const status = derivedStatus(cell);
        const color = resolveColor(cell.color);
        return (
          <li key={cell.id} style={{ paddingLeft: depth * 16 }}>
            <button
              type="button"
              onClick={() => onSelect(cell.id)}
              className={cn(
                'flex w-full items-center gap-2.5 rounded-lg border bg-surface px-3 py-2.5 text-left transition-colors',
                selectedCellId === cell.id ? 'border-brand ring-1 ring-brand/40' : 'border-border',
              )}
              style={color ? { borderLeftColor: color, borderLeftWidth: 3 } : undefined}
            >
              <StatusDot status={status} />
              <span
                className={cn(
                  'flex-1 truncate',
                  depth === 0 ? 'font-semibold text-ink' : 'text-ink',
                  cell.title.trim() === '' && 'text-ink-soft/50',
                )}
              >
                {cell.title || '(비어 있음)'}
              </span>
              {board.settings.showProgress && cell.progress > 0 && (
                <span className="shrink-0 text-xs font-medium text-ink-soft">{cell.progress}%</span>
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
