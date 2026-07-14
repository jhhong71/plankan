import { Clock, Check } from 'lucide-react';
import type { TemplateMeta } from '@/constants/templates';
import { TemplatePreview } from './TemplatePreview';
import { cn } from '@/utils/cn';

interface TemplateCardProps {
  template: TemplateMeta;
  selected: boolean;
  onSelect: () => void;
}

export function TemplateCard({ template, selected, onSelect }: TemplateCardProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={cn(
        'group relative flex w-full flex-col gap-3 rounded-2xl border-2 bg-surface p-4 text-left transition-all',
        selected
          ? 'border-brand shadow-md'
          : 'border-border hover:border-brand/40 hover:shadow-sm',
      )}
    >
      {selected && (
        <span className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-brand text-white">
          <Check size={14} />
        </span>
      )}
      <div className="flex aspect-square w-full max-w-[120px] items-center justify-center self-center rounded-xl bg-canvas p-3">
        <TemplatePreview boardType={template.boardType} />
      </div>
      <div>
        <p className="text-xs font-medium text-brand">{template.tagline}</p>
        <h3 className="mt-0.5 text-base font-semibold text-ink">{template.name}</h3>
        <p className="mt-1 text-sm text-ink-soft">{template.usage}</p>
      </div>
      <div className="mt-auto flex items-center gap-1.5 text-xs text-ink-soft">
        <Clock size={13} />
        <span>예상 작성 시간 · {template.estimate}</span>
      </div>
    </button>
  );
}
