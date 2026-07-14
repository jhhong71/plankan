import type { PlanBoard } from '@/types/board';
import { STATUS_META } from '@/constants/categories';

function triggerDownload(url: string, filename: string) {
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
}

function safeName(title: string): string {
  return (title.trim() || 'plankan').replace(/[\\/:*?"<>|]/g, '_').slice(0, 60);
}

/** JSON 내보내기 */
export function exportJson(board: PlanBoard): void {
  const blob = new Blob([JSON.stringify(board, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  triggerDownload(url, `${safeName(board.title)}.json`);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** CSV 내보내기 (칸별 목록) */
export function exportCsv(board: PlanBoard): void {
  const header = ['행', '열', '목표명', '상태', '진행률', '시작일', '마감일', '태그', '메모'];
  const escape = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const lines = [header.join(',')];
  for (const c of board.cells) {
    if (c.title.trim() === '') continue;
    lines.push(
      [
        c.row,
        c.column,
        escape(c.title),
        STATUS_META[c.status].label,
        c.progress,
        c.startDate ?? '',
        c.dueDate ?? '',
        escape(c.tags.join(' ')),
        escape(c.memo ?? ''),
      ].join(','),
    );
  }
  // BOM 추가(엑셀 한글 깨짐 방지)
  const blob = new Blob(['﻿' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  triggerDownload(url, `${safeName(board.title)}.csv`);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function captureDataUrl(el: HTMLElement): Promise<string> {
  const { toPng } = await import('html-to-image');
  el.classList.add('exporting');
  const bg = getComputedStyle(document.body).backgroundColor;
  try {
    return await toPng(el, {
      pixelRatio: 2,
      backgroundColor: bg,
      cacheBust: true,
    });
  } finally {
    el.classList.remove('exporting');
  }
}

/** PNG 내보내기 */
export async function exportPng(el: HTMLElement, board: PlanBoard): Promise<void> {
  const dataUrl = await captureDataUrl(el);
  triggerDownload(dataUrl, `${safeName(board.title)}.png`);
}

/** PDF 내보내기 */
export async function exportPdf(el: HTMLElement, board: PlanBoard): Promise<void> {
  const { jsPDF } = await import('jspdf');
  const dataUrl = await captureDataUrl(el);
  const img = new Image();
  img.src = dataUrl;
  await new Promise((resolve) => {
    img.onload = resolve;
  });
  const orientation = img.width >= img.height ? 'landscape' : 'portrait';
  const pdf = new jsPDF({ orientation, unit: 'pt', format: 'a4' });
  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();
  const margin = 24;
  const maxW = pageW - margin * 2;
  const maxH = pageH - margin * 2;
  const ratio = Math.min(maxW / img.width, maxH / img.height);
  const w = img.width * ratio;
  const h = img.height * ratio;
  pdf.addImage(dataUrl, 'PNG', (pageW - w) / 2, margin, w, h);
  pdf.save(`${safeName(board.title)}.pdf`);
}
