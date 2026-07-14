import type { BoardType } from '@/types/board';

export interface TemplateMeta {
  boardType: BoardType;
  name: string;
  tagline: string; // 22. 템플릿 선택 문구
  usage: string; // 추천 용도
  estimate: string; // 예상 작성 시간
}

export const TEMPLATES: TemplateMeta[] = [
  {
    boardType: 'quick-3x3',
    name: '3×3 빠른 계획',
    tagline: '가볍게 시작하기',
    usage: '이번 주 할 일 · 시험 준비 · 여행 계획',
    estimate: '약 5분',
  },
  {
    boardType: 'mandalart-9x9',
    name: '9×9 만다라트',
    tagline: '체계적으로 설계하기',
    usage: '올해의 목표 · 커리어 · 자격증 취득',
    estimate: '약 20분',
  },
  {
    boardType: 'free-grid',
    name: '자유형 계획표',
    tagline: '자유롭게 구성하기',
    usage: '브레인스토밍 · 아이디어 보드 · 월간 계획',
    estimate: '제한 없음',
  },
  {
    boardType: 'custom-grid',
    name: '사용자 정의',
    tagline: '내 방식으로 만들기',
    usage: '프로젝트별 맞춤 계획 (2×2 ~ 12×12)',
    estimate: '자유 설정',
  },
];
