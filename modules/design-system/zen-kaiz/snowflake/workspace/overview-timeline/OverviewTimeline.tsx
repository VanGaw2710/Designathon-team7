'use client';

/**
 * DỰNG — Timeline (wireframe Frame 1): chip lọc tháng `Tất cả · Tháng 11 · Tháng 10 · …` sinh từ dữ liệu, mới nhất trước (D5)
 * → nhóm theo tháng → mỗi dòng: màn · trạng thái · link (khi xong) | 3 cột PRD · SAS · Note · nút Xem thêm.
 * Cột tài liệu (2026-11-22): chỉ icon, hover hiện tên file; không có tài liệu loại đó → dấu gạch.
 *   File .md trong repo → click mở drawer phải (DocDrawer) render nội dung, không chuyển trang.
 * Data do page (server) đọc từ modules/product/timeline.md rồi truyền xuống — client không tự đọc file.
 * `editable` (chỉ next dev — Phase 5): nút Thêm mục + nút sửa từng dòng → POST /api/timeline → router.refresh().
 */
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Badge } from '@zen/foundation/badge/Badge';
import { Button } from '@zen/foundation/button/Button';
import { Chip } from '@zen/foundation/chip/Chip';
import { Icon } from '@zen/foundation/icon/Icon';
import { IconButton } from '@zen/foundation/icon-button/IconButton';
import { Tooltip } from '@zen/foundation/tooltip/Tooltip';
import type { IconGlyph } from '@zen/foundation/icon/types';
import { IconAnnotationLine, IconChevronDownLine, IconClipboardLine, IconFileDocLine, IconPencilLine, IconPlusLine } from '@zen/foundation/icon/icons';
import type { Tone } from '@zen/lib/tones';
import { DocLink } from '@zen/snowflake/workspace/doc-link/DocLink';
import { TimelineItemDialog, type TimelineDraft } from '@zen/snowflake/workspace/timeline-item-dialog/TimelineItemDialog';
import { useDocDrawer } from '@zen/snowflake/workspace/doc-drawer/DocDrawer';
import { isExternal, monthLabel } from '@/lib/format';
import { isRepoMarkdown } from '@/lib/store/doc-path';
import type { TimelineStatus } from '@/lib/store/project';

export type TimelineRow = {
  /** Vị trí trong timeline.md — dùng khi sửa / xoá */
  index: number;
  month: string;
  screen: string;
  status: TimelineStatus;
  link: string;
  docs: { id: string; title: string; href: string; type: string }[];
};

export type OverviewTimelineProps = {
  items: TimelineRow[];
  /** Bật ghi file (chỉ next dev) */
  editable?: boolean;
  /** Tài liệu để chọn trong hộp thoại (library.md) */
  docOptions?: { id: string; title: string }[];
  /** Số dòng hiện trước khi bấm Xem thêm (mỗi lần bấm thêm chừng ấy) */
  pageSize?: number;
  dataId?: string;
};

const STATUS: Record<TimelineStatus, { label: string; tone: Tone }> = {
  todo: { label: 'Chưa làm', tone: 'neutral' },
  doing: { label: 'Đang làm', tone: 'blue' },
  review: { label: 'Chờ duyệt', tone: 'orange' },
  done: { label: 'Xong', tone: 'green' },
};

const ALL = 'all';
/** 3 cột tài liệu cuối — theo `type` trong library.md */
const DOC_COLS: { type: string; label: string; icon: IconGlyph }[] = [
  { type: 'PRD', label: 'PRD', icon: IconFileDocLine },
  { type: 'SAS', label: 'SAS', icon: IconClipboardLine },
  { type: 'Note', label: 'Note', icon: IconAnnotationLine },
];
// Map tĩnh (Tailwind không sinh class ghép động)
const COLS = 'grid-cols-[minmax(0,3fr)_minmax(0,1fr)_minmax(0,1fr)_repeat(3,minmax(0,0.6fr))]';
const COLS_EDIT = 'grid-cols-[minmax(0,3fr)_minmax(0,1fr)_minmax(0,1fr)_repeat(3,minmax(0,0.6fr))_auto]';

/** Tên file hiện khi hover: đường dẫn → tên file · URL ngoài → tiêu đề tài liệu */
const fileName = (d: { title: string; href: string }) => (d.href && !isExternal(d.href) ? d.href.split('/').pop() || d.title : d.title);

const DOC_ICON = 'inline-flex size-(--size-zen-button_xs) items-center justify-center rounded-zen-control_xs';

