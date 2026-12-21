'use client';

import { ZenLogo, type ZenLogoTone } from '@zen/recipes/ui/zen-logo/ZenLogo';

const TONES: ZenLogoTone[] = ['auto', 'black', 'white'];
const SIZES = [16, 24, 32];

/** Ma trận variant × tone × size (plan-zen Z2 — Recipe UI bày đủ mọi trường hợp). Hover cả khối để xem 2 vòng cung tách ra */
export function Demo() {
  return (
    <div className="flex flex-col gap-4">
      {(['mark', 'full'] as const).map((variant) =>
        TONES.map((tone) => (
          <div key={`${variant}-${tone}`} className={`group/logo flex items-center gap-6 rounded-zen-lg p-3 ${tone === 'white' ? 'zen-bg-neutral' : tone === 'black' ? 'zen-bg-neutral_pale' : ''}`}>
            {SIZES.map((size) => <ZenLogo key={size} variant={variant} tone={tone} size={size} />)}
            <span className={`text-zen-body_sm ${tone === 'white' ? 'zen-object-oncolor' : 'zen-object-secondary'}`}>{variant} · {tone}</span>
          </div>
        )),
      )}
    </div>
  );
}
