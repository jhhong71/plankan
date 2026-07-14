import { create } from 'zustand';
import type { BoardType, PlanBoard, PlanCell, BoardSettings } from '@/types/board';
import { boardRepository } from '@/db/boardRepository';
import { createBoard } from '@/utils/board-factory';
import { convertQuickToMandalart } from '@/services/boardConvertService';
import { applyComputedProgress } from '@/utils/progress';
import { makeEmptyCells, cellAt, clampDim } from '@/utils/grid';
import { nowIso } from '@/utils/id';
import {
  emptyHistory,
  pushHistory,
  canUndo,
  canRedo,
  type HistorySnapshots,
} from './historyStore';

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

/** 9×9 연동 시 동기화하는 필드 (기획서 13) */
const SYNCED_FIELDS: (keyof PlanCell)[] = [
  'title',
  'description',
  'status',
  'progress',
  'manualProgress',
  'color',
  'tags',
];

function pickSynced(patch: Partial<PlanCell>): Partial<PlanCell> {
  const out: Partial<PlanCell> = {};
  for (const key of SYNCED_FIELDS) {
    if (key in patch) {
      // @ts-expect-error 동적 키 복사
      out[key] = patch[key];
    }
  }
  return out;
}

function clone<T>(v: T): T {
  return typeof structuredClone === 'function'
    ? structuredClone(v)
    : JSON.parse(JSON.stringify(v));
}

interface BoardState {
  boards: PlanBoard[];
  current: PlanBoard | null;
  loading: boolean;
  saveStatus: SaveStatus;
  history: HistorySnapshots<PlanBoard>;

  loadBoards: () => Promise<void>;
  loadBoard: (id: string) => Promise<PlanBoard | null>;
  createAndReturn: (input: {
    title: string;
    boardType: BoardType;
    rows?: number;
    columns?: number;
  }) => Promise<PlanBoard>;
  setCurrent: (board: PlanBoard | null) => void;

  updateCell: (cellId: string, patch: Partial<PlanCell>) => void;
  setBoardTitle: (title: string) => void;
  updateSettings: (patch: Partial<BoardSettings>) => void;
  moveCell: (cellId: string, row: number, column: number) => void;
  resizeGrid: (rows: number, columns: number) => void;
  expandTo9x9: () => void;

  removeBoard: (id: string) => Promise<void>;
  duplicateBoard: (id: string) => Promise<PlanBoard | undefined>;

  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
}

let saveTimer: ReturnType<typeof setTimeout> | null = null;

