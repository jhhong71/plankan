import { useState } from 'react';
import { Plus, X, Check } from 'lucide-react';
import type { ChecklistItem } from '@/types/board';
import { uid } from '@/utils/id';
import { cn } from '@/utils/cn';

interface ChecklistEditorProps {
  items: ChecklistItem[];
  onChange: (items: ChecklistItem[]) => void;
}

export function ChecklistEditor({ items, onChange }: ChecklistEditorProps) {
  const [text, setText] = useState('');

  function add() {
    const t = text.trim();
    if (!t) return;
    onChange([...items, { id: uid('chk'), text: t, completed: false }]);
    setText('');
  }

  function toggle(id: string) {
    onChange(items.map((i) => (i.id === id ? { ...i, completed: !i.completed } : i)));
  }

  function remove(id: string) {
    onChange(items.filter((i) => i.id !== id));
  }

  const done = items.filter((i) => i.completed).length;

  return (
    <div>
      {items.length > 0 && (
        <p className="mb-2 text-xs text-ink-soft">
          {done}/{items.length} 완료
        </p>
      )}
      <ul className="flex flex-col gap-1">
        {items.map((item) => (
          <li key={item.id} className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => toggle(item.id)}
              aria-label={item.completed ? '완료 해제' : '완료 표시'}
              className={cn(
                'flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors',
                item.completed
                  ? 'border-status-completed bg-status-completed text-white'
                  : 'border-border',
              )}
            >
              {item.completed && <Check size={13} />}
            </button>
            <span
              className={cn(
                'flex-1 text-sm',
                item.completed ? 'text-ink-soft line-through' : 'text-ink',
              )}
            >
              {item.text}
            </span>
            <button
              type="button"
              onClick={() => remove(item.id)}
              aria-label="항목 삭제"
              className="text-ink-soft transition-colors hover:text-status-overdue"
            >
              <X size={15} />
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-2 flex items-center gap-1.5">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              add();
            }
          }}
          placeholder="체크리스트 항목 추가"
          className="h-9 flex-1 rounded-lg border border-border bg-canvas px-3 text-sm text-ink outline-none focus:border-brand"
        />
        <button
          type="button"
          onClick={add}
          aria-label="항목 추가"
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-ink-soft transition-colors hover:border-brand hover:text-brand"
        >
          <Plus size={16} />
        </button>
      </div>
    </div>
  );
}
