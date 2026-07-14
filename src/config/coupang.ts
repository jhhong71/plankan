/**
 * 쿠팡 파트너스 배너 설정
 * 쿠팡 파트너스 → 추가 기능 → 다이나믹 배너에서 생성한 코드의
 * id 와 trackingCode 값을 아래에 넣으세요.
 */
export const COUPANG_CONFIG = {
  /** 배너 노출 여부 (값 채우기 전엔 false 로 두면 아무것도 안 보임) */
  enabled: true,

  /** 배너 id (숫자) — 예: 123456 */
  id: 1006467,

  /** 추적 코드 — 예: 'AF1234567' */
  trackingCode: 'AF5753023',

  /** 템플릿: 'carousel'(회전) | 'banner' | 'wide' 등 */
  template: 'carousel' as const,

  /** 배너 크기(px) — 생성 시 고른 값과 맞추세요 */
  width: 680,
  height: 140,
};

/** 쿠팡 파트너스 필수 고지 문구 */
export const COUPANG_DISCLOSURE =
  '이 페이지는 쿠팡 파트너스 활동의 일환으로, 이에 따라 일정액의 수수료를 제공받습니다.';
