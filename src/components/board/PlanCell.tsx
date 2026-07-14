import { useEffect, useRef, useState } from 'react';
import { CheckSquare, CalendarClock } from 'lucide-react';
import type { PlanBoard, PlanCell as PlanCellType } from '@/types/board';
import { derivedStatus } from '@/utils/progress';
import { resolveColor, STATUS_META } from '@/constants/categories';
import { cn } from '@/utils/cn';

export type CellVisual = 'center' | 'key' | 'detail' | 'plain';

interface PlanCellProps {
  cell: PlanCellType;
  visual?: CellVisual;
  selected: boolean;
  settings: PlanBoard['settings'];
  /** small(9×9) / medium / large */
  scale?: 'sm' | 'md' | 'lg';
  onSelect: () => void;
  onCommitTitle: (title: string) => void;
  onNavigate?: (dir: 'up' | 'down' | 'left' | 'right' | 'next' | 'prev') => void;
}

const VISUAL_BG: Record<CellVisual, string> = {
  center: 'bg-brand text-white',
  key: 'bg-brand-soft text-ink',
  detail: 'bg-surface text-ink',
  plain: 'bg-surface text-ink',
};

export function PlanCell({
  cell,
  visual = 'plain',
  selected,
  settings,
  scale = 'md',
  onSelect,
  onCommitTitle,
  onNavigate,
}: PlanCellProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(cell.title);
  const taRef = useRef<HTMLTextAreaElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!editing) setDraft(cell.title);
  }, [cell.title, editing]);

  useEffect(() => {
    if (editing) {
      taRef.current?.focus();
      taRef.current?.select();
    }
  }, [editing]);

  function commit() {
    setEditing(false);
    if (draft !== cell.title) onCommitTitle(draft.trim());
  }

  const status = derivedStatus(cell);
  const color = resolveColor(cell.color);
  const isCenter = visual === 'center';
  const showProgress = settings.showProgress && cell.progress > 0;
  const showStatus = settings.showStatus && cell.title.trim() !== '';

  const fontSize =
    scale === 'sm' ? 'text-[10px] sm:text-[11px]' : scale === 'lg' ? 'text-base' : 'text-sm';
  const pad = scale === 'sm' ? 'p-1' : 'p-2';

  return (
    <div
      ref={rootRef}
      data-cell-id={cell.id}
      role="gridcell"
      tabIndex={editing ? -1 : 0}
      aria-label={cell.title || '빈 칸'}
      onClick={() => {
        onSelect();
        if (!editing) setEditing(true);
      }}
      onKeyDown={(e) => {
        if (editing) return;
        if (e.key === 'Enter') {
          e.preventDefault();
          onSelect();
          setEditing(true);
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          onNavigate?.('up');
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          onNavigate?.('down');
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          onNavigate?.('left');
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          onNavigate?.('right');
        }
      }}
      className={cn(
        'relative flex aspect-square cursor-text flex-col overflow-hidden rounded-cell border text-left outline-none transition-all',
        VISUAL_BG[visual],
        pad,
        selected
          ? 'border-brand ring-2 ring-brand/40'
          : 'border-border hover:border-brand/40',
        status === 'completed' && !isCenter && 'opacity-60',
      )}
      style={color ? { borderLeftColor: color, borderLeftWidth: 3 } : undefined}
    >
      {showStatus && (
        <span
          className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full"
          style={{ backgroundColor: STATUS_META[status].color }}
          title={STATUS_META[status].label}
        />
      )}

      {editing ? (
        <textarea
          ref={taRef}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              commit();
              if (e.nativeEvent instanceof KeyboardEvent) rootRef.current?.focus();
            } else if (e.key === 'Escape') {
              e.preventDefault();
              setDraft(cell.title);
              setEditing(false);
              rootRef.current?.focus();
            } else if (e.key === 'Tab') {
              commit();
              // 기본 Tab 이동은 DOM 순서를 따름
            }
          }}
          className={cn(
            'w-full flex-1 resize-none bg-transparent leading-tight outline-none',
            fontSize,
            isCenter ? 'font-semibold placeholder:text-white/60' : 'placeholder:text-ink-soft/50',
          )}
          placeholder={isCenter ? '중심 목표' : '입력…'}
        />
      ) : (
        <div className="flex flex-1 flex-col">
          <p
            className={cn(
              'flex-1 whitespace-pre-wrap break-words leading-tight',
              fontSize,
              isCenter && 'font-semibold',
              cell.title.trim() === '' && 'text-ink-soft/40',
              scale === 'sm' ? 'line-clamp-3' : 'line-clamp-3',
            )}
          >
            {cell.title || (isCenter ? '중심 목표' : '')}
          </p>

          {scale !== 'sm' && (cell.checklist.length > 0 || cell.dueDate) && (
            <div className="mt-1 flex items-center gap-2 text-[10px] text-ink-soft">
              {cell.checklist.length > 0 && (
                <span className="inline-flex items-center gap-0.5">
                  <CheckSquare size={11} />
                  {cell.checklist.filter((c) => c.completed).length}/{cell.checklist.length}
                </span>
              )}
              {settings.showDates && cell.dueDate && (
                <span className="inline-flex items-center gap-0.5">
                  <CalendarClock size={11} />
                  {cell.dueDate.slice(5)}
                </span>
              )}
            </div>
          )}
        </div>
      )}

      {showProgress && (
        <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-black/10">
          <div
            className="h-full rounded-full"
            style={{
              width: `${cell.progress}%`,
              backgroundColor: isCenter ? 'rgba(255,255,255,0.9)' : 'var(--color-brand)',
            }}
          />
        </div>
      )}
    </div>
  );
}
