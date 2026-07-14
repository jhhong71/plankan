import { RouterProvider } from 'react-router-dom';
import { useEffect } from 'react';
import { router } from './router';
import { useUiStore } from '@/stores/uiStore';

export function App() {
  // 시스템 테마 변경 동기화 (사용자가 수동 설정 안 한 경우)
  const setTheme = useUiStore((s) => s.setTheme);
  useEffect(() => {
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => {
      if (localStorage.getItem('plankan-theme') === null) {
        setTheme(e.matches ? 'dark' : 'light');
      }
    };
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, [setTheme]);

  return <RouterProvider router={router} />;
}
