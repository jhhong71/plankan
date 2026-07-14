import { COUPANG_CONFIG, COUPANG_DISCLOSURE } from '@/config/coupang';

interface CoupangBannerProps {
  className?: string;
}

/**
 * 쿠팡 파트너스 다이나믹 배너 (iframe 방식)
 * config/coupang.ts 에서 enabled/id/trackingCode 를 설정하면 노출된다.
 */
export function CoupangBanner({ className }: CoupangBannerProps) {
  const { enabled, id, trackingCode, template, width, height } = COUPANG_CONFIG;

  if (!enabled || !id || !trackingCode) return null;

  const params = new URLSearchParams({
    id: String(id),
    template,
    trackingCode,
    subId: '',
    width: String(width),
    height: String(height),
  });
  const src = `https://ads-partners.coupang.com/widgets.html?${params.toString()}`;

  return (
    <div className={className}>
      <div className="mx-auto overflow-hidden rounded-xl" style={{ maxWidth: width }}>
        <iframe
          src={src}
          title="쿠팡 파트너스 추천 상품"
          width={width}
          height={height}
          style={{ width: '100%', border: 0, display: 'block' }}
          referrerPolicy="unsafe-url"
          scrolling="no"
          loading="lazy"
        />
      </div>
      <p className="mt-2 text-center text-[11px] text-ink-soft">{COUPANG_DISCLOSURE}</p>
    </div>
  );
}
