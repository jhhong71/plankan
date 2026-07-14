import type { PlanCell } from '@/types/board';
import { uid } from './id';

export const MIN_DIM = 2;
export const MAX_DIM = 12;

/** 빈 셀 하나 생성 */
export function makeCell(row: number, column: number, partial?: Partial<PlanCell>): PlanCell {
  return {
    id: uid('cell'),
    row,
    column,
    title: '',
    status: 'not_started',
    progress: 0,
    tags: [],
    checklist: [],
    ...partial,
  };
}

/** rows × columns 크기의 빈 셀 배열 생성 (읽기 순서) */
export function makeEmptyCells(rows: number, columns: number): PlanCell[] {
  const cells: PlanCell[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < columns; c++) {
      cells.push(makeCell(r, c));
    }
  }
  return cells;
}

/** (row, column) 위치의 셀 찾기 */
export function cellAt(
  cells: PlanCell[],
  row: number,
  column: number,
): PlanCell | undefined {
  return cells.find((c) => c.row === row && c.column === column);
}

/** 셀 배열을 [row][col] 2차원 격자로 변환 */
export function toGrid(
  cells: PlanCell[],
  rows: number,
  columns: number,
): (PlanCell | undefined)[][] {
  const grid: (PlanCell | undefined)[][] = Array.from({ length: rows }, () =>
    Array.from({ length: columns }, () => undefined),
  );
  for (const cell of cells) {
    if (cell.row < rows && cell.column < columns && cell.row >= 0 && cell.column >= 0) {
      grid[cell.row][cell.column] = cell;
    }
  }
  return grid;
}

export function clampDim(value: number): number {
  return Math.max(MIN_DIM, Math.min(MAX_DIM, Math.round(value)));
}
