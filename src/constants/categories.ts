import type { CellStatus, DerivedStatus, Priority } from '@/types/board';

/** 9.4 색상 분류 */
export interface Category {
  key: string;
  label: string;
  /** CSS 색상값 */
  color: string;
}

export const CATEGORIES: Category[] = [
  { key: 'work', label: '업무', color: 'var(--color-cat-work)' },
  { key: 'study', label: '학습', color: 'var(--color-cat-study)' },
  { key: 'health', label: '건강', color: 'var(--color-cat-health)' },
  { key: 'relation', label: '관계', color: 'var(--color-cat-relation)' },
  { key: 'finance', label: '재정', color: 'var(--color-cat-finance)' },
  { key: 'hobby', label: '취미', color: 'var(--color-cat-hobby)' },
  { key: 'etc', label: '기타', color: 'var(--color-cat-etc)' },
];

/** color 값(key 또는 hex)을 실제 CSS 색상으로 변환 */
export function resolveColor(color: string | undefined): string | undefined {
  if (!color) return undefined;
  const found = CATEGORIES.find((c) => c.key === color);
  return found ? found.color : color;
}

/** 5.5 상태 시각화 */
export interface StatusMeta {
  key: DerivedStatus;
  label: string;
  color: string;
}

export const STATUS_META: Record<DerivedStatus, StatusMeta> = {
  not_started: {
    key: 'not_started',
    label: '미시작',
    color: 'var(--color-status-not-started)',
  },
  in_progress: {
    key: 'in_progress',
    label: '진행 중',
    color: 'var(--color-status-in-progress)',
  },
  completed: {
    key: 'completed',
    label: '완료',
    color: 'var(--color-status-completed)',
  },
  paused: {
    key: 'paused',
    label: '보류',
    color: 'var(--color-status-paused)',
  },
  overdue: {
    key: 'overdue',
    label: '기한 초과',
    color: 'var(--color-status-overdue)',
  },
};

/** 편집 가능한 상태(파생 overdue 제외) */
export const EDITABLE_STATUSES: CellStatus[] = [
  'not_started',
  'in_progress',
  'completed',
  'paused',
];

export const PRIORITY_META: Record<Priority, { label: string; color: string }> = {
  low: { label: '낮음', color: '#9aa5b1' },
  medium: { label: '보통', color: '#f59e0b' },
  high: { label: '높음', color: '#ef4444' },
};
