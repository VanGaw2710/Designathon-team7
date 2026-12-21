import type { ReactNode } from 'react';
import { cn } from '@zen/lib/cn';

export type ListItemProps = {
  /** Slot đầu — thường là <Avatar size="md" /> hoặc <DockIcon /> */
  leading?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  /** Slot cuối — IconButton / Badge / giá… */
  trailing?: ReactNode;
  selected?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  className?: string;
  dataId?: string;
};

/**
 * List Item — List-Item: pad 12/24, gap 16, Interactive-Background bo 12.
 * State: Default (Neutral/Flat) · Hover (Neutral/Flat/Hover) · Selected (Background/Active/Accent/Subtle).
 * Animation: nền hover/selected chuyển 200ms, nhấn co 0.98, trailing trượt 2px khi hover.
 */
export function ListItem({ leading, title, subtitle, trailing, selected, disabled, onClick, className, dataId }: ListItemProps) {
  const interactive = !!onClick;
  const Tag = interactive ? 'button' : 'div';
  return (
    <Tag data-ds="ListItem"
      {...(interactive ? { type: 'button' as const, onClick, disabled, 'aria-pressed': selected } : {})}
      data-id={dataId}
      className={cn(
        'group/li relative flex w-full items-center gap-4 rounded-zen-md px-3 py-3 text-left sm:px-(--zen-space-inset_xl)',
        'transition-[background-color,transform] duration-(--transition-duration-zen-base) ease-zen-smooth',
        selected ? 'zen-bg-selected' : 'zen-bg-neutral_flat',
        interactive && !selected && 'hover:zen-bg-neutral_flat_hover active:zen-bg-neutral_flat_pressed',
        interactive && 'active:scale-[0.98] disabled:opacity-50',
        className,
      )}
    >
      {leading}
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="truncate text-zen-body_md font-zen-semibold zen-object-primary">{title}</span>
        {subtitle && <span className="truncate text-zen-body_sm zen-object-tertiary">{subtitle}</span>}
      </span>
      {trailing && (
        <span className="flex shrink-0 items-center gap-3 transition-transform duration-(--transition-duration-zen-base) ease-zen-smooth group-hover/li:translate-x-0.5">{trailing}</span>
      )}
    </Tag>
  );
}
