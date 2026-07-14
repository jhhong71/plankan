import { Grid3x3, Focus, List } from 'lucide-react';
import type { MobileView } from '@/types/board';
import { cn } from '@/utils/cn';

interface MobileViewSwitchProps {
  value: MobileView;
  onChange: (view: MobileView) => void;
}

const OPTIONS: { key: MobileView; label: string; icon: React.ReactNode }[] = [
  { key: 'focus', label: '집중', icon: <Focus size={15} /> },
  { key: 'overview', label: '전체', icon: <Grid3x3 size={15} /> },
  { key: 'list', label: '목록', icon: <List size={15} /> },
];

export function MobileViewSwitch({ value, onChange }: MobileViewSwitchProps) {
  return (
    <div
      role="tablist"
      aria-label="보기 방식"
      className="flex rounded-xl border border-border bg-surface p-1"
    >
      {OPTIONS.map((o) => (
        <button
          key={o.key}
          role="tab"
          aria-selected={value === o.key}
          onClick={() => onChange(o.key)}
          className={cn(
            'flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-sm transition-colors',
            value === o.key ? 'bg-brand text-white' : 'text-ink-soft',
          )}
        >
          {o.icon}
          {o.label}
        </button>
      ))}
    </div>
  );
}
