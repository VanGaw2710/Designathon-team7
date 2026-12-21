'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@zen/lib/cn';
import { Icon } from '@zen/foundation/icon/Icon';
import { Button } from '@zen/foundation/button/Button';
import { IconButton } from '@zen/foundation/icon-button/IconButton';
import { IconCheckCircleSolid, IconLoading02Line, IconStars01Solid, IconXSmallLine } from '@zen/foundation/icon/icons';

/* ------------------------------------------------------------------ */
/* AIThinkingSteps — AI đang làm gì, từng bước (Explainable AI)        */
/* ------------------------------------------------------------------ */

export type AIThinkingStep = { id: string; label: ReactNode; detail?: ReactNode };

export type AIThinkingStepsProps = {
  steps: AIThinkingStep[];
  /** Điều khiển từ ngoài. Bỏ trống + `autoPlay` → tự chạy */
  activeStepIndex?: number;
  autoPlay?: boolean;
  /** ms mỗi bước khi autoPlay */
  intervalMs?: number;
  /** Gọi 1 lần khi bước cuối xong (autoPlay) */
  onComplete?: () => void;
  className?: string;
  dataId?: string;
};

/**
 * Animation: bước đang chạy = spinner animate-zen-spin · xong = check animate-zen-pop (ease-zen-smooth) · chữ đổi màu ease-zen-standard ·
 * chi tiết bước animate-zen-fade-in. Muốn chạy lại: đổi `key` của component.
 */
