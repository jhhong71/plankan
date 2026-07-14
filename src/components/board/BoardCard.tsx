import { useNavigate } from 'react-router-dom';
import { Copy, Trash2, MoreVertical } from 'lucide-react';
import { useState } from 'react';
import type { PlanBoard } from '@/types/board';
import { TemplatePreview } from '@/components/template/TemplatePreview';
import { ProgressBar } from '@/components/common/ProgressBar';
import { boardProgress } from '@/utils/progress';
import { cn } from '@/utils/cn';

const TYPE_LABEL: Record<PlanBoard['boardType'], string> = {
  'quick-3x3': '3×3 빠른 계획',
  'mandalart-9x9': '9×9 만다라트',
  'free-grid': '자유형',
  'custom-grid': '사용자 정의',
};

interface BoardCardProps {
  board: PlanBoard;
  onDuplicate: (id: string) => void;
  onDelete: (board: PlanBoard) => void;
}

export function BoardCard({ board, onDuplicate, onDelete }: BoardCardProps) {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const progress = boardProgress(board);
  const filled = board.cells.filter((c) => c.title.trim() !== '').length;

  return (
    <div
      className="group relative flex cursor-pointer flex-col gap-3 rounded-2xl border border-border bg-surface p-4 transition-all hover:border-brand/40 hover:shadow-md"
      onClick={() => navigate(`/board/${board.id}`)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter') navigate(`/board/${board.id}`);
      }}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex aspect-square w-14 items-center justify-center rounded-lg bg-canvas p-2">
          <TemplatePreview boardType={board.boardType} />
        </div>
        <div className="relative">
          <button
            type="button"
            aria-label="계획표 메뉴"
            className="rounded-md p-1 text-ink-soft opacity-0 transition-opacity hover:bg-surface-muted group-hover:opacity-100"
            onClick={(e) => {
              e.stopPropagation();
              setMenuOpen((o) => !o);
            }}
          >
            <MoreVertical size={18} />
          </button>
          {menuOpen && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={(e) => {
                  e.stopPropagation();
                  setMenuOpen(false);
                }}
              />
              <div className="absolute right-0 top-8 z-20 w-36 overflow-hidden rounded-lg border border-border bg-surface py-1 shadow-lg">
                <MenuItem
                  icon={<Copy size={15} />}
                  label="복제"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDuplicate(board.id);
                    setMenuOpen(false);
                  }}
                />
                <MenuItem
                  icon={<Trash2 size={15} />}
                  label="삭제"
                  danger
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(board);
                    setMenuOpen(false);
                  }}
                />
              </div>
            </>
          )}
        </div>
      </div>

      <div>
        <h3 className="line-clamp-2 font-semibold text-ink">{board.title}</h3>
        <p className="mt-0.5 text-xs text-ink-soft">
          {TYPE_LABEL[board.boardType]} · {filled}개 작성됨
        </p>
      </div>

      <div className="mt-auto">
        <div className="mb-1 flex items-center justify-between text-xs text-ink-soft">
          <span>진행률</span>
          <span className="font-medium text-ink">{progress}%</span>
        </div>
        <ProgressBar value={progress} />
      </div>
    </div>
  );
}

function MenuItem({
  icon,
  label,
  danger,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  danger?: boolean;
  onClick: (e: React.MouseEvent) => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex w-full items-center gap-2 px-3 py-2 text-left text-sm transition-colors hover:bg-surface-muted',
        danger ? 'text-status-overdue' : 'text-ink',
      )}
    >
      {icon}
      {label}
    </button>
  );
}
