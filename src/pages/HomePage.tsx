import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Upload, LayoutGrid } from 'lucide-react';
import type { PlanBoard } from '@/types/board';
import { useBoardStore } from '@/stores/boardStore';
import { BoardCard } from '@/components/board/BoardCard';
import { Button } from '@/components/common/Button';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { Modal } from '@/components/common/Modal';
import { importBoardFromFile } from '@/services/importService';
import { CoupangBanner } from '@/components/common/CoupangBanner';

export function HomePage() {
  const navigate = useNavigate();
  const boards = useBoardStore((s) => s.boards);
  const loading = useBoardStore((s) => s.loading);
  const loadBoards = useBoardStore((s) => s.loadBoards);
  const duplicateBoard = useBoardStore((s) => s.duplicateBoard);
  const removeBoard = useBoardStore((s) => s.removeBoard);

  const [deleteTarget, setDeleteTarget] = useState<PlanBoard | null>(null);
  const [importError, setImportError] = useState('');

  useEffect(() => {
    loadBoards();
  }, [loadBoards]);

  async function handleImport() {
    setImportError('');
    try {
      const board = await importBoardFromFile();
      if (board) {
        await loadBoards();
        navigate(`/board/${board.id}`);
      }
    } catch (e) {
      setImportError(e instanceof Error ? e.message : '가져오기에 실패했습니다.');
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
      <header className="mb-10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand text-white">
            <LayoutGrid size={20} />
          </span>
          <div>
            <p className="text-lg font-bold leading-tight text-ink">플랜칸</p>
            <p className="text-[11px] leading-tight text-ink-soft">PlanKan</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" icon={<Upload size={16} />} onClick={handleImport}>
            <span className="hidden sm:inline">가져오기</span>
          </Button>
          <ThemeToggle />
        </div>
      </header>

      <section className="mb-10 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          큰 목표도 한 칸부터.
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-ink-soft">
          목표에 맞는 크기의 계획표를 선택하고, 생각을 실행 가능한 행동으로 나눠보세요.
        </p>
        <div className="mt-6 flex justify-center">
          <Button
            variant="primary"
            size="lg"
            icon={<Plus size={20} />}
            onClick={() => navigate('/new')}
          >
            새 계획표 만들기
          </Button>
        </div>
        {importError && <p className="mt-3 text-sm text-status-overdue">{importError}</p>}
      </section>

      <section>
        <h2 className="mb-4 text-sm font-semibold text-ink-soft">최근 계획표</h2>
        {loading ? (
          <p className="py-16 text-center text-ink-soft">불러오는 중…</p>
        ) : boards.length === 0 ? (
          <EmptyState onCreate={() => navigate('/new')} />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {boards.map((board) => (
              <BoardCard
                key={board.id}
                board={board}
                onDuplicate={duplicateBoard}
                onDelete={setDeleteTarget}
              />
            ))}
          </div>
        )}
      </section>

      <CoupangBanner className="mt-12" />

      <Modal
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        title="계획표 삭제"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteTarget(null)}>
              취소
            </Button>
            <Button
              variant="primary"
              className="!bg-status-overdue hover:!bg-status-overdue/90"
              onClick={async () => {
                if (deleteTarget) await removeBoard(deleteTarget.id);
                setDeleteTarget(null);
              }}
            >
              삭제
            </Button>
          </>
        }
      >
        <p className="text-ink">
          <span className="font-semibold">{deleteTarget?.title}</span> 계획표를 삭제할까요?
          <br />이 작업은 되돌릴 수 없습니다.
        </p>
      </Modal>
    </div>
  );
}

function EmptyState({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface/50 px-6 py-16 text-center">
      <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-brand">
        <LayoutGrid size={26} />
      </span>
      <p className="text-lg font-semibold text-ink">큰 목표도 한 칸부터 시작해보세요.</p>
      <p className="mt-1 text-sm text-ink-soft">
        아직 만든 계획표가 없어요. 첫 계획표를 만들어볼까요?
      </p>
      <Button variant="primary" className="mt-5" icon={<Plus size={18} />} onClick={onCreate}>
        새 계획표 만들기
      </Button>
    </div>
  );
}
