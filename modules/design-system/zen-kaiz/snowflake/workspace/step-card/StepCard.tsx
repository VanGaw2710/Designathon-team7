/**
 * DỰNG — thẻ "Mô tả bước" nổi cạnh khung màn ở Flow viewer (plan-flow-graph G2, 2026-12-15 — mẫu thẻ "Mô tả luồng" trong V-Lab của thầy, AID1 2026-12-09).
 * Đầu thẻ: `Mô tả bước · <Luồng>` + bộ đếm `n / tổng` (trong luồng — Q3) · tiêu đề màn · `desc`.
 * 3 khúc từ đồ thị luồng (src/lib/flow-graph.ts):
 *   Bước trước  — mọi màn có đường trỏ vào (kể cả luồng khác)
 *   Chọn nhánh  — điểm rẽ dẫn tới màn: câu hỏi `branch` + các hướng, hướng đang xem tô brand + nhãn "Đang xem"
 *   Bước sau    — đường đi ra, có `@chỗ bấm` thì kèm số (khớp chấm số trên màn — G3). Rê dòng có số → `onSpotHover` (FlowViewer nháy element);
 *                 chỗ bấm không tìm thấy trên màn (`missing` — màn URL ngoài, data-id chưa gắn) → số xám + "chưa gắn chỗ bấm";
 *                 đã từng thấy rồi mất (`left` — khách rời màn trong prototype) → "đã rời màn" + nút Chạy lại
 * Yêu cầu (QC 2026-12-20 đợt 9 #9): mã `req` của màn (flow.md) → nút mã, bấm mở tài liệu (`onReq`, drawer cuộn tới mục có mã) — không chép AC vào thẻ.
 * Chân: "Tắt mô tả" · Trước (bước trước đầu tiên) · Tiếp (bước sau đầu tiên — Q2). Phím ← → vẫn đi theo thứ tự cây (FlowPanel).
 * Không scale theo zoom (như panel Ghi chú). Chỉ bố cục + link — FlowViewer đặt vị trí, bật / tắt.
 */
import Link from 'next/link';
import { Button } from '@zen/foundation/button/Button';
import { Icon } from '@zen/foundation/icon/Icon';
import { IconArrowLeftLine, IconArrowRightLine, IconGitBranch01Line } from '@zen/foundation/icon/icons';
import { cn } from '@zen/lib/cn';
import { spotNumbers, type StepGraph, type StepRef } from '@/lib/flow-graph';

export type StepCardProps = {
  flowId: string;
  flowTitle: string;
  stateId: string;
  title: string;
  desc: string;
  /** Số màn trong luồng (từ 1) · tổng số màn của luồng */
  no: number;
  total: number;
  graph: StepGraph;
  /** Mã yêu cầu của bước (flow.md `req`) — rỗng = ẩn khúc Yêu cầu */
  req?: string[];
  /** Tên tài liệu chứa các mã (ghi ở tiêu đề khúc) */
  reqDoc?: string;
  /** Bấm 1 mã → mở tài liệu tới mục đó. Không truyền = mã hiện chữ, không bấm được */
  onReq?: (code: string) => void;
  onClose: () => void;
  /** Rê vào / ra dòng "Bước sau" có số → số chấm · null (G3) */
  onSpotHover?: (n: number | null) => void;
  /** Data-id chỗ bấm không có trên màn — dòng đó ghi "chưa gắn chỗ bấm" (G3) */
  missing?: string[];
  /** Chỗ bấm trong `missing` đã từng hiện trên màn — khách đã rời màn trong prototype → báo "đã rời màn" + nút Chạy lại (QC 2026-12-20 đợt 7 #2) */
  left?: string[];
  /** Nạp lại prototype từ đầu màn (như nút Chạy lại / phím R) */
  onRerun?: () => void;
  dataId?: string;
};

const item =
  'flex w-full min-w-0 items-start gap-2 rounded-zen-sm border zen-border-neutral_pale px-3 py-2 text-left text-zen-body_sm transition-colors duration-(--transition-duration-zen-fast) ease-zen-standard';
const itemIdle = 'zen-object-brand-primary hover:zen-bg-neutral_flat_hover';
const itemCurrent = 'zen-border-brand-primary zen-bg-brand-primary_subtle zen-object-primary';

