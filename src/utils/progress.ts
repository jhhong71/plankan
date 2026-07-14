import type { DerivedStatus, PlanBoard, PlanCell } from '@/types/board';

/** 마감일 초과 여부를 반영한 표시용 상태 */
export function derivedStatus(cell: PlanCell): DerivedStatus {
  if (cell.status === 'completed') return 'completed';
  if (cell.dueDate) {
    const due = new Date(cell.dueDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    due.setHours(0, 0, 0, 0);
    if (due < today) return 'overdue';
  }
  return cell.status;
}

/** 같은 목표(linkedGoalId)를 공유하는 셀 id 집합 */
function goalGroupIds(cell: PlanCell, byLinked: Map<string, PlanCell[]>): Set<string> {
  const ids = new Set<string>([cell.id]);
  if (cell.linkedGoalId) {
    for (const c of byLinked.get(cell.linkedGoalId) ?? []) ids.add(c.id);
  }
  return ids;
}

/**
 * 자동 진행률 계산 (9.3)
 * - manualProgress === true 인 셀은 저장된 progress 사용
 * - 하위 목표가 있으면: 완료된 하위 목표 수 ÷ 전체 하위 목표 수 × 100
 * - 리프 셀은 완료 상태면 100, 아니면 저장된 progress
 * 연결된 목표(linkedGoalId)는 그룹의 하위 목표를 합산한다.
 * @returns cellId → 진행률(0~100)
 */
export function computeProgressMap(board: PlanBoard): Map<string, number> {
  const { cells, settings } = board;
  const byId = new Map(cells.map((c) => [c.id, c]));
  const byLinked = new Map<string, PlanCell[]>();
  for (const c of cells) {
    if (c.linkedGoalId) {
      const arr = byLinked.get(c.linkedGoalId) ?? [];
      arr.push(c);
      byLinked.set(c.linkedGoalId, arr);
    }
  }

  // parentId → 자식 셀
  const childrenByParent = new Map<string, PlanCell[]>();
  for (const c of cells) {
    if (c.parentCellId) {
      const arr = childrenByParent.get(c.parentCellId) ?? [];
      arr.push(c);
      childrenByParent.set(c.parentCellId, arr);
    }
  }

  const memo = new Map<string, number>();
  const visiting = new Set<string>();

  function childrenOf(cell: PlanCell): PlanCell[] {
    const groupIds = goalGroupIds(cell, byLinked);
    const result: PlanCell[] = [];
    for (const gid of groupIds) {
      for (const child of childrenByParent.get(gid) ?? []) {
        // 자기 그룹 셀은 자식으로 취급하지 않음
        if (!groupIds.has(child.id)) result.push(child);
      }
    }
    return result;
  }

  function effective(cell: PlanCell): number {
    const cached = memo.get(cell.id);
    if (cached !== undefined) return cached;
    if (visiting.has(cell.id)) return cell.progress; // 순환 방지
    visiting.add(cell.id);

    let result: number;
    const useAuto = settings.autoProgress && !cell.manualProgress;
    const kids = childrenOf(cell);

    if (useAuto && kids.length > 0) {
      const completed = kids.filter((k) => isComplete(k)).length;
      result = Math.round((completed / kids.length) * 100);
    } else if (cell.status === 'completed') {
      result = 100;
    } else {
      result = cell.progress ?? 0;
    }

    visiting.delete(cell.id);
    memo.set(cell.id, result);
    return result;
  }

  function isComplete(cell: PlanCell): boolean {
    return cell.status === 'completed' || effective(cell) >= 100;
  }

  for (const c of cells) effective(c);
  // 리프 노드까지 포함해 모든 셀 값 확정
  for (const c of cells) if (!memo.has(c.id)) effective(c);
  void byId;
  return memo;
}

/** 계산된 진행률을 셀에 반영한 새 셀 배열 반환 (수동/리프 값은 유지) */
export function applyComputedProgress(board: PlanBoard): PlanCell[] {
  const map = computeProgressMap(board);
  return board.cells.map((c) => {
    const next = map.get(c.id);
    if (next === undefined || next === c.progress) return c;
    return { ...c, progress: next };
  });
}

/** 보드 전체 진행률 (완료 셀 비율 기반, 빈 셀 제외) */
export function boardProgress(board: PlanBoard): number {
  const filled = board.cells.filter((c) => c.title.trim() !== '');
  if (filled.length === 0) return 0;
  const map = computeProgressMap(board);
  const sum = filled.reduce((acc, c) => acc + (map.get(c.id) ?? c.progress), 0);
  return Math.round(sum / filled.length);
}
