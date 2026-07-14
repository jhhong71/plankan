import type { PlanBoard, PlanCell } from '@/types/board';
import { uid, nowIso } from '@/utils/id';
import { makeCell, cellAt } from '@/utils/grid';
import {
  CENTER_ROW,
  CENTER_COL,
  MANDALART_DIRECTIONS,
  outerCenter,
  RING_3X3,
} from '@/utils/mandalart';

/** 목표 데이터(내용/상태 등)만 복사하고 위치·구조 필드는 제외 */
function copyGoalData(from: PlanCell): Partial<PlanCell> {
  return {
    title: from.title,
    description: from.description,
    status: from.status,
    progress: from.progress,
    manualProgress: from.manualProgress,
    priority: from.priority,
    startDate: from.startDate,
    dueDate: from.dueDate,
    color: from.color,
    tags: [...from.tags],
    checklist: from.checklist.map((ci) => ({ ...ci })),
    memo: from.memo,
  };
}

/**
 * 3×3 빠른 계획 → 9×9 만다라트 변환 (5.2 / 7.3)
 * - 기존 중앙 목표는 9×9 최종 목표로 유지
 * - 기존 주변 8개 목표는 외곽 영역의 중앙 목표(핵심 목표)로 배치
 * - 원본 board.id / title 은 그대로 유지하여 교체(확장 취소 가능)
 */
export function convertQuickToMandalart(board: PlanBoard): PlanBoard {
  const oldCenter = cellAt(board.cells, 1, 1);
  const center = makeCell(CENTER_ROW, CENTER_COL, {
    role: 'center',
    isLocked: true,
    ...(oldCenter ? copyGoalData(oldCenter) : {}),
  });

  const cells: PlanCell[] = [center];

  MANDALART_DIRECTIONS.forEach((dir, i) => {
    const ringPos = RING_3X3[i];
    const oldRing = cellAt(board.cells, ringPos.row, ringPos.col);
    const goalId = uid('goal');

    const key = makeCell(dir.keyRow, dir.keyCol, {
      role: 'key',
      linkedGoalId: goalId,
      parentCellId: center.id,
      ...(oldRing ? copyGoalData(oldRing) : {}),
    });
    const oc = outerCenter(dir);
    const mirror = makeCell(oc.row, oc.col, {
      role: 'key-mirror',
      linkedGoalId: goalId,
      isLocked: true,
      ...(oldRing ? copyGoalData(oldRing) : {}),
    });
    cells.push(key, mirror);

    for (let r = dir.blockRow * 3; r < dir.blockRow * 3 + 3; r++) {
      for (let c = dir.blockCol * 3; c < dir.blockCol * 3 + 3; c++) {
        if (r === oc.row && c === oc.col) continue;
        cells.push(makeCell(r, c, { role: 'detail', parentCellId: mirror.id }));
      }
    }
  });

  return {
    ...board,
    boardType: 'mandalart-9x9',
    rows: 9,
    columns: 9,
    cells,
    updatedAt: nowIso(),
  };
}

/** 확장 미리보기: 최종 목표 + 핵심 목표 8개의 제목 목록 */
export function expansionPreview(board: PlanBoard): {
  center: string;
  keys: string[];
} {
  const oldCenter = cellAt(board.cells, 1, 1);
  const keys = RING_3X3.map((pos) => {
    const c = cellAt(board.cells, pos.row, pos.col);
    return c?.title.trim() || '(비어 있음)';
  });
  return { center: oldCenter?.title.trim() || '(비어 있음)', keys };
}
