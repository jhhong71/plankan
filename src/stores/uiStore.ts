import { create } from 'zustand';
import type { MobileView } from '@/types/board';

export type Theme = 'light' | 'dark';

const THEME_KEY = 'plankan-theme';

function initialTheme(): Theme {
  if (typeof document !== 'undefined' && document.documentElement.classList.contains('dark')) {
    return 'dark';
  }
  return 'light';
}

interface UiState {
  theme: Theme;
  /** 상세 편집 중인 셀 id (없으면 패널/바텀시트 닫힘) */
  selectedCellId: string | null;
  /** 모바일 집중 보기에서 확대 중인 핵심 목표(외곽 블록) index (0~7), null이면 중앙 */
  focusIndex: number | null;
  /** 모바일 보기 방식 override (보드 설정과 별개로 세션 내 전환) */
  mobileViewOverride: MobileView | null;

  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  selectCell: (id: string | null) => void;
  setFocusIndex: (index: number | null) => void;
  setMobileView: (view: MobileView | null) => void;
}

export const useUiStore = create<UiState>((set, get) => ({
  theme: initialTheme(),
  selectedCellId: null,
  focusIndex: null,
  mobileViewOverride: null,

  setTheme: (theme) => {
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', theme === 'dark');
      try {
        localStorage.setItem(THEME_KEY, theme);
      } catch {
        /* ignore */
      }
    }
    set({ theme });
  },

  toggleTheme: () => {
    const next: Theme = get().theme === 'dark' ? 'light' : 'dark';
    get().setTheme(next);
  },

  selectCell: (id) => set({ selectedCellId: id }),
  setFocusIndex: (index) => set({ focusIndex: index }),
  setMobileView: (view) => set({ mobileViewOverride: view }),
}));
