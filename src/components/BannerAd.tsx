import { useEffect, useRef, useState } from 'react';
import { getSDK } from '../game/useTossSDK';
import { AD_GROUP_IDS } from '../lib/adConfig';

export default function BannerAd() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let destroy: (() => void) | undefined;

    (async () => {
      try {
        const sdk = await getSDK();
        if (!sdk?.TossAds) { console.warn('[배너] TossAds 없음'); setSupported(false); return; }

        const isSupported = await sdk.TossAds.isSupported?.();
        console.log('[배너] isSupported:', isSupported);
        if (isSupported === false) { setSupported(false); return; }

        sdk.TossAds.initialize({
          callbacks: {
            onInitialized: () => {
              console.log('[배너] initialized, attaching banner');
              try {
                const result = sdk.TossAds.attachBanner(AD_GROUP_IDS.banner, container, {
                  theme: 'auto',
                  variant: 'card',
                });
                destroy = result?.destroy;
                console.log('[배너] attach 성공');
              } catch (e) { console.warn('[배너] attach 실패:', e); setSupported(false); }
            },
            onError: (e: unknown) => { console.warn('[배너] initialize 에러:', e); setSupported(false); },
          },
        });
      } catch (e) {
        console.warn('[배너] 전체 에러:', e);
        setSupported(false);
      }
    })();

    return () => { try { destroy?.(); } catch {} };
  }, []);

  if (!supported) return null;

  return <div ref={containerRef} className="banner-ad-container" />;
}
