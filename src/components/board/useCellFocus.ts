import { useCallback } from 'react';
import type { PlanCell } from '@/types/board';
import { cellAt } from '@/utils/grid';

export type NavDir = 'up' | 'down' | 'left' | 'right' | 'next' | 'prev';

/** 방향키/Tab 이동 시 대상 셀로 DOM 포커스를 옮기는 헬퍼 */
export function useCellFocus() {
  const focusCell = useCallback((cellId: string) => {
    requestAnimationFrame(() => {
      const el = document.querySelector<HTMLElement>(`[data-cell-id="${cellId}"]`);
      el?.focus();
    });
  }, []);

  const navigate = useCallback(
    (current: PlanCell, dir: NavDir, cells: PlanCell[], rows: number, columns: number) => {
      let { row, column } = current;
      switch (dir) {
        case 'up':
          row = Math.max(0, row - 1);
          break;
        case 'down':
          row = Math.min(rows - 1, row + 1);
          break;
        case 'left':
          column = Math.max(0, column - 1);
          break;
        case 'right':
          column = Math.min(columns - 1, column + 1);
          break;
        case 'next':
          column = column + 1;
          if (column >= columns) {
            column = 0;
            row = Math.min(rows - 1, row + 1);
          }
          break;
        case 'prev':
          column = column - 1;
          if (column < 0) {
            column = columns - 1;
            row = Math.max(0, row - 1);
          }
          break;
      }
      const target = cellAt(cells, row, column);
      if (target) focusCell(target.id);
    },
    [focusCell],
  );

  return { focusCell, navigate };
}
