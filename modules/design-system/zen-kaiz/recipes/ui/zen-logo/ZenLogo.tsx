/* Nguồn: ZEN Kaiz (FREE).fig — frame `logo-Zen` (mark 26×24) · frame `Zen` (chữ 46×23) · cùng hình với icon `ic-Social=Zen`.
   Vector trích nguyên từ .fig (commandsBlob), KHÔNG vẽ lại. File tĩnh: public/zen/logo/zen-{mark|wordmark}-{black|white}.svg */
import { cn } from '@zen/lib/cn';

const MARK = [{"eo":true,"d":"M25.96 4.59C23.06 8.59 18.33 11.2 12.98 11.2C7.63 11.2 2.89 8.59 0 4.59L6.49 0C7.94 2 10.3 3.31 12.98 3.31C15.65 3.31 18.02 2 19.47 0L25.96 4.59Z"},{"eo":true,"d":"M0 19.39C2.89 15.39 7.63 12.78 12.98 12.78C18.33 12.78 23.06 15.39 25.96 19.39L19.47 23.98C18.02 21.98 15.65 20.67 12.98 20.67C10.3 20.67 7.94 21.98 6.49 23.98L0 19.39Z"}] as const;
const WORD = [{"eo":false,"d":"M31.19 22.36L31.19 4.91L37.23 4.91L36.98 7.23L37.37 7.23C38.49 5.34 40.12 4.52 41.85 4.52C43.92 4.52 45.98 5.65 45.98 9.32L45.98 22.36L39.81 22.36L39.81 11.14C39.81 10.02 39.4 9.37 38.6 9.37C37.74 9.37 37.37 10.11 37.37 11.14L37.37 22.36L31.19 22.36Z"},{"eo":false,"d":"M22.65 22.76C18.27 22.76 15.21 19.2 15.21 13.64C15.21 8.08 18.27 4.52 22.65 4.52C27.36 4.52 29.87 8.19 29.87 13.52C29.87 14.06 29.87 14.24 29.85 14.64L21.42 14.64C21.5 17.51 22.01 18.04 22.72 18.04C23.31 18.04 23.66 17.53 23.85 16.16L29.72 16.16C29.27 20.26 26.49 22.76 22.65 22.76ZM21.45 12L23.86 12C23.76 9.92 23.41 9.23 22.7 9.23C22 9.23 21.57 9.92 21.45 12Z"},{"eo":false,"d":"M0 22.36L0 17.53L7.12 5.22L7.12 5.11L0.25 5.11L0.25 0L14.53 0L14.53 4.83L7.41 17.14L7.41 17.25L14.78 17.25L14.78 22.36L0 22.36Z"}] as const;

/** auto = đen ở Light, trắng ở Dark (theo zen-object-primary) · black / white = ép cố định */
export type ZenLogoTone = 'auto' | 'black' | 'white';
const TONE: Record<ZenLogoTone, string> = {
  auto: 'zen-object-primary',
  black: 'zen-object-onbright',
  white: 'zen-object-oncolor',
};

export type ZenLogoProps = {
  /** mark = biểu tượng 2 vòng cung · full = biểu tượng + chữ "Zen" */
  variant?: 'mark' | 'full';
  tone?: ZenLogoTone;
  /** Chiều cao px của biểu tượng (chữ tự co theo) */
  size?: number;
  className?: string;
  dataId?: string;
};

/**
 * ZEN Kaiz logo. Animation: hover thì 2 vòng cung tách nhẹ ra rồi khép lại (mượt) — gắn group/logo ở phần tử cha.
 */
export function ZenLogo({ variant = 'mark', tone = 'auto', size = 24, className, dataId }: ZenLogoProps) {
  const w = (size * 26) / 24;
  return (
    <span data-ds="ZenLogo" data-id={dataId} role="img" aria-label="ZEN Kaiz" className={cn('inline-flex shrink-0 items-center gap-2', TONE[tone], className)}>
      <svg viewBox="0 0 26 24" width={w} height={size} fill="currentColor" aria-hidden className="overflow-visible">
        <path fillRule="evenodd" d={MARK[0].d} className="transition-transform duration-(--transition-duration-zen-slow) ease-zen-smooth group-hover/logo:-translate-y-0.5" />
        <path fillRule="evenodd" d={MARK[1].d} className="transition-transform duration-(--transition-duration-zen-slow) ease-zen-smooth group-hover/logo:translate-y-0.5" />
      </svg>
      {variant === 'full' && (
        <svg viewBox="0 0 45.98 22.76" height={size * 0.8} width={(size * 0.8 * 45.98) / 22.76} fill="currentColor" aria-hidden>
          {WORD.map((p) => <path key={p.d.slice(0, 12)} d={p.d} />)}
        </svg>
      )}
    </span>
  );
}
