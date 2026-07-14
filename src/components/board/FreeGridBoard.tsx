import {
  DndContext,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  useDraggable,
  useDroppable,
  type DragEndEvent,
} from '@dnd-kit/core';
import { GripVertical } from 'lucide-react';
import type { PlanBoard, PlanCell as PlanCellType } from '@/types/board';
import { toGrid } from '@/utils/grid';
import { PlanCell, type CellVisual } from './PlanCell';
import { useCellFocus } from './useCellFocus';
import { useBoardStore } from '@/stores/boardStore';

interface FreeGridBoardProps {
  board: PlanBoard;
  selectedCellId: string | null;
  onSelect: (cellId: string) => void;
  onCommitTitle: (cellId: string, title: string) => void;
  /** 드래그 앤 드롭 허용 (자유형/사용자 정의) */
  draggable?: boolean;
  /** quick-3x3 중앙 강조 */
  highlightCenter?: boolean;
}

export function FreeGridBoard({
  board,
  selectedCellId,
  onSelect,
  onCommitTitle,
  draggable = false,
  highlightCenter = false,
}: FreeGridBoardProps) {
  const moveCell = useBoardStore((s) => s.moveCell);
  const { navigate } = useCellFocus();
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor),
  );

  const grid = toGrid(board.cells, board.rows, board.columns);

  function visualFor(cell: PlanCellType): CellVisual {
    if (highlightCenter && cell.role === 'center') return 'center';
    if (highlightCenter && cell.role === 'key') return 'key';
    return 'plain';
  }

  const gridEl = (
    <div
      role="grid"
      aria-label={`${board.rows}×${board.columns} 계획표`}
      className="grid gap-2"
      style={{ gridTemplateColumns: `repeat(${board.columns}, minmax(0, 1fr))` }}
    >
      {grid.flatMap((rowCells, r) =>
        rowCells.map((cell, c) => {
          if (!cell) return <div key={`empty-${r}-${c}`} />;
          const inner = (
            <PlanCell
              cell={cell}
              visual={visualFor(cell)}
              scale={board.rows <= 3 ? 'lg' : board.rows <= 6 ? 'md' : 'sm'}
              selected={selectedCellId === cell.id}
              settings={board.settings}
              onSelect={() => onSelect(cell.id)}
              onCommitTitle={(title) => onCommitTitle(cell.id, title)}
              onNavigate={(dir) => navigate(cell, dir, board.cells, board.rows, board.columns)}
            />
          );
          return draggable && !cell.isLocked ? (
            <DraggableCell key={cell.id} id={cell.id}>
              {inner}
            </DraggableCell>
          ) : (
            <div key={cell.id}>{inner}</div>
          );
        }),
      )}
    </div>
  );

  if (!draggable) return gridEl;

  function handleDragEnd(e: DragEndEvent) {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const target = board.cells.find((c) => c.id === over.id);
    if (target) moveCell(String(active.id), target.row, target.column);
  }

  return (
    <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
      {gridEl}
    </DndContext>
  );
}

function DraggableCell({ id, children }: { id: string; children: React.ReactNode }) {
  const { setNodeRef: setDrag, listeners, attributes, isDragging } = useDraggable({ id });
  const { setNodeRef: setDrop, isOver } = useDroppable({ id });

  return (
    <div
      ref={(node) => {
        setDrag(node);
        setDrop(node);
      }}
      className="group/drag relative"
      style={{ opacity: isDragging ? 0.4 : 1 }}
    >
      {children}
      {isOver && (
        <div className="pointer-events-none absolute inset-0 rounded-cell ring-2 ring-brand" />
      )}
      <button
        type="button"
        aria-label="드래그해서 이동"
        {...listeners}
        {...attributes}
        className="absolute left-0.5 top-0.5 z-10 cursor-grab rounded bg-black/5 p-0.5 text-ink-soft opacity-0 transition-opacity hover:bg-black/10 group-hover/drag:opacity-100 active:cursor-grabbing dark:bg-white/10"
      >
        <GripVertical size={13} />
      </button>
    </div>
  );
}