function DocIcon({ doc, icon, dataId }: { doc: TimelineRow['docs'][number]; icon: IconGlyph; dataId: string }) {
  const drawer = useDocDrawer();
  const name = fileName(doc);
  const glyph = <Icon glyph={icon} size={20} />;
  const link = `${DOC_ICON} zen-object-secondary transition-colors duration-(--transition-duration-zen-fast) ease-zen-standard hover:zen-bg-neutral_flat_hover hover:zen-object-primary`;
  return (
    <Tooltip content={name} side="top" dataId={`${dataId}-tooltip`}>
      {isRepoMarkdown(doc.href) ? (
        <button type="button" data-id={dataId} aria-label={`Xem ${name}`} onClick={() => drawer.open(doc.id, doc.title)} className={link}>
          {glyph}
        </button>
      ) : isExternal(doc.href) ? (
        <a data-id={dataId} href={doc.href} target="_blank" rel="noreferrer" aria-label={name} className={link}>
          {glyph}
        </a>
      ) : doc.href.startsWith('/') ? (
        <Link data-id={dataId} href={doc.href} aria-label={name} className={link}>
          {glyph}
        </Link>
      ) : (
        // Đường dẫn trong repo — chưa có trang xem (như DocLink): chỉ icon + tên file khi hover
        <span data-id={dataId} role="img" aria-label={name} tabIndex={0} className={`${DOC_ICON} zen-object-secondary`}>
          {glyph}
        </span>
      )}
    </Tooltip>
  );
}

const STATUS_OPTIONS = (Object.keys(STATUS) as TimelineStatus[]).map((v) => ({ value: v, label: STATUS[v].label }));

