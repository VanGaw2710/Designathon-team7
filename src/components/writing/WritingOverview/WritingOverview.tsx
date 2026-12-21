/**
 * DỰNG — trang đích tab UX Writing (/writing): 2 lối vào việc chính (Sửa chữ · Tạo mới) · cây bộ luật (nền → domain → sub-domain)
 * · kết quả máy kiểm kho luật (uxw_check) · việc hay làm.
 */
import Link from 'next/link';
import { Badge } from '@zen/foundation/badge/Badge';
import { Icon } from '@zen/foundation/icon/Icon';
import { IconChevronRight01Line, IconMagicWand01Line, IconPlusLine } from '@zen/foundation/icon/icons';
import { cn } from '@zen/lib/cn';
import type { Problem } from '@/writing/core/parse';
import type { PackItem, WritingTree } from '@/writing/view';

export type WritingOverviewProps = {
  tree: WritingTree;
  check: { ok: boolean; errors: number; warnings: number; problems: Problem[] };
  dataId?: string;
};

const LEVEL = {
  error: { label: 'Lỗi', tone: 'red' },
  warn: { label: 'Cảnh báo', tone: 'orange' },
  info: { label: 'Ghi chú', tone: 'neutral' },
} as const;

const TASKS = [
  {
    task: 'Sửa 1 đoạn chữ theo luật',
    how: 'Sửa chữ → chọn domain → dán chữ → Sửa theo luật. Máy tự nhận từng câu thuộc sub-domain nào, AI viết lại, máy soát lại bản sửa và chỉ lỗi bản gốc kèm mã luật.',
  },
  {
    task: 'Bản sửa chưa đúng ý',
    how: 'Ngay dưới kết quả: ghi góp ý → Sửa lại theo góp ý. Góp ý đúng cho cả về sau → Ghi thành luật, AI viết nháp và đề xuất nơi ghi.',
  },
  { task: 'Thêm domain mới', how: 'Tạo mới → Domain mới → ghi tên và vài dòng mô tả → AI gợi ý trọn domain kèm sub-domain → bỏ tick phần không hợp → Lưu.' },
  { task: 'Thêm 1 lĩnh vực cho domain', how: 'Tạo mới → Sub-domain mới → chọn domain, ghi tên (hoặc để trống cho AI đề xuất).' },
  { task: 'Bộ luật 1 phần còn mỏng', how: 'Mở phần đó ở cột trái → AI gợi ý thêm luật. Cần luật có nguồn kiểm được (đối thủ, pháp lý) → mở trang domain → Research.' },
  { task: 'Duyệt luật đề xuất', how: 'Mở bộ luật ở cột trái → tick luật → Duyệt.' },
];

const START = [
  {
    key: 'fix',
    href: '/writing/lint',
    icon: IconMagicWand01Line,
    title: 'Sửa chữ theo luật',
    desc: 'Dán chữ, AI viết lại theo bộ luật, máy soát lại và chỉ từng lỗi của bản gốc kèm mã luật. Góp ý để sửa lại hoặc ghi thành luật mới.',
  },
  {
    // data-id giữ tên cũ "onboard" để ghi chú QC cũ không mất neo
    key: 'onboard',
    href: '/writing/create',
    icon: IconPlusLine,
    title: 'Tạo mới',
    desc: 'Domain mới, sub-domain mới, hoặc thêm luật cho phần đang có. Ghi vài dòng, AI dựng sẵn luật để tick chọn.',
  },
] as const;

