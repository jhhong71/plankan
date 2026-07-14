import type { DerivedStatus } from '@/types/board';
import { STATUS_META } from '@/constants/categories';
import { cn } from '@/utils/cn';

export function StatusDot({ status, className }: { status: DerivedStatus; className?: string }) {
  const meta = STATUS_META[status];
  return (
    <span
      className={cn('inline-block h-2 w-2 shrink-0 rounded-full', className)}
      style={{ backgroundColor: meta.color }}
      aria-label={meta.label}
      title={meta.label}
    />
  );
}

export function StatusBadge({ status }: { status: DerivedStatus }) {
  const meta = STATUS_META[status];
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium"
      style={{ backgroundColor: `${meta.color}1f`, color: meta.color }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: meta.color }} />
      {meta.label}
    </span>
  );
}
