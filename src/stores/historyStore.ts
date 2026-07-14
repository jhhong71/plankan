/**
 * 실행 취소 / 다시 실행 스냅샷 스택.
 * boardStore 내부에서 PlanBoard 스냅샷을 관리하는 데 사용한다.
 */
export interface HistorySnapshots<T> {
  past: T[];
  future: T[];
}

const MAX_HISTORY = 60;

export function emptyHistory<T>(): HistorySnapshots<T> {
  return { past: [], future: [] };
}

/** 현재 상태를 past 에 밀어넣고 future 초기화 */
export function pushHistory<T>(
  history: HistorySnapshots<T>,
  current: T,
): HistorySnapshots<T> {
  const past = [...history.past, current];
  if (past.length > MAX_HISTORY) past.shift();
  return { past, future: [] };
}

export function canUndo<T>(h: HistorySnapshots<T>): boolean {
  return h.past.length > 0;
}
export function canRedo<T>(h: HistorySnapshots<T>): boolean {
  return h.future.length > 0;
}
