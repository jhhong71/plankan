import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Sparkles } from 'lucide-react';
import type { BoardType } from '@/types/board';
import { TEMPLATES } from '@/constants/templates';
import { TemplateCard } from '@/components/template/TemplateCard';
import { Button } from '@/components/common/Button';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { useBoardStore } from '@/stores/boardStore';
import { clampDim } from '@/utils/grid';

export function NewBoardPage() {
  const navigate = useNavigate();
  const createAndReturn = useBoardStore((s) => s.createAndReturn);

  const [boardType, setBoardType] = useState<BoardType>('quick-3x3');
  const [title, setTitle] = useState('');
  const [rows, setRows] = useState(4);
  const [columns, setColumns] = useState(4);
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(false);

  const needsDims = boardType === 'custom-grid' || boardType === 'free-grid';

  async function handleCreate() {
    if (title.trim() === '') {
      setError('계획표 제목을 입력해주세요.');
      return;
    }
    setCreating(true);
    const board = await createAndReturn({
      title,
      boardType,
      rows: needsDims ? clampDim(rows) : undefined,
      columns: needsDims ? clampDim(columns) : undefined,
    });
    navigate(`/board/${board.id}`);
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-10">
      <header className="mb-6 flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm text-ink-soft transition-colors hover:text-ink"
        >
          <ArrowLeft size={16} /> 홈으로
        </Link>
        <ThemeToggle />
      </header>

      <div className="mb-8 text-center">
        <h1 className="text-2xl font-bold text-ink sm:text-3xl">얼마나 크게 계획할까요?</h1>
        <p className="mt-2 text-ink-soft">
          목표에 맞는 크기의 계획표를 선택하고, 생각을 실행 가능한 행동으로 나눠보세요.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {TEMPLATES.map((t) => (
          <TemplateCard
            key={t.boardType}
            template={t}
            selected={boardType === t.boardType}
            onSelect={() => setBoardType(t.boardType)}
          />
        ))}
      </div>

      <div className="mt-8 rounded-2xl border border-border bg-surface p-5">
        <label htmlFor="board-title" className="block text-sm font-medium text-ink">
          계획표 제목
        </label>
        <input
          id="board-title"
          type="text"
          value={title}
          autoFocus
          placeholder="예: 데이터 분석가로 이직하기"
          onChange={(e) => {
            setTitle(e.target.value);
            if (error) setError('');
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleCreate();
          }}
          className="mt-2 w-full rounded-lg border border-border bg-canvas px-3.5 py-2.5 text-ink outline-none transition-colors focus:border-brand"
        />
        {error && <p className="mt-2 text-sm text-status-overdue">{error}</p>}

        {needsDims && (
          <div className="mt-4 flex flex-wrap items-end gap-4">
            <DimField label="행 (세로)" value={rows} onChange={setRows} />
            <span className="pb-2 text-ink-soft">×</span>
            <DimField label="열 (가로)" value={columns} onChange={setColumns} />
            <p className="pb-2 text-xs text-ink-soft">2 ~ 12 사이로 설정할 수 있어요.</p>
          </div>
        )}

        <div className="mt-5 flex justify-end">
          <Button
            variant="primary"
            size="lg"
            icon={<Sparkles size={18} />}
            onClick={handleCreate}
            disabled={creating}
          >
            계획표 만들기
          </Button>
        </div>
      </div>
    </div>
  );
}

function DimField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-ink-soft">{label}</label>
      <input
        type="number"
        min={2}
        max={12}
        value={value}
        onChange={(e) => onChange(clampDim(Number(e.target.value) || 2))}
        className="mt-1 w-20 rounded-lg border border-border bg-canvas px-3 py-2 text-ink outline-none focus:border-brand"
      />
    </div>
  );
}
