/**
 * 9×9 만다라트 레이아웃 규칙
 * - 중앙 3×3 블록의 중심 (4,4) = 최종 목표(center)
 * - 중앙 블록의 주변 8칸 = 핵심 목표(key)
 * - 8개의 외곽 3×3 블록 중심 = 핵심 목표 복제(key-mirror), 같은 목표
 * - 외곽 블록의 나머지 8칸 = 세부 행동(detail)
 */

/** 8방향(읽기 순서). 3×3 주변 8칸 순서와 동일하게 정렬됨. */
export interface MandalartDirection {
  /** 중앙 블록 내 핵심 목표 셀 위치 */
  keyRow: number;
  keyCol: number;
  /** 외곽 블록 좌표 (blockRow, blockCol) */
  blockRow: number;
  blockCol: number;
}

export const CENTER_ROW = 4;
export const CENTER_COL = 4;

export const MANDALART_DIRECTIONS: MandalartDirection[] = [
  { keyRow: 3, keyCol: 3, blockRow: 0, blockCol: 0 }, // ↖
  { keyRow: 3, keyCol: 4, blockRow: 0, blockCol: 1 }, // ↑
  { keyRow: 3, keyCol: 5, blockRow: 0, blockCol: 2 }, // ↗
  { keyRow: 4, keyCol: 3, blockRow: 1, blockCol: 0 }, // ←
  { keyRow: 4, keyCol: 5, blockRow: 1, blockCol: 2 }, // →
  { keyRow: 5, keyCol: 3, blockRow: 2, blockCol: 0 }, // ↙
  { keyRow: 5, keyCol: 4, blockRow: 2, blockCol: 1 }, // ↓
  { keyRow: 5, keyCol: 5, blockRow: 2, blockCol: 2 }, // ↘
];

/** 외곽 블록 중심(=key-mirror) 좌표 */
export function outerCenter(dir: MandalartDirection): { row: number; col: number } {
  return { row: dir.blockRow * 3 + 1, col: dir.blockCol * 3 + 1 };
}

/** 3×3 주변 8칸 읽기 순서 좌표 (중심 제외) */
export const RING_3X3: Array<{ row: number; col: number }> = [
  { row: 0, col: 0 },
  { row: 0, col: 1 },
  { row: 0, col: 2 },
  { row: 1, col: 0 },
  { row: 1, col: 2 },
  { row: 2, col: 0 },
  { row: 2, col: 1 },
  { row: 2, col: 2 },
];

/** 어떤 (row,col)이 속한 3×3 블록의 좌상단 좌표 */
export function blockOrigin(row: number, col: number): { row: number; col: number } {
  return { row: Math.floor(row / 3) * 3, col: Math.floor(col / 3) * 3 };
}

/** 9×9에서 (row,col)의 역할 판별 */
export function roleAt(row: number, col: number): 'center' | 'key' | 'key-mirror' | 'detail' {
  if (row === CENTER_ROW && col === CENTER_COL) return 'center';
  const inCenterBlock = row >= 3 && row <= 5 && col >= 3 && col <= 5;
  if (inCenterBlock) return 'key';
  const { row: br, col: bc } = blockOrigin(row, col);
  if (row === br + 1 && col === bc + 1) return 'key-mirror';
  return 'detail';
}
