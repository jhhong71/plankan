import type { BoardType, PlanBoard, PlanCell } from '@/types/board';
import { DEFAULT_SETTINGS } from '@/types/board';
import { uid, nowIso } from './id';
import { makeCell, makeEmptyCells, clampDim } from './grid';
import { CENTER_ROW, CENTER_COL, MANDALART_DIRECTIONS, outerCenter, RING_3X3 } from './mandalart';

/** 3×3 빠른 계획: 중앙=최종 목표, 주변 8칸=핵심 실행 */
export function makeQuickCells(): PlanCell[] {
  const center = makeCell(1, 1, { role: 'center', isLocked: true });
  const cells: PlanCell[] = [center];
  for (const pos of RING_3X3) {
    cells.push(makeCell(pos.row, pos.col, { role: 'key', parentCellId: center.id }));
  }
  return cells;
}

/** 9×9 만다라트: 중앙 최종 목표 + 핵심 목표 8 + 세부 행동 64, 연동 포함 */
export function makeMandalartCells(): PlanCell[] {
  const center = makeCell(CENTER_ROW, CENTER_COL, { role: 'center', isLocked: true });
  const cells: PlanCell[] = [center];

  for (const dir of MANDALART_DIRECTIONS) {
    const goalId = uid('goal');
    // 중앙 블록의 핵심 목표
    const key = makeCell(dir.keyRow, dir.keyCol, {
      role: 'key',
      linkedGoalId: goalId,
      parentCellId: center.id,
    });
    // 외곽 블록 중심(복제 위치)
    const oc = outerCenter(dir);
    const mirror = makeCell(oc.row, oc.col, {
      role: 'key-mirror',
      linkedGoalId: goalId,
      isLocked: true,
    });
    cells.push(key, mirror);

    // 외곽 블록의 세부 행동 8칸
    for (let r = dir.blockRow * 3; r < dir.blockRow * 3 + 3; r++) {
      for (let c = dir.blockCol * 3; c < dir.blockCol * 3 + 3; c++) {
        if (r === oc.row && c === oc.col) continue; // 중심 제외
        cells.push(makeCell(r, c, { role: 'detail', parentCellId: mirror.id }));
      }
    }
  }
  return cells;
}

interface CreateBoardInput {
  title: string;
  boardType: BoardType;
  rows?: number;
  columns?: number;
}

export function createBoard(input: CreateBoardInput): PlanBoard {
  const { title, boardType } = input;
  let rows: number;
  let columns: number;
  let cells: PlanCell[];

  switch (boardType) {
    case 'quick-3x3':
      rows = 3;
      columns = 3;
      cells = makeQuickCells();
      break;
    case 'mandalart-9x9':
      rows = 9;
      columns = 9;
      cells = makeMandalartCells();
      break;
    case 'free-grid':
      rows = input.rows ?? 4;
      columns = input.columns ?? 4;
      cells = makeEmptyCells(rows, columns);
      break;
    case 'custom-grid':
    default:
      rows = clampDim(input.rows ?? 4);
      columns = clampDim(input.columns ?? 4);
      cells = makeEmptyCells(rows, columns);
      break;
  }

  const ts = nowIso();
  return {
    id: uid('board'),
    title: title.trim(),
    boardType,
    rows,
    columns,
    cells,
    createdAt: ts,
    updatedAt: ts,
    settings: { ...DEFAULT_SETTINGS },
  };
}
