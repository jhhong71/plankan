import { useEffect, useState } from 'react';
import { Link2 } from 'lucide-react';
import type { PlanCell, CellStatus, Priority } from '@/types/board';
import {
  EDITABLE_STATUSES,
  STATUS_META,
  CATEGORIES,
  PRIORITY_META,
} from '@/constants/categories';
import { ChecklistEditor } from './ChecklistEditor';
import { TagEditor } from './TagEditor';
import { cn } from '@/utils/cn';

interface CellDetailPanelProps {
  cell: PlanCell;
  autoProgress: boolean;
  onChange: (patch: Partial<PlanCell>) => void;
}

export function CellDetailPanel({ cell, autoProgress, onChange }: CellDetailPanelProps) {
  const [title, setTitle] = useState(cell.title);
  const [description, setDescription] = useState(cell.description ?? '');
  const [memo, setMemo] = useState(cell.memo ?? '');
  const [progress, setProgress] = useState(cell.progress);

  // 다른 셀 선택 시 로컬 상태 동기화
  useEffect(() => {
    setTitle(cell.title);
    setDescription(cell.description ?? '');
    setMemo(cell.memo ?? '');
    setProgress(cell.progress);
  }, [cell.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // 외부(연동/자동계산)로 progress가 바뀌면 반영
  useEffect(() => {
    setProgress(cell.progress);
  }, [cell.progress]);

  const useManual = !autoProgress || cell.manualProgress === true;

  return (
    <div className="flex flex-col gap-5">
      {cell.linkedGoalId && (
        <div className="flex items-start gap-2 rounded-lg bg-brand-soft px-3 py-2 text-xs text-brand-ink">
          <Link2 size={14} className="mt-0.5 shrink-0" />
          <span>9×9에서 연결된 목표예요. 제목·상태·진행률·색상·태그를 바꾸면 연결된 칸도 함께 변경돼요.</span>
        </div>
      )}

      <Field label="목표명">
        <textarea
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={() => title !== cell.title && onChange({ title: title.trim() })}
          rows={2}
          className="w-full resize-none rounded-lg border border-border bg-canvas px-3 py-2 text-ink outline-none focus:border-brand"
          placeholder="목표를 입력하세요"
        />
      </Field>

      <Field label="상세 설명">
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          onBlur={() =>
            description !== (cell.description ?? '') && onChange({ description })
          }
          rows={2}
          className="w-full resize-none rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink outline-none focus:border-brand"
          placeholder="설명을 추가하세요"
        />
      </Field>

      <Field label="상태">
        <div className="grid grid-cols-2 gap-1.5">
          {EDITABLE_STATUSES.map((s) => (
            <StatusButton
              key={s}
              status={s}
              active={cell.status === s}
              onClick={() => onChange({ status: s })}
            />
          ))}
        </div>
      </Field>

      <Field
        label="진행률"
        action={
          !autoProgress ? null : (
            <label className="flex items-center gap-1.5 text-xs text-ink-soft">
              <input
                type="checkbox"
                checked={cell.manualProgress === true}
                onChange={(e) => onChange({ manualProgress: e.target.checked })}
              />
              수동 입력
            </label>
          )
        }
      >
        <div className="flex items-center gap-3">
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={progress}
            disabled={!useManual}
            onChange={(e) => setProgress(Number(e.target.value))}
            onMouseUp={() => onChange({ progress })}
            onTouchEnd={() => onChange({ progress })}
            onKeyUp={() => onChange({ progress })}
            className="flex-1 accent-[var(--color-brand)] disabled:opacity-50"
          />
          <span className="w-10 text-right text-sm font-medium text-ink">{progress}%</span>
        </div>
        {!useManual && (
          <p className="mt-1 text-xs text-ink-soft">하위 목표 완료율로 자동 계산됩니다.</p>
        )}
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="시작일">
          <input
            type="date"
            value={cell.startDate ?? ''}
            onChange={(e) => onChange({ startDate: e.target.value || undefined })}
            className="w-full rounded-lg border border-border bg-canvas px-2.5 py-2 text-sm text-ink outline-none focus:border-brand"
          />
        </Field>
        <Field label="마감일">
          <input
            type="date"
            value={cell.dueDate ?? ''}
            onChange={(e) => onChange({ dueDate: e.target.value || undefined })}
            className="w-full rounded-lg border border-border bg-canvas px-2.5 py-2 text-sm text-ink outline-none focus:border-brand"
          />
        </Field>
      </div>

      <Field label="우선순위">
        <div className="flex gap-1.5">
          <PriorityButton
            active={!cell.priority}
            label="없음"
            color="var(--color-ink-soft)"
            onClick={() => onChange({ priority: undefined })}
          />
          {(Object.keys(PRIORITY_META) as Priority[]).map((p) => (
            <PriorityButton
              key={p}
              active={cell.priority === p}
              label={PRIORITY_META[p].label}
              color={PRIORITY_META[p].color}
              onClick={() => onChange({ priority: p })}
            />
          ))}
        </div>
      </Field>

      <Field label="색상 분류">
        <div className="flex flex-wrap gap-1.5">
          <ColorSwatch
            active={!cell.color}
            color="transparent"
            label="없음"
            onClick={() => onChange({ color: undefined })}
          />
          {CATEGORIES.map((c) => (
            <ColorSwatch
              key={c.key}
              active={cell.color === c.key}
              color={c.color}
              label={c.label}
              onClick={() => onChange({ color: c.key })}
            />
          ))}
        </div>
      </Field>

      <Field label="태그">
        <TagEditor tags={cell.tags} onChange={(tags) => onChange({ tags })} />
      </Field>

      <Field label="체크리스트">
        <ChecklistEditor
          items={cell.checklist}
          onChange={(checklist) => onChange({ checklist })}
        />
      </Field>

      <Field label="메모">
        <textarea
          value={memo}
          onChange={(e) => setMemo(e.target.value)}
          onBlur={() => memo !== (cell.memo ?? '') && onChange({ memo })}
          rows={3}
          className="w-full resize-none rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink outline-none focus:border-brand"
          placeholder="자유롭게 메모하세요"
        />
      </Field>
    </div>
  );
}

function Field({
  label,
  action,
  children,
}: {
  label: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-xs font-semibold text-ink-soft">{label}</span>
        {action}
      </div>
      {children}
    </div>
  );
}

function StatusButton({
  status,
  active,
  onClick,
}: {
  status: CellStatus;
  active: boolean;
  onClick: () => void;
}) {
  const meta = STATUS_META[status];
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm transition-colors',
        active ? 'border-transparent font-medium text-white' : 'border-border text-ink',
      )}
      style={active ? { backgroundColor: meta.color } : undefined}
    >
      <span
        className="h-2 w-2 rounded-full"
        style={{ backgroundColor: active ? 'white' : meta.color }}
      />
      {meta.label}
    </button>
  );
}

function PriorityButton({
  active,
  label,
  color,
  onClick,
}: {
  active: boolean;
  label: string;
  color: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex-1 rounded-lg border px-2 py-1.5 text-sm transition-colors',
        active ? 'border-transparent font-medium text-white' : 'border-border text-ink',
      )}
      style={active ? { backgroundColor: color } : undefined}
    >
      {label}
    </button>
  );
}

function ColorSwatch({
  active,
  color,
  label,
  onClick,
}: {
  active: boolean;
  color: string;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={cn(
        'flex h-8 w-8 items-center justify-center rounded-full border-2 transition-transform',
        active ? 'scale-110 border-ink' : 'border-border',
      )}
      style={{ backgroundColor: color === 'transparent' ? 'var(--color-surface-muted)' : color }}
    >
      {color === 'transparent' && <span className="text-[10px] text-ink-soft">✕</span>}
    </button>
  );
}
