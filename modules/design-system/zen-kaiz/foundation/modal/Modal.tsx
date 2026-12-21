'use client';

import { useCallback, useEffect, useRef, type ReactNode } from 'react';
import { cn } from '@zen/lib/cn';
import { Icon } from '@zen/foundation/icon/Icon';
import { Button, type ButtonLevel } from '@zen/foundation/button/Button';
import { IconButton } from '@zen/foundation/icon-button/IconButton';
import type { IconGlyph } from '@zen/foundation/icon/types';
import { IconAlertCircleSolid, IconAlertTriangleSolid, IconCheckCircleSolid, IconInfoCircleSolid, IconXSmallLine } from '@zen/foundation/icon/icons';
import { motionEase, motionMs } from '@zen/lib/motion';

export type ModalTheme = 'default' | 'negative' | 'warning' | 'info' | 'positive';
export type ModalAction = { label: string; level?: ButtonLevel; onClick?: () => void; loading?: boolean };

/* Nguồn: Modal & Dialog › Modal/Dialog — icon 44 trong Icon-Wrapper 48 theo Theme */
const THEME: Record<Exclude<ModalTheme, 'default'>, { icon: IconGlyph; color: string; primary: ButtonLevel }> = {
  negative: { icon: IconAlertCircleSolid, color: 'zen-object-error_subtle', primary: 'danger' },
  warning: { icon: IconAlertTriangleSolid, color: 'zen-object-warning_subtle', primary: 'primary' },
  info: { icon: IconInfoCircleSolid, color: 'zen-object-information_subtle', primary: 'primary' },
  positive: { icon: IconCheckCircleSolid, color: 'zen-object-success_subtle', primary: 'positive' },
};

export type ModalPanelProps = {
  /** Màu theo ý nghĩa quyết định — cùng tên trục `tone` với AlertBanner, InlineMessage, Toast */
  tone?: ModalTheme;
  /** @deprecated Dùng `tone` — sẽ gỡ ở bản sau */
  theme?: ModalTheme;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  /** Thứ tự: [chính, phụ, phụ 2]. 1 = Single · 2 = Dual · 3 = Triple */
  actions?: ModalAction[];
  direction?: 'horizontal' | 'vertical';
  onClose?: () => void;
  className?: string;
  dataId?: string;
};

/** Khối Modal (không overlay) — dùng tĩnh trong tài liệu hoặc bên trong <Modal>. */
export function ModalPanel({ tone = 'default', theme: legacyTheme, title, description, children, actions = [], direction = 'horizontal', onClose, className, dataId = 'modal' }: ModalPanelProps) {
  const theme = legacyTheme ?? tone;
  const t = theme === 'default' ? null : THEME[theme];
  const ordered = direction === 'horizontal' ? [...actions].reverse() : actions;
  return (
    <div data-ds="ModalPanel"
      data-id={dataId}
      className={cn('flex w-full max-w-md flex-col overflow-hidden rounded-zen-xgiant border zen-border-layer-3 zen-bg-layer-3 shadow-zen-bottom_03', className)}
    >
      <div className="flex flex-col gap-4 p-6">
        <div className="flex items-start gap-4">
          <div className="flex min-w-0 flex-1 flex-col gap-4">
            {t && (
              <span className={cn('inline-flex size-12 animate-zen-pop items-center', t.color)}>
                <Icon glyph={t.icon} size={44} />
              </span>
            )}
            <h2 className="text-zen-heading_4 font-zen-semibold" data-id={`${dataId}-title`}>{title}</h2>
          </div>
          {onClose && <IconButton icon={IconXSmallLine} label="Đóng" level="flat" size="sm" onClick={onClose} dataId={`${dataId}-close`} />}
        </div>
        {description && <p className="text-zen-body_md zen-object-secondary" data-id={`${dataId}-description`}>{description}</p>}
        {children}
      </div>
      {actions.length > 0 && (
        <div className={cn('flex gap-3 px-6 pt-3 pb-6', direction === 'horizontal' ? 'flex-wrap justify-end' : 'flex-col')} data-id={`${dataId}-actions`}>
          {ordered.map((a, i) => {
            const isPrimary = a === actions[0];
            return (
              <Button key={i} level={a.level ?? (isPrimary ? t?.primary ?? 'primary' : 'tertiary')} onClick={a.onClick} loading={a.loading} block={direction === 'vertical'}>
                {a.label}
              </Button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export type ModalProps = ModalPanelProps & {
  open: boolean;
  /** Bấm nền mờ để đóng (mặc định có) */
  dismissible?: boolean;
};

/**
 * Modal / Dialog — <dialog> showModal (focus trap + Esc native). Animation: nền mờ fade-in · panel scale-in mượt;
 * đóng = panel scale-out + nền fade-out (200ms ease-zen-exit) rồi mới gọi onClose.
 */
export function Modal({ open, onClose, dismissible = true, ...panel }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const closing = useRef(false);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      closing.current = false;
      d.showModal();
    } else if (!open && d.open) d.close();
  }, [open]);

  const requestClose = useCallback(() => {
    const d = ref.current;
    if (!d || closing.current) return;
    closing.current = true;
    const panelEl = d.querySelector<HTMLElement>('[data-modal-panel]');
    const backdrop = d.querySelector<HTMLElement>('[data-modal-backdrop]');
    const ease = { duration: motionMs('fast'), easing: motionEase('exit'), fill: 'forwards' as const };
    backdrop?.animate([{ opacity: 1 }, { opacity: 0 }], ease);
    const a = panelEl?.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(0.95)' }], ease);
    (a ? a.finished : Promise.resolve()).then(() => {
      d.close();
      onClose?.();
    });
  }, [onClose]);

  return (
    <dialog data-ds="Modal"
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        requestClose();
      }}
      className="fixed inset-0 m-0 size-full max-h-none max-w-none bg-transparent p-0 backdrop:bg-transparent"
    >
      {open && (
        <div className="flex size-full items-center justify-center p-4">
          <div data-modal-backdrop className="absolute inset-0 animate-zen-fade-in zen-bg-overlay" onClick={() => dismissible && requestClose()} />
          <div data-modal-panel className="relative flex w-full animate-zen-scale-in justify-center">
            <ModalPanel {...panel} onClose={requestClose} actions={panel.actions?.map((a) => ({ ...a, onClick: a.onClick ?? requestClose }))} />
          </div>
        </div>
      )}
    </dialog>
  );
}
