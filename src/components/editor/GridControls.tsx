import { Minus, Plus } from 'lucide-react';
import type { PlanBoard } from '@/types/board';
import { MIN_DIM, MAX_DIM } from '@/utils/grid';
import { cn } from '@/utils/cn';

interface GridControlsProps {
  board: PlanBoard;
  onResize: (rows: number, columns: number) => void;
}

/** 자유형/사용자 정의 계획표의 행·열 조절 (6.4) */
export function GridControls({ board, onResize }: GridControlsProps) {
  return (
    <div className="flex flex-wrap items-center gap-4 rounded-xl border border-border bg-surface px-4 py-2.5 text-sm">
      <Stepper
        label="행"
        value={board.rows}
        onDec={() => onResize(board.rows - 1, board.columns)}
        onInc={() => onResize(board.rows + 1, board.columns)}
      />
      <Stepper
        label="열"
        value={board.columns}
        onDec={() => onResize(board.rows, board.columns - 1)}
        onInc={() => onResize(board.rows, board.columns + 1)}
      />
      <span className="text-xs text-ink-soft">
        {MIN_DIM}~{MAX_DIM} 범위 · 줄이면 범위 밖 칸은 사라져요
      </span>
    </div>
  );
}

function Stepper({
  label,
  value,
  onDec,
  onInc,
}: {
  label: string;
  value: number;
  onDec: () => void;
  onInc: () => void;
}) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="text-ink-soft">{label}</span>
      <div className="flex items-center rounded-lg border border-border">
        <StepBtn onClick={onDec} disabled={value <= MIN_DIM} label={`${label} 줄이기`}>
          <Minus size={14} />
        </StepBtn>
        <span className="w-8 text-center font-medium text-ink">{value}</span>
        <StepBtn onClick={onInc} disabled={value >= MAX_DIM} label={`${label} 늘리기`}>
          <Plus size={14} />
        </StepBtn>
      </div>
    </div>
  );
}

function StepBtn({
  onClick,
  disabled,
  label,
  children,
}: {
  onClick: () => void;
  disabled?: boolean;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className={cn(
        'flex h-7 w-7 items-center justify-center text-ink-soft transition-colors hover:text-ink disabled:opacity-30',
      )}
    >
      {children}
    </button>
  );
}