/** Tên hiển thị của 1 màn: nhãn cạnh (nếu có) — màn ở luồng khác thì thêm tên luồng phía trước */
function refText(r: StepRef, from: string, useLabel: boolean) {
  const main = useLabel && r.label ? r.label : r.title;
  return r.flow === from ? main : `${r.flowTitle} · ${main}`;
}

function Section({ title, children, dataId }: { title: React.ReactNode; children: React.ReactNode; dataId: string }) {
  return (
    <section data-id={dataId} className="flex flex-col gap-1.5 border-t px-4 py-3">
      <h3 className="text-zen-body_sm font-zen-medium zen-object-tertiary">{title}</h3>
      <ul className="flex flex-col gap-1">{children}</ul>
    </section>
  );
}

export function StepCard({ flowId, flowTitle, stateId, title, desc, no, total, graph, req = [], reqDoc, onReq, onClose, onSpotHover, missing = [], left = [], onRerun, dataId = 'flow-step' }: StepCardProps) {
  const { prev, next, branch } = graph;
  const here = `/flow/${flowId}/${stateId}`;
  /* Số trên "Bước sau" chỉ cho đường có @chỗ bấm — FlowViewer vẽ chấm cùng số trên màn */
  const spots = spotNumbers(next);

  return (
    <aside data-id={dataId} aria-label="Mô tả bước" className="ws-float relative z-10 flex w-90 shrink-0 flex-col overflow-hidden">
      <header data-id={`${dataId}-header`} className="flex flex-col gap-1 px-4 pb-3 pt-3">
        <div className="flex items-center gap-2 text-zen-body_sm">
          <span className="min-w-0 flex-1 truncate font-zen-medium zen-object-brand-primary">Mô tả bước · {flowTitle}</span>
          <span data-id={`${dataId}-count`} className="shrink-0 tabular-nums zen-object-tertiary">
            {no} / {total}
          </span>
        </div>
        <h2 data-id={`${dataId}-title`} className="text-zen-body_lg font-zen-bold zen-object-primary">
          {title}
        </h2>
        {desc ? (
          <p data-id={`${dataId}-desc`} className="text-zen-body_sm zen-object-secondary">
            {desc}
          </p>
        ) : (
          <p data-id={`${dataId}-desc-empty`} className="text-zen-body_sm zen-object-tertiary">
            Chưa có mô tả — thêm <code className="font-mono">desc</code> cho màn này trong flow.md
          </p>
        )}
      </header>

      <div data-id={`${dataId}-body`} className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        {req.length > 0 && (
          <section data-id={`${dataId}-req`} className="flex flex-col gap-1.5 border-t px-4 py-3">
            <h3 className="text-zen-body_sm font-zen-medium zen-object-tertiary">Yêu cầu{reqDoc ? ` · ${reqDoc}` : ''}</h3>
            <div className="flex flex-wrap gap-1">
              {req.map((code) =>
                onReq ? (
                  <button
                    key={code}
                    type="button"
                    data-id={`${dataId}-req-item`}
                    title={`Mở ${reqDoc ?? 'tài liệu'} tới ${code}`}
                    onClick={() => onReq(code)}
                    className={cn('cursor-pointer rounded-zen-sm border zen-border-neutral_pale px-2 py-1 text-zen-body_sm tabular-nums transition-colors duration-(--transition-duration-zen-fast) ease-zen-standard', itemIdle)}
                  >
                    {code}
                  </button>
                ) : (
                  <span key={code} data-id={`${dataId}-req-item`} className="rounded-zen-sm border zen-border-neutral_pale px-2 py-1 text-zen-body_sm tabular-nums zen-object-secondary">
                    {code}
                  </span>
                ),
              )}
            </div>
          </section>
        )}
        {prev.length > 0 && (
          <Section title="Bước trước" dataId={`${dataId}-prev`}>
            {prev.map((r) => (
              <li key={r.href}>
                <Link data-id={`${dataId}-prev-item`} href={r.href} title={r.title} className={cn(item, itemIdle)}>
                  <span className="min-w-0 flex-1">{refText(r, flowId, false)}</span>
                </Link>
              </li>
            ))}
          </Section>
        )}

        {branch && (
          <Section
            dataId={`${dataId}-branch`}
            title={
              <span className="flex items-center gap-1">
                <Icon glyph={IconGitBranch01Line} size={16} />
                Chọn nhánh{branch.question ? ` · ${branch.question}` : ''}
              </span>
            }
          >
            {branch.options.map((r) => {
              const current = r.href === here;
              return (
                <li key={r.href}>
                  <Link data-id={`${dataId}-branch-item`} href={r.href} title={r.title} aria-current={current ? 'step' : undefined} className={cn(item, current ? itemCurrent : itemIdle)}>
                    {current && <span className="shrink-0 zen-object-tertiary">Đang xem</span>}
                    <span className={cn('min-w-0 flex-1', current && 'font-zen-medium')}>{refText(r, flowId, true)}</span>
                  </Link>
                </li>
              );
            })}
          </Section>
        )}

        {next.length > 0 && (
          <Section title="Bước sau" dataId={`${dataId}-next`}>
            {next.map((r, i) => {
              const lost = spots[i] > 0 && missing.includes(r.hotspot);
              const gone = lost && left.includes(r.hotspot);
              const hover = spots[i] > 0 && !lost ? onSpotHover : undefined;
              return (
                <li key={r.href}>
                  <Link
                    data-id={`${dataId}-next-item`}
                    href={r.href}
                    title={r.title}
                    className={cn(item, itemIdle)}
                    onMouseEnter={hover && (() => hover(spots[i]))}
                    onMouseLeave={hover && (() => hover(null))}
                    onFocus={hover && (() => hover(spots[i]))}
                    onBlur={hover && (() => hover(null))}
                  >
                    {spots[i] > 0 && (
                      <span
                        data-id={`${dataId}-next-spot`}
                        className={cn(
                          'mt-px flex size-5 shrink-0 items-center justify-center rounded-zen-pill text-zen-caption font-zen-bold tabular-nums',
                          lost ? 'zen-bg-neutral_pale zen-object-tertiary' : 'zen-bg-brand-primary zen-object-onbrand',
                        )}
                      >
                        {spots[i]}
                      </span>
                    )}
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span>{refText(r, flowId, true)}</span>
                      {lost && !gone && (
                        <span data-id={`${dataId}-next-lost`} className="text-zen-caption zen-object-tertiary" title={`Không thấy data-id="${r.hotspot}" trên màn này`}>
                          chưa gắn chỗ bấm · @{r.hotspot}
                        </span>
                      )}
                      {gone && (
                        <span data-id={`${dataId}-next-gone`} className="text-zen-caption zen-object-tertiary">
                          Prototype đã rời màn này — chạy lại để thấy chỗ bấm
                        </span>
                      )}
                    </span>
                  </Link>
                  {/* 1 nút Chạy lại cho cả nhóm — chỉ ở dòng «đã rời màn» đầu tiên */}
                  {gone && onRerun && next.findIndex((x, k) => spots[k] > 0 && left.includes(x.hotspot)) === i && (
                    <Button dataId={`${dataId}-next-rerun`} size="xs" level="secondary" className="mt-1 ml-9" onClick={onRerun}>
                      Chạy lại (R)
                    </Button>
                  )}
                </li>
              );
            })}
          </Section>
        )}
      </div>

      <footer data-id={`${dataId}-footer`} className="flex items-center gap-2 border-t px-4 py-3">
        <button type="button" data-id={`${dataId}-close`} onClick={onClose} className="mr-auto text-zen-body_sm zen-object-tertiary hover:zen-object-primary">
          Tắt mô tả
        </button>
        {prev[0] ? (
          <Link data-id={`${dataId}-prev-btn`} href={prev[0].href} tabIndex={-1}>
            <Button size="sm" level="secondary" leadingIcon={IconArrowLeftLine}>
              Trước
            </Button>
          </Link>
        ) : (
          <Button dataId={`${dataId}-prev-btn`} size="sm" level="secondary" leadingIcon={IconArrowLeftLine} disabled>
            Trước
          </Button>
        )}
        {next[0] ? (
          // QC 2026-12-20 đợt 7 #1: nút Tiếp màu xanh brand (level accent) — trước primary đen
          <Link data-id={`${dataId}-next-btn`} href={next[0].href} tabIndex={-1}>
            <Button size="sm" level="accent" trailingIcon={IconArrowRightLine}>
              Tiếp
            </Button>
          </Link>
        ) : (
          <Button dataId={`${dataId}-next-btn`} size="sm" level="accent" trailingIcon={IconArrowRightLine} disabled>
            Tiếp
          </Button>
        )}
      </footer>
    </aside>
  );
}
