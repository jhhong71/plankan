import Dexie, { type Table } from 'dexie';
import type { PlanBoard, UserTemplate } from '@/types/board';

/** PlanKan IndexedDB (11. 데이터 저장 방식) */
export class PlanKanDB extends Dexie {
  boards!: Table<PlanBoard, string>;
  templates!: Table<UserTemplate, string>;

  constructor() {
    super('plankan-db');
    this.version(1).stores({
      boards: 'id, updatedAt, createdAt, boardType, title',
      templates: 'id, createdAt, name',
    });
  }
}

export const db = new PlanKanDB();