export const useBoardStore = create<BoardState>((set, get) => {
  /** 진행률 재계산 등 정규화 후 저장 예약 */
  function normalize(board: PlanBoard): PlanBoard {
    const cells = applyComputedProgress(board);
    return { ...board, cells, updatedAt: nowIso() };
  }

  function scheduleSave(board: PlanBoard) {
    set({ saveStatus: 'saving' });
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(async () => {
      try {
        await boardRepository.save(board);
        // 목록도 최신화
        set((s) => ({
          saveStatus: 'saved',
          boards: upsertBoard(s.boards, board),
        }));
      } catch (e) {
        console.error('저장 실패', e);
        set({ saveStatus: 'error' });
      }
    }, 500);
  }

  function upsertBoard(list: PlanBoard[], board: PlanBoard): PlanBoard[] {
    const rest = list.filter((b) => b.id !== board.id);
    return [board, ...rest].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  /** 현재 보드를 변형하고 이력에 기록 후 저장 */
  function mutate(recipe: (board: PlanBoard) => PlanBoard, options?: { history?: boolean }) {
    const { current, history } = get();
    if (!current) return;
    const snapshot = clone(current);
    const next = normalize(recipe(current));
    set({
      current: next,
      history: options?.history === false ? history : pushHistory(history, snapshot),
    });
    scheduleSave(next);
  }

  return {
    boards: [],
    current: null,
    loading: false,
    saveStatus: 'idle',
    history: emptyHistory<PlanBoard>(),

    async loadBoards() {
      set({ loading: true });
      const boards = await boardRepository.list();
      set({ boards, loading: false });
    },

    async loadBoard(id) {
      const board = await boardRepository.get(id);
      set({ current: board ?? null, history: emptyHistory<PlanBoard>(), saveStatus: 'idle' });
      return board ?? null;
    },

    async createAndReturn(input) {
      const board = createBoard(input);
      await boardRepository.save(board);
      set((s) => ({
        current: board,
        boards: upsertBoard(s.boards, board),
        history: emptyHistory<PlanBoard>(),
        saveStatus: 'saved',
      }));
      return board;
    },

    setCurrent(board) {
      set({ current: board, history: emptyHistory<PlanBoard>(), saveStatus: 'idle' });
    },

    updateCell(cellId, patch) {
      mutate((board) => {
        let cells = board.cells.map((c) => (c.id === cellId ? { ...c, ...patch } : c));
        const edited = cells.find((c) => c.id === cellId);
        if (edited?.linkedGoalId) {
          const synced = pickSynced(patch);
          if (Object.keys(synced).length > 0) {
            cells = cells.map((c) =>
              c.linkedGoalId === edited.linkedGoalId && c.id !== cellId
                ? { ...c, ...synced }
                : c,
            );
          }
        }
        return { ...board, cells };
      });
    },

    setBoardTitle(title) {
      mutate((board) => ({ ...board, title }));
    },

    updateSettings(patch) {
      mutate((board) => ({ ...board, settings: { ...board.settings, ...patch } }));
    },

    moveCell(cellId, row, column) {
      mutate((board) => {
        const target = cellAt(board.cells, row, column);
        const moving = board.cells.find((c) => c.id === cellId);
        if (!moving || moving.isLocked) return board;
        const cells = board.cells.map((c) => {
          if (c.id === cellId) return { ...c, row, column };
          // 위치 교환
          if (target && c.id === target.id) return { ...c, row: moving.row, column: moving.column };
          return c;
        });
        return { ...board, cells };
      });
    },

    resizeGrid(rows, columns) {
      mutate((board) => {
        const r = clampDim(rows);
        const col = clampDim(columns);
        // 범위 내 기존 셀 유지, 빈 자리 채우기
        const kept = board.cells.filter((c) => c.row < r && c.column < col);
        const occupied = new Set(kept.map((c) => `${c.row}:${c.column}`));
        const filler = makeEmptyCells(r, col).filter(
          (c) => !occupied.has(`${c.row}:${c.column}`),
        );
        return { ...board, rows: r, columns: col, cells: [...kept, ...filler] };
      });
    },

    expandTo9x9() {
      const { current } = get();
      if (!current || current.boardType !== 'quick-3x3') return;
      mutate(() => convertQuickToMandalart(current));
    },

    async removeBoard(id) {
      await boardRepository.remove(id);
      set((s) => ({
        boards: s.boards.filter((b) => b.id !== id),
        current: s.current?.id === id ? null : s.current,
      }));
    },

    async duplicateBoard(id) {
      const copy = await boardRepository.duplicate(id);
      if (copy) set((s) => ({ boards: upsertBoard(s.boards, copy) }));
      return copy;
    },

    undo() {
      const { history, current } = get();
      if (!current || !canUndo(history)) return;
      const past = [...history.past];
      const prev = past.pop()!;
      const next = { ...prev };
      set({
        current: next,
        history: { past, future: [...history.future, clone(current)] },
      });
      scheduleSave(next);
    },

    redo() {
      const { history, current } = get();
      if (!current || !canRedo(history)) return;
      const future = [...history.future];
      const nextState = future.pop()!;
      set({
        current: nextState,
        history: { past: [...history.past, clone(current)], future },
      });
      scheduleSave(nextState);
    },

    canUndo() {
      return canUndo(get().history);
    },
    canRedo() {
      return canRedo(get().history);
    },
  };
});
