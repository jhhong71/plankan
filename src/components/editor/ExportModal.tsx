import { useState } from 'react';
import { FileImage, FileText, FileJson, Sheet } from 'lucide-react';
import type { PlanBoard } from '@/types/board';
import { Modal } from '@/components/common/Modal';
import { Button } from '@/components/common/Button';
import { exportJson, exportCsv, exportPng, exportPdf } from '@/services/exportService';

interface ExportModalProps {
  open: boolean;
  board: PlanBoard;
  /** 캡처 대상(보드 DOM) 참조 */
  getCaptureEl: () => HTMLElement | null;
  onClose: () => void;
}

export function ExportModal({ open, board, getCaptureEl, onClose }: ExportModalProps) {
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState('');

  async function run(kind: 'png' | 'pdf' | 'json' | 'csv') {
    setError('');
    setBusy(kind);
    try {
      if (kind === 'json') exportJson(board);
      else if (kind === 'csv') exportCsv(board);
      else {
        const el = getCaptureEl();
        if (!el) throw new Error('내보낼 보드를 찾을 수 없습니다.');
        if (kind === 'png') await exportPng(el, board);
        else await exportPdf(el, board);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : '내보내기에 실패했습니다.');
    } finally {
      setBusy(null);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="내보내기">
      <p className="mb-4 text-sm text-ink-soft">원하는 형식으로 계획표를 저장하세요.</p>
      <div className="grid grid-cols-2 gap-3">
        <ExportItem
          icon={<FileImage size={22} />}
          label="PNG 이미지"
          desc="현재 화면 그대로"
          busy={busy === 'png'}
          onClick={() => run('png')}
        />
        <ExportItem
          icon={<FileText size={22} />}
          label="PDF 문서"
          desc="A4 인쇄용"
          busy={busy === 'pdf'}
          onClick={() => run('pdf')}
        />
        <ExportItem
          icon={<FileJson size={22} />}
          label="JSON"
          desc="다시 가져오기 가능"
          busy={busy === 'json'}
          onClick={() => run('json')}
        />
        <ExportItem
          icon={<Sheet size={22} />}
          label="CSV"
          desc="엑셀·시트용 목록"
          busy={busy === 'csv'}
          onClick={() => run('csv')}
        />
      </div>
      {error && <p className="mt-3 text-sm text-status-overdue">{error}</p>}
      <div className="mt-5 flex justify-end">
        <Button variant="ghost" onClick={onClose}>
          닫기
        </Button>
      </div>
    </Modal>
  );
}

function ExportItem({
  icon,
  label,
  desc,
  busy,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  desc: string;
  busy: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy}
      className="flex flex-col items-center gap-1.5 rounded-xl border border-border bg-surface px-3 py-4 text-center transition-colors hover:border-brand/50 disabled:opacity-60"
    >
      <span className="text-brand">{icon}</span>
      <span className="text-sm font-medium text-ink">{busy ? '처리 중…' : label}</span>
      <span className="text-xs text-ink-soft">{desc}</span>
    </button>
  );
}
