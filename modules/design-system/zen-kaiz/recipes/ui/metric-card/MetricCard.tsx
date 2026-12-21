import { cn } from '@zen/lib/cn';
import { Card } from '@zen/recipes/structure/card/Card';
import { Icon } from '@zen/foundation/icon/Icon';
import type { IconGlyph } from '@zen/foundation/icon/types';
import { IconArrowRightLine, IconTrendDown01Line, IconTrendUp01Line } from '@zen/foundation/icon/icons';

export type MetricTone = 'neutral' | 'accent' | 'positive' | 'warning' | 'negative' | 'info';

export type MetricCardProps = {
  label: string;
  value: string | number;
  unit?: string;
  /** `positiveIsGood` mặc định true — đặt false cho chỉ số "càng thấp càng tốt" (rác thải, rủi ro) */
  delta?: { value: string; trend: 'up' | 'down' | 'flat'; positiveIsGood?: boolean };
  /** 5–12 điểm — vẽ xu hướng */
  sparkline?: number[];
  /** Kiểu xu hướng: `line` = đường + vùng nhạt bên dưới · `bar` = cột (cột cuối đậm = kỳ hiện tại) */
  chart?: 'line' | 'bar';
  /** 0..100 — vòng tiến độ (ưu tiên thấp hơn sparkline nếu truyền cả 2) */
  progress?: number;
  icon?: IconGlyph;
  tone?: MetricTone;
  /** Ghi chú nhỏ dưới số (nguồn, kỳ so sánh) */
  caption?: string;
  selected?: boolean;
  onClick?: () => void;
  className?: string;
  dataId?: string;
};

/* Map tĩnh — Tailwind không sinh class ghép động */
const TONE: Record<MetricTone, { chip: string; line: string }> = {
  neutral: { chip: 'zen-bg-neutral_subtle zen-object-secondary', line: 'zen-object-tertiary' },
  accent: { chip: 'zen-bg-brand-primary_subtle zen-object-brand-primary', line: 'zen-object-brand-primary_subtle' },
  positive: { chip: 'zen-bg-success_subtle zen-object-success', line: 'zen-object-success_subtle' },
  warning: { chip: 'zen-bg-warning_subtle zen-object-warning', line: 'zen-object-warning_subtle' },
  negative: { chip: 'zen-bg-error_subtle zen-object-error', line: 'zen-object-error_subtle' },
  /* QC 2026-12-14: thêm tone info (xanh dương) — user muốn sparkline xanh */
  info: { chip: 'zen-bg-information_subtle zen-object-information', line: 'zen-object-information_subtle' },
};
const DELTA = {
  good: 'zen-bg-success_subtle zen-object-success',
  bad: 'zen-bg-error_subtle zen-object-error',
  flat: 'zen-bg-neutral_subtle zen-object-secondary',
};
/* Vẽ đường bằng keyframe zen-reveal-x (globals.css) — lộ dần trái → phải. KHÔNG dùng dasharray + non-scaling-stroke (vỡ nét) */
const DRAW = 'animate-[zen-reveal-x_var(--transition-duration-zen-slower)_var(--ease-zen-standard)_both]';

