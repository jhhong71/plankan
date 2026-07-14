import { Moon, Sun } from 'lucide-react';
import { useUiStore } from '@/stores/uiStore';

export function ThemeToggle() {
  const theme = useUiStore((s) => s.theme);
  const toggleTheme = useUiStore((s) => s.toggleTheme);
  const isDark = theme === 'dark';
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? '라이트 모드로 전환' : '다크 모드로 전환'}
      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-ink-soft transition-colors hover:text-ink hover:border-brand/40"
    >
      {isDark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}
