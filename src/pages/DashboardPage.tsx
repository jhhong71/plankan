import { useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Loader, AlertTriangle, Target } from 'lucide-react';
import type { PlanCell } from '@/types/board';
import { useBoardStore } from '@/stores/boardStore';
import { boardProgress, computeProgressMap, derivedStatus } from '@/utils/progress';
import { ProgressBar } from '@/components/common/ProgressBar';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ThemeToggle } from '@/components/common/ThemeToggle';

export function DashboardPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const current = useBoardStore((s) => s.current);
  const loadBoard = useBoardStore((s) => s.loadBoard);

  useEffect(() => {
    if (id && current?.id !== id) loadBoard(id);
  }, [id, current?.id, loadBoard]);

  const stats = useMemo(() => {
    if (!current) return null;
    const filled = current.cells.filter((c) => c.title.trim() !== '');
    const progressMap = computeProgressMap(current);
    let completed = 0;
    let inProgress = 0;
    const overdue: PlanCell[] = [];
    for (const c of filled) {
      const st = derivedStatus(c);
      if (st === 'completed') completed++;
      else if (st === 'in_progress') inProgress++;
      if (st === 'overdue') overdue.push(c);
    }
    const upcoming = filled
      .filter((c) => c.dueDate && derivedStatus(c) !== 'completed')
      .sort((a, b) => (a.dueDate! < b.dueDate! ? -1 : 1))
      .slice(0, 6);

    // 핵심 목표별 진행률 (9×9: role key)
    const keyGoals =
      current.boardType === 'mandalart-9x9'
        ? current.cells
            .filter((c) => c.role === 'key')
            .sort((a, b) => a.row - b.row || a.column - b.column)
        : [];

    return {
      total: filled.length,
      completed,
      inProgress,
      overdue,
      upcoming,
      keyGoals,
      progressMap,
      overall: boardProgress(current),
    };
  }, [current]);

  if (!current || current.id !== id || !stats) {
    return (
      <div className="flex h-screen items-center justify-center text-ink-soft">불러오는 중…</div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
      <header className="mb-6 flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate(`/board/${current.id}`)}
          className="inline-flex items-center gap-1.5 text-sm text-ink-soft transition-colors hover:text-ink"
        >
          <ArrowLeft size={16} /> 편집으로
        </button>
        <ThemeToggle />
      </header>

      <div className="mb-6">
        <p className="text-sm text-ink-soft">전체 현황</p>
        <h1 className="text-2xl font-bold text-ink">{current.title}</h1>
      </div>

      {/* 전체 진행률 */}
      <div className="mb-6 rounded-2xl border border-border bg-surface p-5">
        <div className="mb-2 flex items-end justify-between">
          <span className="text-sm font-medium text-ink-soft">전체 진행률</span>
          <span className="text-3xl font-bold text-brand">{stats.overall}%</span>
        </div>
        <ProgressBar value={stats.overall} className="h-2.5" />
      </div>

      {/* 요약 카드 */}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard
          icon={<Target size={18} />}
          label="작성된 목표"
          value={stats.total}
          color="var(--color-brand)"
        />
        <StatCard
          icon={<CheckCircle2 size={18} />}
          label="완료"
          value={stats.completed}
          color="var(--color-status-completed)"
        />
        <StatCard
          icon={<Loader size={18} />}
          label="진행 중"
          value={stats.inProgress}
          color="var(--color-status-in-progress)"
        />
        <StatCard
          icon={<AlertTriangle size={18} />}
          label="기한 초과"
          value={stats.overdue.length}
          color="var(--color-status-overdue)"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* 핵심 목표별 진행률 */}
        {stats.keyGoals.length > 0 && (
          <section>
            <h2 className="mb-3 text-sm font-semibold text-ink-soft">핵심 목표별 진행률</h2>
            <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4">
              {stats.keyGoals.map((g) => {
                const p = stats.progressMap.get(g.id) ?? g.progress;
                return (
                  <div key={g.id}>
                    <div className="mb-1 flex items-center justify-between text-sm">
                      <span className="truncate text-ink">{g.title.trim() || '(비어 있음)'}</span>
                      <span className="ml-2 shrink-0 font-medium text-ink-soft">{p}%</span>
                    </div>
                    <ProgressBar value={p} />
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* 마감 임박 */}
        <section>
          <h2 className="mb-3 text-sm font-semibold text-ink-soft">마감일이 가까운 목표</h2>
          <div className="rounded-2xl border border-border bg-surface p-4">
            {stats.upcoming.length === 0 ? (
              <p className="py-6 text-center text-sm text-ink-soft">마감일이 설정된 목표가 없어요.</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {stats.upcoming.map((c) => (
                  <li key={c.id} className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm text-ink">{c.title}</span>
                    <div className="flex shrink-0 items-center gap-2">
                      <StatusBadge status={derivedStatus(c)} />
                      <span className="text-xs text-ink-soft">{c.dueDate}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <span
        className="mb-2 inline-flex h-8 w-8 items-center justify-center rounded-lg"
        style={{ backgroundColor: `${color}1f`, color }}
      >
        {icon}
      </span>
      <p className="text-2xl font-bold text-ink">{value}</p>
      <p className="text-xs text-ink-soft">{label}</p>
    </div>
  );
}
