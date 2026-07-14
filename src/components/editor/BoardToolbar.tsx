import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Home,
  Undo2,
  Redo2,
  Maximize2,
  Download,
  BarChart3,
  Check,
  Loader2,
  CloudOff,
  Save,
} from 'lucide-react';
import type { PlanBoard } from '@/types/board';
import type { SaveStatus } from '@/stores/boardStore';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { cn } from '@/utils/cn';

interface BoardToolbarProps {
  board: PlanBoard;
  saveStatus: SaveStatus;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onRename: (title: string) => void;
  onExpand?: () => void;
  onExport: () => void;
}

export function BoardToolbar({
  board,
  saveStatus,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onRename,
  onExpand,
  onExport,
}: BoardToolbarProps) {
  const navigate = useNavigate();
  const [title, setTitle] = useState(board.title);

  return (
    <header className="sticky top-0 z-30 flex items-center gap-1.5 border-b border-border bg-surface/90 px-3 py-2 backdrop-blur sm:gap-2 sm:px-4">
      <Link
        to="/"
        aria-label="홈으로"
        className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-soft transition-colors hover:bg-surface-muted hover:text-ink"
      >
        <Home size={18} />
      </Link>

      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onBlur={() => title.trim() && title !== board.title && onRename(title.trim())}
        onKeyDown={(e) => {
          if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
        }}
        aria-label="계획표 제목"
        className="min-w-0 flex-1 truncate rounded-lg bg-transparent px-2 py-1 text-base font-semibold text-ink outline-none hover:bg-surface-muted focus:bg-surface-muted sm:text-lg"
      />

      <SaveIndicator status={saveStatus} />

      <div className="flex items-center gap-0.5">
        <IconBtn label="실행 취소" onClick={onUndo} disabled={!canUndo}>
          <Undo2 size={18} />
        </IconBtn>
        <IconBtn label="다시 실행" onClick={onRedo} disabled={!canRedo}>
          <Redo2 size={18} />
        </IconBtn>
        {onExpand && (
          <IconBtn label="9×9로 확장" onClick={onExpand} className="hidden sm:flex">
            <Maximize2 size={18} />
          </IconBtn>
        )}
        <IconBtn
          label="전체 현황"
          onClick={() => navigate(`/board/${board.id}/dashboard`)}
        >
          <BarChart3 size={18} />
        </IconBtn>
        <IconBtn label="내보내기" onClick={onExport}>
          <Download size={18} />
        </IconBtn>
        <ThemeToggle />
      </div>
    </header>
  );
}

function IconBtn({
  label,
  onClick,
  disabled,
  className,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'flex h-9 w-9 items-center justify-center rounded-lg text-ink-soft transition-colors hover:bg-surface-muted hover:text-ink disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent',
        className,
      )}
    >
      {children}
    </button>
  );
}

const SAVE_UI: Record<SaveStatus, { icon: React.ReactNode; label: string; className: string }> = {
  idle: { icon: <Save size={14} />, label: '', className: 'text-ink-soft' },
  saving: { icon: <Loader2 size={14} className="animate-spin" />, label: '저장 중', className: 'text-ink-soft' },
  saved: { icon: <Check size={14} />, label: '저장됨', className: 'text-status-completed' },
  error: { icon: <CloudOff size={14} />, label: '저장 실패', className: 'text-status-overdue' },
};

function SaveIndicator({ status }: { status: SaveStatus }) {
  const ui = SAVE_UI[status];
  return (
    <span
      className={cn('mr-1 hidden items-center gap-1 text-xs sm:inline-flex', ui.className)}
      aria-live="polite"
    >
      {ui.icon}
      {ui.label}
    </span>
  );
}