export function AIThinkingSteps({ steps, activeStepIndex, autoPlay, intervalMs = 450, onComplete, className, dataId = 'ai-steps' }: AIThinkingStepsProps) {
  const [auto, setAuto] = useState(0);
  const done = useRef(false);
  const controlled = activeStepIndex !== undefined;
  const current = controlled ? activeStepIndex : auto;

  useEffect(() => {
    if (controlled || !autoPlay) return;
    if (auto >= steps.length) {
      if (!done.current) {
        done.current = true;
        onComplete?.();
      }
      return;
    }
    const t = setTimeout(() => setAuto((a) => a + 1), intervalMs);
    return () => clearTimeout(t);
  }, [auto, autoPlay, controlled, intervalMs, onComplete, steps.length]);

  return (
    <ol data-ds="AIThinkingSteps" className={cn('flex flex-col gap-3', className)} aria-live="polite" data-id={dataId}>
      {steps.map((s, i) => {
        const state = i < current ? 'done' : i === current ? 'active' : 'pending';
        return (
          <li key={s.id} className="flex items-start gap-3" data-id={`${dataId}-${s.id}`} data-state={state} aria-current={state === 'active' ? 'step' : undefined /* QC 2026-12-14: báo bước đang chạy cho trình đọc màn hình */}>
            <span className="flex size-5 shrink-0 items-center justify-center">
              {state === 'done' && <Icon glyph={IconCheckCircleSolid} size={20} className="animate-zen-pop zen-object-success" />}
              {state === 'active' && <Icon glyph={IconLoading02Line} size={20} className="animate-zen-spin zen-object-brand-primary" />}
              {state === 'pending' && <span className="size-2 rounded-zen-pill zen-bg-neutral_subtle" />}
            </span>
            <span className="flex min-w-0 flex-col gap-0.5">
              <span
                className={cn(
                  'text-zen-body_md transition-colors duration-(--transition-duration-zen-base) ease-zen-standard',
                  state === 'pending' ? 'zen-object-placeholder' : state === 'active' ? 'font-zen-medium zen-object-primary' : 'zen-object-secondary',
                )}
              >
                {s.label}
              </span>
              {s.detail && state !== 'pending' && <span className="animate-zen-fade-in text-zen-body_sm zen-object-tertiary">{s.detail}</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/* ------------------------------------------------------------------ */
/* AIInsightCard — gợi ý của AI + lý do + quyền quyết định của người   */
/* ------------------------------------------------------------------ */

export type AIImpactTone = 'positive' | 'accent' | 'warning' | 'negative';

export type AIInsightCardProps = {
  /** Mặc định "AI gợi ý" */
  badgeLabel?: string;
  /** VD "Tiết kiệm 120.000đ" · "Giảm 40% rủi ro" */
  impactTag?: string;
  impactTone?: AIImpactTone;
  title: ReactNode;
  description?: ReactNode;
  /** BẮT BUỘC — "Vì sao AI gợi ý điều này?" */
  reasoning: ReactNode;
  primaryAction?: { label: string; onClick: () => void; loading?: boolean };
  /** Hành động để người dùng tự quyết (Human-in-the-loop): "Để tôi chỉnh", "Không phải lúc này" */
  secondaryAction?: { label: string; onClick: () => void };
  onDismiss?: () => void;
  className?: string;
  dataId?: string;
};

const IMPACT: Record<AIImpactTone, string> = {
  positive: 'zen-bg-success_subtle zen-object-success',
  accent: 'zen-bg-brand-primary_subtle zen-object-brand-primary',
  warning: 'zen-bg-warning_subtle zen-object-warning',
  negative: 'zen-bg-error_subtle zen-object-error',
};

/** Animation: thẻ vào animate-zen-slide-up (smooth) · icon AI animate-zen-float · nút pressable (từ Button). */
export function AIInsightCard({
  badgeLabel = 'AI gợi ý',
  impactTag,
  impactTone = 'positive',
  title,
  description,
  reasoning,
  primaryAction,
  secondaryAction,
  onDismiss,
  className,
  dataId = 'ai-insight',
}: AIInsightCardProps) {
  return (
    <section data-ds="AIInsightCard"
      aria-label={badgeLabel}
      className={cn('flex animate-zen-slide-up flex-col gap-3 rounded-zen-lg border zen-border-brand-primary_subtle zen-bg-layer-2 p-4 shadow-zen-bottom_01', className)}
      data-id={dataId}
    >
      <div className="flex items-center gap-2">
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-zen-pill zen-bg-brand-primary_subtle py-1 pr-2.5 pl-2 text-zen-body_sm font-zen-medium whitespace-nowrap zen-object-brand-primary" data-id={`${dataId}-badge`}>
          <Icon glyph={IconStars01Solid} size={16} className="animate-zen-float" />
          {badgeLabel}
        </span>
        {impactTag && (
          <span className={cn('min-w-0 truncate rounded-zen-pill px-2.5 py-1 text-zen-body_sm font-zen-medium', IMPACT[impactTone])} title={impactTag} data-id={`${dataId}-impact`}>
            {impactTag}
          </span>
        )}
        <span className="flex-1" />
        {onDismiss && <IconButton className="shrink-0" icon={IconXSmallLine} label="Ẩn gợi ý" level="flat" size="xs" onClick={onDismiss} dataId={`${dataId}-dismiss`} />}
      </div>
      <div className="flex flex-col gap-1">
        <h3 className="text-zen-body_lg font-zen-bold zen-object-primary" data-id={`${dataId}-title`}>
          {title}
        </h3>
        {description && <p className="text-zen-body_md zen-object-secondary">{description}</p>}
      </div>
      <div className="flex flex-col gap-1 rounded-zen-sm zen-bg-neutral_pale px-3 py-2" data-id={`${dataId}-reasoning`}>
        <span className="text-zen-body_sm font-zen-medium zen-object-primary">Vì sao AI gợi ý điều này?</span>
        <p className="text-zen-body_sm zen-object-secondary">{reasoning}</p>
      </div>
      {(primaryAction || secondaryAction) && (
        <div className="flex flex-wrap items-center gap-2">
          {primaryAction && (
            <Button size="sm" level="primary" loading={primaryAction.loading} onClick={primaryAction.onClick} dataId={`${dataId}-primary`}>
              {primaryAction.label}
            </Button>
          )}
          {secondaryAction && (
            <Button size="sm" level="flat" onClick={secondaryAction.onClick} dataId={`${dataId}-secondary`}>
              {secondaryAction.label}
            </Button>
          )}
        </div>
      )}
    </section>
  );
}
