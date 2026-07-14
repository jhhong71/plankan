/**
 * PlanKan 데이터 모델
 * 기획서 12. 데이터 구조 / 13. 9×9 연결 규칙 기준
 */

export type BoardType =
  | 'quick-3x3' // 3×3 빠른 계획
  | 'mandalart-9x9' // 9×9 만다라트
  | 'free-grid' // 자유형 계획표
  | 'custom-grid'; // 사용자 정의 (2×2 ~ 12×12)

export type CellStatus =
  | 'not_started'
  | 'in_progress'
  | 'completed'
  | 'paused';

/** 파생 상태(저장하지 않음): 마감일 초과 시 UI에서 계산 */
export type DerivedStatus = CellStatus | 'overdue';

export type Priority = 'low' | 'medium' | 'high';

export type CellSize = 'small' | 'medium' | 'large';

export type MobileView = 'overview' | 'focus' | 'list';

export interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
}

export interface PlanCell {
  id: string;
  row: number;
  column: number;
  title: string;
  description?: string;
  /** 계층 구조에서 상위 셀 (진행률 자동 계산용) */
  parentCellId?: string;
  /**
   * 9×9 연동: 같은 목표를 나타내는 셀들이 공유하는 식별자.
   * 같은 linkedGoalId를 가진 셀들은 title/description/status/progress/color/tags 를 동기화한다.
   */
  linkedGoalId?: string;
  status: CellStatus;
  /** 0 ~ 100 */
  progress: number;
  /** 진행률을 사용자가 직접 설정했는지 여부 (true면 자동 계산 대신 이 값 사용) */
  manualProgress?: boolean;
  priority?: Priority;
  startDate?: string;
  dueDate?: string;
  /** 분류 색상 키 (categoryKey) 또는 커스텀 hex */
  color?: string;
  tags: string[];
  checklist: ChecklistItem[];
  memo?: string;
  /** 이동 불가 셀 (예: 9×9 중앙 최종 목표) */
  isLocked?: boolean;
  /**
   * 9×9 구조 역할. 렌더링/이동 규칙에 사용.
   * center: 최종 목표 / key: 핵심 목표(중앙 주변 8칸) /
   * key-mirror: 외곽 영역 중앙(핵심 목표 복제 위치) / detail: 세부 행동
   */
  role?: 'center' | 'key' | 'key-mirror' | 'detail';
}

export interface BoardSettings {
  autoProgress: boolean;
  showProgress: boolean;
  showDates: boolean;
  showStatus: boolean;
  cellSize: CellSize;
  mobileView: MobileView;
}

export interface PlanBoard {
  id: string;
  title: string;
  description?: string;
  boardType: BoardType;
  rows: number;
  columns: number;
  cells: PlanCell[];
  createdAt: string;
  updatedAt: string;
  settings: BoardSettings;
}

/** 9.5 사용자 템플릿 저장 */
export interface UserTemplate {
  id: string;
  name: string;
  boardType: BoardType;
  rows: number;
  columns: number;
  cells: PlanCell[];
  settings: BoardSettings;
  createdAt: string;
}

/** 8.5 내보내기 옵션 */
export interface ExportOptions {
  includeStatus: boolean;
  includeProgress: boolean;
  includeMemo: boolean;
  includeBackground: boolean;
  includeDates: boolean;
  includeTitle: boolean;
}

export const DEFAULT_SETTINGS: BoardSettings = {
  autoProgress: true,
  showProgress: true,
  showDates: true,
  showStatus: true,
  cellSize: 'medium',
  mobileView: 'focus',
};

export const DEFAULT_EXPORT_OPTIONS: ExportOptions = {
  includeStatus: true,
  includeProgress: true,
  includeMemo: false,
  includeBackground: true,
  includeDates: true,
  includeTitle: true,
};
