import type { PlanBoard } from '@/types/board';
import { DEFAULT_SETTINGS } from '@/types/board';
import { boardRepository } from '@/db/boardRepository';
import { uid, nowIso } from '@/utils/id';

/** JSON 텍스트를 PlanBoard로 검증/보정 */
export function parseBoardJson(text: string): PlanBoard {
  const raw = JSON.parse(text) as Partial<PlanBoard>;
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.cells)) {
    throw new Error('올바른 PlanKan 계획표 파일이 아닙니다.');
  }
  const ts = nowIso();
  const board: PlanBoard = {
    id: uid('board'),
    title: raw.title?.trim() || '가져온 계획표',
    description: raw.description,
    boardType: raw.boardType ?? 'free-grid',
    rows: raw.rows ?? 3,
    columns: raw.columns ?? 3,
    cells: raw.cells.map((c) => ({
      ...c,
      id: c.id ?? uid('cell'),
      row: c.row ?? 0,
      column: c.column ?? 0,
      title: c.title ?? '',
      status: c.status ?? 'not_started',
      progress: c.progress ?? 0,
      tags: c.tags ?? [],
      checklist: c.checklist ?? [],
    })) as PlanBoard['cells'],
    createdAt: raw.createdAt ?? ts,
    updatedAt: ts,
    settings: { ...DEFAULT_SETTINGS, ...raw.settings },
  };
  return board;
}

/** 파일 선택 → JSON 파싱 → 저장 후 보드 반환 */
export function importBoardFromFile(): Promise<PlanBoard | null> {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json,.json';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return resolve(null);
      try {
        const text = await file.text();
        const board = parseBoardJson(text);
        await boardRepository.save(board);
        resolve(board);
      } catch (e) {
        reject(e);
      }
    };
    input.click();
  });
}