function Sparkline({ data, className }: { data: number[]; className: string }) {
  const min = Math.min(...data);
  const span = Math.max(...data) - min || 1;
  const pts = data.map((v, i) => [(i / (data.length - 1)) * 100, 30 - ((v - min) / span) * 28]);
  const line = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  return (
    <svg data-ds="Sparkline" viewBox="0 0 100 32" preserveAspectRatio="none" className={cn('h-10 w-full overflow-visible', DRAW, className)} aria-hidden>
      {/* opacity đặt ở <g>: animate-zen-fade-in (fill both) sẽ đè opacity của chính phần tử */}
      <g className="opacity-10">
        <polygon points={`0,32 ${line} 100,32`} className="animate-zen-fade-in fill-current" />
      </g>
      <polyline points={line} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/* Cột mọc từ đáy (zen-grow-y, ease-zen-smooth) lệch nhịp — tính từ 0 để chiều cao trung thực; cột cuối đậm, cột trước nhạt */
function Bars({ data, className }: { data: number[]; className: string }) {
  const max = Math.max(...data) || 1;
  return (
    <div data-ds="Bars" className={cn('flex h-10 w-full items-end gap-1', className)} aria-hidden>
      {data.map((v, i) => (
        <span
          key={i}
          className={cn(
            'min-w-1 flex-1 origin-bottom animate-[zen-grow-y_var(--transition-duration-zen-slower)_var(--ease-zen-smooth)_both] rounded-t-zen-xs bg-current',
            i === data.length - 1 ? 'opacity-100' : 'opacity-30',
          )}
          style={{ height: `${Math.max(8, (v / max) * 100)}%`, animationDelay: `${i * 40}ms` }}
        />
      ))}
    </div>
  );
}

function Ring({ value, className }: { value: number; className: string }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <svg data-ds="Ring" viewBox="0 0 40 40" className={cn('size-12 shrink-0 -rotate-90', className)} role="img" aria-label={`${Math.round(v)}%`}>
      <circle cx="20" cy="20" r="16" fill="none" strokeWidth={4} className="stroke-current opacity-15" />
      <circle
        cx="20"
        cy="20"
        r="16"
        fill="none"
        stroke="currentColor"
        strokeWidth={4}
        strokeLinecap="round"
        pathLength={100}
        strokeDasharray={100}
        strokeDashoffset={100 - v}
        className="transition-[stroke-dashoffset] duration-(--transition-duration-zen-slower) ease-zen-smooth"
      />
    </svg>
  );
}

/**
 * Metric Card — DỰNG trên Card (theme border, spacing sm).
 * Animation: số đổi → animate-zen-pop · sparkline vẽ zen-draw 600ms · ring chạy mượt · (bấm được) Card nâng + pressable.
 */
export function MetricCard({ label, value, unit, delta, sparkline, chart = 'line', progress, icon, tone = 'neutral', caption, selected, onClick, className, dataId = 'metric-card' }: MetricCardProps) {
  const t = TONE[tone];
  const good = delta?.positiveIsGood ?? true;
  const deltaTone = !delta || delta.trend === 'flat' ? 'flat' : (delta.trend === 'up') === good ? 'good' : 'bad';
  const showRing = progress !== undefined && !sparkline;
  return (
    <Card appearance="border" spacing="sm" selected={selected} onClick={onClick} dataId={dataId} className={cn('min-w-0', className)}>
      <div className="flex items-center gap-2">
        {icon && (
          <span className={cn('flex size-8 shrink-0 items-center justify-center rounded-zen-pill', t.chip)}>
            <Icon glyph={icon} size={16} />
          </span>
        )}
        <span className="min-w-0 flex-1 truncate text-zen-body_sm font-zen-medium zen-object-tertiary" data-id={`${dataId}-label`}>
          {label}
        </span>
        {onClick && <Icon glyph={IconArrowRightLine} size={16} className="shrink-0 zen-object-tertiary" />}
      </div>
      <div className="flex items-end gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="flex items-baseline gap-1">
            <span key={String(value)} className="animate-zen-pop text-zen-heading_3 font-zen-bold zen-object-primary tabular-nums" data-id={`${dataId}-value`}>
              {value}
            </span>
            {unit && <span className="text-zen-body_md zen-object-tertiary">{unit}</span>}
          </span>
          {delta && (
            <span className={cn('inline-flex w-fit items-center gap-1 rounded-zen-pill px-2 py-0.5 text-zen-body_sm font-zen-medium', DELTA[deltaTone])} data-id={`${dataId}-delta`}>
              {delta.trend !== 'flat' && <Icon glyph={delta.trend === 'up' ? IconTrendUp01Line : IconTrendDown01Line} size={16} />}
              {delta.value}
            </span>
          )}
        </div>
        {showRing && <Ring value={progress} className={t.line} />}
      </div>
      {sparkline && sparkline.length > 1 && (chart === 'bar' ? <Bars data={sparkline} className={t.line} /> : <Sparkline data={sparkline} className={t.line} />)}
      {caption && <span className="text-zen-body_sm zen-object-tertiary">{caption}</span>}
    </Card>
  );
}
