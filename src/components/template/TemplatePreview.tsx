import type { BoardType } from '@/types/board';

/** 템플릿 카드용 미니 격자 미리보기 */
export function TemplatePreview({ boardType }: { boardType: BoardType }) {
  if (boardType === 'quick-3x3') {
    return <MiniGrid n={3} centers={[[1, 1]]} />;
  }
  if (boardType === 'mandalart-9x9') {
    const centers: [number, number][] = [[4, 4]];
    // 핵심 목표(중앙 주변 8) 강조
    for (let r = 3; r <= 5; r++)
      for (let c = 3; c <= 5; c++) if (!(r === 4 && c === 4)) centers.push([r, c]);
    return <MiniGrid n={9} centers={[[4, 4]]} soft={centers.slice(1)} />;
  }
  if (boardType === 'free-grid') {
    return <MiniGrid n={4} scattered />;
  }
  return <MiniGrid n={5} scattered />;
}

function MiniGrid({
  n,
  centers = [],
  soft = [],
  scattered = false,
}: {
  n: number;
  centers?: [number, number][];
  soft?: [number, number][];
  scattered?: boolean;
}) {
  const size = 66;
  const gap = 2;
  const cell = (size - gap * (n - 1)) / n;
  const isCenter = (r: number, c: number) => centers.some(([cr, cc]) => cr === r && cc === c);
  const isSoft = (r: number, c: number) => soft.some(([cr, cc]) => cr === r && cc === c);
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="h-full w-full" aria-hidden="true">
      {Array.from({ length: n }).map((_, r) =>
        Array.from({ length: n }).map((__, c) => {
          let fill = 'var(--color-surface-muted)';
          if (isCenter(r, c)) fill = 'var(--color-brand)';
          else if (isSoft(r, c)) fill = 'var(--color-brand-soft)';
          else if (scattered && (r * n + c) % 3 === 0) fill = 'var(--color-brand-soft)';
          return (
            <rect
              key={`${r}-${c}`}
              x={c * (cell + gap)}
              y={r * (cell + gap)}
              width={cell}
              height={cell}
              rx={1.5}
              fill={fill}
            />
          );
        }),
      )}
    </svg>
  );
}
