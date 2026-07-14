import { ArrowRight } from 'lucide-react';
import type { PlanBoard } from '@/types/board';
import { Modal } from '@/components/common/Modal';
import { Button } from '@/components/common/Button';
import { expansionPreview } from '@/services/boardConvertService';

interface ExpandModalProps {
  open: boolean;
  board: PlanBoard;
  onClose: () => void;
  onConfirm: () => void;
}

/** 3×3 → 9×9 확장 미리보기 (7.3 / 19) */
export function ExpandModal({ open, board, onClose, onConfirm }: ExpandModalProps) {
  const preview = expansionPreview(board);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="9×9로 확장하기"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            취소
          </Button>
          <Button variant="primary" icon={<ArrowRight size={16} />} onClick={onConfirm}>
            확장하기
          </Button>
        </>
      }
    >
      <p className="mb-4 text-sm text-ink-soft">
        지금 작성한 내용을 유지하면서 9×9 만다라트로 확장합니다. 주변 8개 목표가 각각 세부 영역의
        중심 목표가 돼요. 확장 후에도 <span className="font-medium text-ink">실행 취소</span>로 되돌릴
        수 있어요.
      </p>

      <div className="rounded-xl border border-border bg-canvas p-4">
        <div className="mb-3 text-center">
          <span className="inline-block rounded-lg bg-brand px-3 py-1.5 text-sm font-semibold text-white">
            {preview.center}
          </span>
          <p className="mt-1 text-xs text-ink-soft">최종 목표</p>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {preview.keys.map((k, i) => (
            <div
              key={i}
              className="truncate rounded-lg bg-brand-soft px-2 py-1.5 text-center text-xs text-ink"
              title={k}
            >
              {k}
            </div>
          ))}
        </div>
        <p className="mt-2 text-center text-xs text-ink-soft">
          핵심 목표 8개 → 각 세부 영역 중심으로 배치
        </p>
      </div>
    </Modal>
  );
}