export function WritingOverview({ tree, check, dataId = 'writing-overview' }: WritingOverviewProps) {
  const packs: PackItem[] = [tree.base, ...tree.domains.flatMap((d) => [d, ...d.subs])];
  const sum = (f: (p: PackItem) => number) => packs.reduce((n, p) => n + f(p), 0);
  const key = (p: PackItem) => `${dataId}-pack-${p.scope.replace(/\//g, '-')}`;

  return (
    <main data-id={`${dataId}-scroll`} className="ws-float min-w-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-8 pt-6 pb-16">
        <header data-id={`${dataId}-header`} className="flex flex-col gap-2">
          <h2 data-id={`${dataId}-title`} className="text-zen-heading_1 font-zen-bold zen-object-primary">
            UX Writing
          </h2>
          <p className="text-zen-body_lg zen-object-secondary">
            Bộ luật viết xếp 3 tầng: luật nền áp cho mọi domain, mỗi domain có luật nền riêng, mỗi sub-domain có luật cho lĩnh vực của nó. Tầng dưới chỉ ghi phần khác
            hoặc thêm, nên cần tối ưu chỗ nào thì sửa đúng file đó.
          </p>
          <p data-id={`${dataId}-stats`} className="font-mono text-zen-body_sm zen-object-tertiary">
            {tree.domains.length} domain · {packs.filter((p) => p.tier === 'sub').length} sub-domain · {sum((p) => p.rules)} luật · {sum((p) => p.proposed)} chưa duyệt ·{' '}
            {sum((p) => p.glossary)} thuật ngữ
          </p>
        </header>

        <section data-id={`${dataId}-start`} className="grid grid-cols-2 gap-4">
          {START.map((s) => (
            <Link
              key={s.key}
              data-id={`${dataId}-start-${s.key}`}
              href={s.href}
              className="pressable flex items-start gap-3 rounded-zen-xl zen-bg-layer-2 p-4 ring-1 ring-(color:--zen-border-color-neutral_pale) ring-inset transition-colors duration-(--transition-duration-zen-fast) ease-zen-standard hover:zen-bg-neutral_flat_hover"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-zen-lg zen-bg-brand-primary_subtle zen-object-brand-primary">
                <Icon glyph={s.icon} size={20} />
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="text-zen-heading_4 font-zen-bold zen-object-primary">{s.title}</span>
                <span className="text-zen-body_md zen-object-secondary">{s.desc}</span>
              </span>
              <Icon glyph={IconChevronRight01Line} size={16} className="mt-1 shrink-0 zen-object-tertiary" />
            </Link>
          ))}
        </section>

        <section data-id={`${dataId}-packs`} className="flex flex-col gap-3">
          <h3 className="text-zen-heading_3 font-zen-bold zen-object-primary">Bộ luật</h3>
          <ul className="flex flex-col overflow-hidden rounded-zen-xl zen-bg-layer-2 ring-1 ring-(color:--zen-border-color-neutral_pale) ring-inset">
            {packs.map((p) => (
              <li key={p.scope} className="border-b zen-border-neutral_pale last:border-b-0">
                <Link
                  data-id={key(p)}
                  href={p.href}
                  className={cn(
                    'flex items-center gap-4 px-4 py-3 transition-colors duration-(--transition-duration-zen-fast) ease-zen-standard hover:zen-bg-neutral_flat_hover',
                    p.tier === 'sub' && 'pl-10',
                  )}
                >
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="truncate text-zen-body_md font-zen-medium zen-object-primary">
                      {p.tier === 'base' ? 'Luật nền' : p.name}
                      <span className="pl-2 font-mono text-zen-body_sm font-zen-regular zen-object-tertiary">{p.scope}</span>
                    </span>
                    <span className="truncate text-zen-body_sm zen-object-tertiary" title={p.about || undefined}>
                      {p.tier === 'base' ? 'Mọi domain nhận' : p.about}
                    </span>
                  </div>
                  <span className="shrink-0 font-mono text-zen-body_sm zen-object-secondary">
                    {p.rules} luật · {p.glossary} thuật ngữ
                  </span>
                  <span className="flex w-28 shrink-0 justify-end gap-1">
                    {p.proposed > 0 && (
                      <Badge dataId={`${key(p)}-proposed`} tone="orange" size="xs">
                        {p.proposed} chưa duyệt
                      </Badge>
                    )}
                  </span>
                  <Icon glyph={IconChevronRight01Line} size={16} className="shrink-0 zen-object-tertiary" />
                </Link>
              </li>
            ))}
          </ul>
          {!tree.domains.length && (
            <p data-id={`${dataId}-no-product`} className="text-zen-body_sm zen-object-tertiary">
              Chưa có domain nào. Bấm Tạo mới ở trên để dựng domain đầu tiên.
            </p>
          )}
        </section>

        <section data-id={`${dataId}-check`} className="flex flex-col gap-3">
          <header className="flex items-center gap-3">
            <h3 className="text-zen-heading_3 font-zen-bold zen-object-primary">Máy kiểm kho luật</h3>
            <Badge dataId={`${dataId}-check-status`} tone={check.ok ? (check.warnings ? 'orange' : 'green') : 'red'} size="sm">
              {check.ok ? (check.warnings ? `Đạt · ${check.warnings} cảnh báo` : 'Đạt') : `${check.errors} lỗi`}
            </Badge>
          </header>
          <p className="text-zen-body_md zen-object-secondary">
            Kết quả uxw_check lúc mở trang: khuôn file, mã luật trùng, ví dụ Đúng / Sai qua soát, luật vướng nhau, bản gộp còn mới.
          </p>
          {check.problems.length > 0 && (
            <ul data-id={`${dataId}-check-list`} className="flex flex-col gap-1 rounded-zen-xl zen-bg-layer-2 p-3 ring-1 ring-(color:--zen-border-color-neutral_pale) ring-inset">
              {check.problems.map((x, i) => (
                <li key={i} className="flex items-baseline gap-3 py-1">
                  <Badge dataId={`${dataId}-check-${i}-level`} tone={LEVEL[x.level].tone} size="xs">
                    {LEVEL[x.level].label}
                  </Badge>
                  <span className="min-w-0 flex-1 text-zen-body_md zen-object-primary">
                    <span className="font-mono text-zen-body_sm zen-object-tertiary">
                      {x.file}
                      {x.line ? `:${x.line}` : ''}
                    </span>{' '}
                    {x.message}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section data-id={`${dataId}-tasks`} className="flex flex-col gap-3">
          <h3 className="text-zen-heading_3 font-zen-bold zen-object-primary">Việc hay làm</h3>
          <ul className="flex flex-col overflow-hidden rounded-zen-xl zen-bg-layer-2 ring-1 ring-(color:--zen-border-color-neutral_pale) ring-inset">
            {TASKS.map((t, i) => (
              <li
                key={t.task}
                data-id={`${dataId}-task-${i}`}
                className={cn('flex gap-4 px-4 py-3', i < TASKS.length - 1 && 'border-b zen-border-neutral_pale')}
              >
                <span className="w-64 shrink-0 text-zen-body_md font-zen-medium zen-object-primary">{t.task}</span>
                <span className="min-w-0 flex-1 text-zen-body_md zen-object-secondary">{t.how}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
