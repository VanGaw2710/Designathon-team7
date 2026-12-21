'use client';

/**
 * DỰNG — toolbar nổi đáy canvas, 4 chế độ (D7): Default · Note · Comment · Dev selection.
 * Note (NOTE RULE — Q1 chốt 2026-11-22): rule thiết kế gắn element + panel Ghi chú. Dev selection (Phase 4): hover/chọn element → panel phải.
 */
import { IconButton } from '@zen/foundation/icon-button/IconButton';
import { Tooltip } from '@zen/foundation/tooltip/Tooltip';
import type { IconGlyph } from '@zen/foundation/icon/types';
import { IconAnnotationLine, IconCodeSquare01Line, IconCursorLine, IconMessageCircleLine } from '@zen/foundation/icon/icons';

export type FlowMode = 'default' | 'note' | 'comment' | 'dev';

type ModeDef = { id: FlowMode; label: string; hint: string; icon: IconGlyph };

const MODES: ModeDef[] = [
  { id: 'default', label: 'Default', hint: 'Default — tương tác với prototype', icon: IconCursorLine },
  { id: 'note', label: 'Note', hint: 'Note — rule thiết kế gắn vào element (panel Ghi chú)', icon: IconAnnotationLine },
  { id: 'comment', label: 'Comment', hint: 'Comment — UI Annotation: click element để ghi chú', icon: IconMessageCircleLine },
  { id: 'dev', label: 'Dev selection', hint: 'Dev selection — chọn element xem CSS + token', icon: IconCodeSquare01Line },
];

export type FlowToolbarProps = {
  mode: FlowMode;
  onChange: (mode: FlowMode) => void;
  /** Prototype khác origin → Comment / Dev không chạy được */
  inspectable: boolean;
  /** Lý do khoá Note / Comment / Dev thay cho câu mặc định "prototype ngoài repo" (vd canvas chỉ xem UI) */
  lockedHint?: string;
  dataId?: string;
};

export function FlowToolbar({ mode, onChange, inspectable, lockedHint = 'prototype ngoài repo, không inspect được', dataId = 'flow-toolbar' }: FlowToolbarProps) {
  return (
    <div
      data-id={dataId}
      role="toolbar"
      aria-label="Chế độ xem prototype"
      className="ws-float flex items-center gap-1 p-1"
    >
      {MODES.map((m) => {
        const needsSameOrigin = m.id !== 'default';
        const disabled = needsSameOrigin && !inspectable;
        const hint = disabled ? `${m.label} — ${lockedHint}` : m.hint;
        return (
          <Tooltip key={m.id} content={hint} side="top" dataId={`${dataId}-${m.id}-tooltip`}>
            <IconButton
              dataId={`${dataId}-${m.id}`}
              icon={m.icon}
              label={m.label}
              size="md"
              level={mode === m.id ? 'secondary' : 'flat'}
              aria-pressed={mode === m.id}
              disabled={disabled}
              onClick={() => onChange(m.id)}
            />
          </Tooltip>
        );
      })}
    </div>
  );
}
