import type { PlanBoard, UserTemplate } from '@/types/board';
import { db } from './database';
import { uid, nowIso } from '@/utils/id';

export const boardRepository = {
  async list(): Promise<PlanBoard[]> {
    const boards = await db.boards.toArray();
    return boards.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  },

  async get(id: string): Promise<PlanBoard | undefined> {
    return db.boards.get(id);
  },

  async save(board: PlanBoard): Promise<void> {
    await db.boards.put(board);
  },

  async remove(id: string): Promise<void> {
    await db.boards.delete(id);
  },

  /** 계획표 복제 (9.6) */
  async duplicate(id: string, overrides?: Partial<PlanBoard>): Promise<PlanBoard | undefined> {
    const src = await db.boards.get(id);
    if (!src) return undefined;
    const ts = nowIso();
    const copy: PlanBoard = {
      ...src,
      id: uid('board'),
      title: `${src.title} (복사본)`,
      createdAt: ts,
      updatedAt: ts,
      // 셀 id는 유지해도 보드가 다르면 충돌 없음 (구조/링크 보존)
      cells: src.cells.map((c) => ({ ...c })),
      ...overrides,
    };
    await db.boards.put(copy);
    return copy;
  },
};

export const templateRepository = {
  async list(): Promise<UserTemplate[]> {
    const t = await db.templates.toArray();
    return t.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
  async save(template: UserTemplate): Promise<void> {
    await db.templates.put(template);
  },
  async remove(id: string): Promise<void> {
    await db.templates.delete(id);
  },
};