async function post(body: object) {
  const res = await fetch('/api/timeline', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const out = (await res.json().catch(() => ({}))) as { error?: string };
  if (!res.ok) throw new Error(out.error ?? `Lỗi ${res.status}`);
}

export function OverviewTimeline({ items, editable = false, docOptions = [], pageSize = 6, dataId = 'overview-timeline' }: OverviewTimelineProps) {
  const router = useRouter();
  const [filter, setFilter] = useState(ALL);
  const [limit, setLimit] = useState(pageSize);
  // undefined = đóng · null = thêm mới · row = sửa
  const [editing, setEditing] = useState<TimelineRow | null | undefined>(undefined);
  const initial = useMemo<TimelineDraft | null>(
    () => (editing ? { month: editing.month, screen: editing.screen, status: editing.status, link: editing.link, docs: editing.docs.map((d) => d.id) } : null),
    [editing],
  );
  const done = () => {
    setEditing(undefined);
    router.refresh();
  };
  const submit = async (d: TimelineDraft) => {
    if (editing) await post({ action: 'update', index: editing.index, screen: editing.screen, item: d });
    else await post({ action: 'add', item: d });
    done();
  };
  const remove = async () => {
    if (!editing) return;
    await post({ action: 'remove', index: editing.index, screen: editing.screen });
    done();
  };

  // Sắp ổn định: tháng mới nhất trước, trong tháng giữ thứ tự trong file
  const sorted = useMemo(
    () => items.map((it, i) => ({ it, i })).sort((a, b) => b.it.month.localeCompare(a.it.month) || a.i - b.i).map((x) => x.it),
    [items],
  );
  const months = useMemo(() => [...new Set(sorted.map((it) => it.month))], [sorted]);
  const newestYear = months[0]?.slice(0, 4) ?? '';

  const filtered = filter === ALL ? sorted : sorted.filter((it) => it.month === filter);
  const visible = filtered.slice(0, limit);
  const groups = months
    .map((m) => ({ month: m, rows: visible.filter((it) => it.month === m) }))
    .filter((g) => g.rows.length);

  const pick = (f: string) => {
    setFilter(f);
    setLimit(pageSize);
  };

  return (
    <section data-id={dataId} id="timeline" aria-labelledby={`${dataId}-title`} className="flex flex-col gap-4 ws-float p-(--zen-space-inset_xl)">
      <div className="flex items-center justify-between gap-4">
        <h2 id={`${dataId}-title`} data-id={`${dataId}-title`} className="text-zen-subheading font-zen-bold zen-object-primary">
          Timeline
        </h2>
        {editable && (
          <Button dataId={`${dataId}-add`} level="tertiary" size="sm" leadingIcon={IconPlusLine} onClick={() => setEditing(null)}>
            Thêm mục
          </Button>
        )}
      </div>

      <div data-id={`${dataId}-filter`} role="group" aria-label="Lọc theo tháng" className="flex flex-wrap gap-2">
        <Chip dataId={`${dataId}-filter-all`} size="sm" selected={filter === ALL} aria-pressed={filter === ALL} onClick={() => pick(ALL)}>
          Tất cả
        </Chip>
        {months.map((m) => (
          <Chip key={m} dataId={`${dataId}-filter-${m}`} size="sm" selected={filter === m} aria-pressed={filter === m} onClick={() => pick(m)}>
            {monthLabel(m, newestYear)}
          </Chip>
        ))}
      </div>

      {groups.length ? (
        <div data-id={`${dataId}-groups`} className="flex flex-col gap-4">
          <div data-id={`${dataId}-head`} className={`grid items-center gap-4 border-b pb-2 text-zen-body_sm font-zen-medium zen-object-tertiary ${editable ? COLS_EDIT : COLS}`}>
            <span>Màn</span>
            <span>Trạng thái</span>
            <span>Link</span>
            {DOC_COLS.map((c) => (
              <span key={c.type} data-id={`${dataId}-head-${c.type.toLowerCase()}`} className="text-center">
                {c.label}
              </span>
            ))}
            {editable && <span className="w-(--size-zen-button_xs)" aria-hidden />}
          </div>
          {groups.map((g) => (
            <div key={g.month} data-id={`${dataId}-group-${g.month}`} className="flex flex-col">
              <h3 data-id={`${dataId}-group-${g.month}-title`} className="pb-1 text-zen-body_sm font-zen-bold zen-object-tertiary">
                {monthLabel(g.month, newestYear)}
              </h3>
              <ul className="flex flex-col">
                {g.rows.map((r, i) => {
                  const rowId = `${dataId}-row-${g.month}-${i}`;
                  const s = STATUS[r.status];
                  return (
                    <li
                      key={r.index}
                      data-id={rowId}
                      className={`grid items-center gap-4 border-b py-2 last:border-b-0 ${editable ? COLS_EDIT : COLS}`}
                    >
                      <span data-id={`${rowId}-screen`} className="truncate text-zen-body_md zen-object-primary">
                        {r.screen}
                      </span>
                      <span className="flex">
                        <Badge dataId={`${rowId}-status`} tone={s.tone} size="sm" dot>
                          {s.label}
                        </Badge>
                      </span>
                      <span data-id={`${rowId}-link`} className="flex min-w-0">
                        {r.status === 'done' && r.link ? (
                          <DocLink href={r.link}>Xem màn</DocLink>
                        ) : (
                          <span className="text-zen-body_sm zen-object-tertiary">—</span>
                        )}
                      </span>
                      {DOC_COLS.map((c) => {
                        const list = r.docs.filter((d) => d.type === c.type);
                        return (
                          <span key={c.type} data-id={`${rowId}-${c.type.toLowerCase()}`} className="flex min-w-0 flex-wrap justify-center gap-1">
                            {list.length ? (
                              list.map((d) => <DocIcon key={d.id} doc={d} icon={c.icon} dataId={`${rowId}-doc-${d.id}`} />)
                            ) : (
                              <span className="text-zen-body_sm zen-object-tertiary">—</span>
                            )}
                          </span>
                        );
                      })}
                      {editable && (
                        <IconButton dataId={`${rowId}-edit`} icon={IconPencilLine} label={`Sửa "${r.screen}"`} level="flat" size="xs" onClick={() => setEditing(r)} />
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      ) : (
        <p data-id={`${dataId}-empty`} className="text-zen-body_md zen-object-tertiary">
          Chưa có mục nào — thêm vào <code>modules/product/timeline.md</code>.
        </p>
      )}

      {filtered.length > limit && (
        <div className="flex justify-center">
          <Button dataId={`${dataId}-more`} level="flat" size="sm" trailingIcon={IconChevronDownLine} onClick={() => setLimit((l) => l + pageSize)}>
            Xem thêm ({filtered.length - limit})
          </Button>
        </div>
      )}

      {editable && (
        <TimelineItemDialog
          dataId={`${dataId}-dialog`}
          open={editing !== undefined}
          initial={initial}
          statusOptions={STATUS_OPTIONS}
          docOptions={docOptions}
          onClose={() => setEditing(undefined)}
          onSubmit={submit}
          onDelete={remove}
        />
      )}
    </section>
  );
}
