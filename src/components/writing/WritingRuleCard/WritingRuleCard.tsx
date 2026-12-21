/**
 * DỰNG — thẻ 1 luật UX writing: mức · vì sao · Đúng / Sai · lệnh soát máy. Dùng chung cho trang bộ luật (luật đã ghi, có mã) và màn Tạo mới (luật AI gợi ý, chưa có mã).
 * `pick` có giá trị = hiện ô tick (duyệt luật · chọn luật để lưu).
 */
import type { ReactNode } from 'react';
import { Badge } from '@zen/foundation/badge/Badge';
import { Checkbox } from '@zen/foundation/checkbox/Checkbox';
import { cn } from '@zen/lib/cn';

export type WritingRuleCardProps = {
  rule: { id?: string; title: string; level: string; applies: string[] | 'all'; why: string; good: string[]; bad: string[]; checks: string[] };
  /** mã loại chữ → tên đọc được */
  typeName: Record<string, string>;
  /** on = tick sẵn (màn Tạo mới): bỏ tick thì thẻ mờ đi · không có = chưa tick (duyệt luật): tick thì thẻ nổi viền */
  pick?: { checked: boolean; onChange: () => void; label: string; on?: boolean };
  /** nhãn thêm cạnh mức (trạng thái duyệt, bộ chứa luật…) */
  badges?: ReactNode;
  /** dòng cuối thẻ (nguồn, file, ghi chú của máy) */
  footer?: ReactNode;
  dataId: string;
};

export function WritingRuleCard({ rule: r, typeName, pick, badges, footer, dataId }: WritingRuleCardProps) {
  const line = (label: string, items: string[], tone: string) =>
    items.length > 0 && (
      <div className="flex gap-3">
        <span className={cn('w-16 shrink-0 text-zen-body_sm font-zen-medium', tone)}>{label}</span>
        <ul className="flex min-w-0 flex-1 flex-col gap-0.5">
          {items.map((x, i) => (
            <li key={i} className="text-zen-body_md zen-object-primary">
              {x}
            </li>
          ))}
        </ul>
      </div>
    );
  return (
    <li
      id={r.id}
      data-id={dataId}
      className={cn(
        'flex scroll-mt-4 items-start gap-3 rounded-zen-xl zen-bg-layer-2 p-4 ring-1 ring-inset',
        pick?.checked && !pick.on ? 'ring-(color:--zen-border-color-brand-primary)' : 'ring-(color:--zen-border-color-neutral_pale)',
      )}
    >
      {pick && <Checkbox dataId={`${dataId}-pick`} aria-label={pick.label} checked={pick.checked} onChange={pick.onChange} />}
      <div className={cn('flex min-w-0 flex-1 flex-col gap-2 transition-opacity duration-(--transition-duration-zen-fast) ease-zen-standard', pick?.on && !pick.checked && 'opacity-50')}>
        <div className="flex flex-wrap items-center gap-2">
          {r.id && <span className="font-mono text-zen-body_md font-zen-medium zen-object-primary">{r.id}</span>}
          <span className="text-zen-body_md font-zen-medium zen-object-primary">{r.title}</span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge dataId={`${dataId}-level`} tone={r.level === 'PHẢI' ? 'red' : 'blue'} size="xs">
            {r.level}
          </Badge>
          {badges}
          <span className="text-zen-body_sm zen-object-tertiary">
            Áp cho: {r.applies === 'all' ? 'mọi loại chữ' : r.applies.map((k) => typeName[k] ?? k).join(' · ')}
          </span>
        </div>
        {r.why && <p className="text-zen-body_md zen-object-secondary">{r.why}</p>}
        {line('Đúng', r.good, 'zen-object-success')}
        {line('Sai', r.bad, 'zen-object-error')}
        {r.checks.length > 0 && (
          <div className="flex gap-3">
            <span className="w-16 shrink-0 text-zen-body_sm font-zen-medium zen-object-tertiary">Soát máy</span>
            <span className="min-w-0 flex-1 font-mono text-zen-body_sm break-words zen-object-secondary">{r.checks.join(' · ')}</span>
          </div>
        )}
        {footer}
      </div>
    </li>
  );
}
