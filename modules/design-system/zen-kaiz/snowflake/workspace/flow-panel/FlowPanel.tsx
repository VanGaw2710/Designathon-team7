'use client';

/**
 * DỰNG — thân side panel tab Flow viewer. v3 (2026-11-29, D13 — mẫu /flow của thầy):
 *   Cây 3 tầng có kẻ dọc nối cấp: NHÓM (chữ hoa nhỏ, đếm flow — field `group` của flow.md; flow không nhóm nằm thẳng tầng 1)
 *   → Flow (tên đậm, đếm màn) → Màn (badge số đánh lại từ 1 trong từng flow + tên; "Tổng quan" = mục đầu, badge icon).
 *   Nhóm màn trong flow (tiêu đề trước " · ") giữ tiêu đề nhóm con như v2. Màn đang xem: nền brand nhạt + badge tô đặc brand.
 *   ZEN FREE không có Tree / Sidebar nav → dựng ở đây theo token ZEN. Không dùng Accordion ZEN: cây cần mở / đóng ĐIỀU KHIỂN được
 *   (← → sang flow kề thì tự mở flow đó, không dựng lại cây) — Accordion ZEN chỉ có defaultOpen.
 *   Ô tìm "Tìm nhóm, flow, màn" (bỏ dấu; khớp tên nhóm → cả nhóm, khớp flow → cả flow) · phím `/` focus ô tìm (PanelSearch).
 *   Phím ← / → = mục trước / sau theo đúng thứ tự cây (Tổng quan → màn 1…n → flow kề) — bỏ qua khi đang gõ / dialog mở / kèm phím bổ trợ;
 *   FlowViewer chuyển phím từ trong iframe prototype ra qua sự kiện FLOW_NAV_EVENT. Chân panel: keycap ← → (FlowPanelFooter).
 * Nằm ở flow/layout.tsx (v2, 2026-11-23) — đổi màn không dựng lại (giữ cuộn, nhánh đang mở). Màn đang chọn đọc theo URL.
 * Mục vừa bấm hiện chấm shimmer (LinkPending, 2026-11-24) tới khi màn mới tải xong.
 * G4 plan-flow-graph (2026-12-15, mẫu cây V-Lab của thầy): màn rẽ ≥ 2 hướng có đếm icon nhánh + số ở cuối dòng; câu hỏi `branch`
 *   in nghiêng ngay dưới màn đó (phía trên các màn con). Ô tìm tìm cả mô tả bước (`desc`). Thứ tự cây giữ nguyên → ← → không đổi.
 */
import { Fragment, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Badge } from '@zen/foundation/badge/Badge';
import { Icon } from '@zen/foundation/icon/Icon';
import { IconArrowLeftLine, IconArrowRightLine, IconChevronRight01Line, IconGitBranch01Line, IconGrid01Line } from '@zen/foundation/icon/icons';
import { cn } from '@zen/lib/cn';
import { Keycap } from '@zen/snowflake/workspace/keycap/Keycap';
import { LinkPending } from '@zen/snowflake/workspace/link-pending/LinkPending';
import { PanelSearch } from '@zen/snowflake/workspace/panel-search/PanelSearch';
import { matchQuery } from '@/lib/format';
import { STEP_CARD_OPEN_EVENT, writePrefs } from '@/lib/workspace-prefs';
import { isTypingTarget, plainKey } from '@/lib/keys';
import { FLOW_NAV_EVENT, flowPath, groupSlug, navGroups, navSequence, type NavFlow } from '@/lib/flow-nav';

export type FlowPanelProps = {
  flows: NavFlow[];
  dataId?: string;
};

const rowBase = 'flex w-full min-w-0 items-center gap-2 rounded-zen-sm px-2 py-1.5 text-left transition-colors duration-(--transition-duration-zen-fast) ease-zen-standard';
const rowIdle = 'zen-object-secondary hover:zen-bg-neutral_flat_hover hover:zen-object-primary';
const rowActive = 'zen-bg-brand-primary_subtle font-zen-medium zen-object-primary';
const countClass = 'ml-auto shrink-0 text-zen-body_sm font-zen-regular tabular-nums zen-object-tertiary';

/** Mở / đóng 1 nhánh — chiều cao 0fr → 1fr, nhanh, không nảy (ui.md › ngoại lệ workspace) */
function Branch({ open, children, dataId }: { open: boolean; children: ReactNode; dataId: string }) {
  return (
    <div className={cn('grid transition-[grid-template-rows] duration-(--transition-duration-zen-fast) ease-zen-standard', open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')} inert={!open}>
      <ul data-id={dataId} className="ml-3 flex min-h-0 flex-col gap-0.5 overflow-hidden border-l pl-2">
        {children}
      </ul>
    </div>
  );
}

function Toggle({ open, onClick, children, dataId, title }: { open: boolean; onClick: () => void; children: ReactNode; dataId: string; title: string }) {
  return (
    <button type="button" data-id={dataId} aria-expanded={open} title={title} onClick={onClick} className={cn(rowBase, rowIdle)}>
      <Icon glyph={IconChevronRight01Line} size={16} className={cn('transition-transform duration-(--transition-duration-zen-fast) ease-zen-standard', open && 'rotate-90')} />
      {children}
    </button>
  );
}

export function FlowPanel({ flows, dataId = 'flow-panel' }: FlowPanelProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { flow: activeFlow, state: activeState } = flowPath(pathname);
  const navRef = useRef<HTMLElement>(null);

  const [q, setQ] = useState('');
  const searching = !!q.trim();
  const shown = useMemo(() => {
    const groups = navGroups(flows);
    if (!searching) return groups;
    return groups
      .map((g) =>
        g.name && matchQuery(g.name, q)
          ? g
          : {
              ...g,
              flows: g.flows
                .map((f) => (matchQuery(`${f.title} ${f.id}`, q) ? f : { ...f, overview: false, states: f.states.filter((s) => matchQuery(`${s.title} ${s.id} ${s.desc}`, q)) }))
                .filter((f) => f.states.length),
            },
      )
      .filter((g) => g.flows.length);
  }, [flows, q, searching]);
  const count = shown.reduce((n, g) => n + g.flows.reduce((m, f) => m + f.states.length, 0), 0);

  /* Nhánh đang mở: mặc định nhóm + flow đang xem; đổi màn sang flow khác (← →, link) → mở thêm nhánh đó, không đóng nhánh khác */
  const [open, setOpen] = useState<Set<string>>(() => new Set());
  const activeGroup = flows.find((f) => f.id === activeFlow)?.group ?? '';
  useEffect(() => {
    setOpen((prev) => {
      const keys = [`f:${activeFlow}`, ...(activeGroup ? [`g:${activeGroup}`] : [])];
      if (keys.every((k) => prev.has(k))) return prev;
      return new Set([...prev, ...keys]);
    });
  }, [activeFlow, activeGroup]);
  const isOpen = (key: string) => searching || open.has(key);
  const toggle = (key: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (!next.delete(key)) next.add(key);
      return next;
    });

  /* Phím ← / → — theo thứ tự cây (flows đã xếp theo nhóm ở flow-nav) */
  const seq = useMemo(() => navSequence(flows), [flows]);
  useEffect(() => {
    const go = (dir: -1 | 1) => {
      const cur = seq.indexOf(activeState ? `/flow/${activeFlow}/${activeState}` : `/flow/${activeFlow}`);
      const next = seq[cur < 0 ? 0 : cur + dir];
      if (next) router.push(next);
    };
    const onKey = (e: KeyboardEvent) => {
      if ((e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') || e.defaultPrevented || !plainKey(e) || isTypingTarget(e)) return;
      // Focus đang ở tay kéo đổi độ rộng panel (← → = đổi rộng) / nút trong tablist → để phần tử đó xử lý
      if ((e.target as Element | null)?.closest?.('[role="separator"], [role="tablist"], [role="slider"]')) return;
      e.preventDefault();
      go(e.key === 'ArrowLeft' ? -1 : 1);
    };
    const onForward = (e: Event) => go((e as CustomEvent<-1 | 1>).detail);
    window.addEventListener('keydown', onKey);
    window.addEventListener(FLOW_NAV_EVENT, onForward);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener(FLOW_NAV_EVENT, onForward);
    };
  }, [seq, activeFlow, activeState, router]);

  /* Mục đang xem luôn trong tầm nhìn (đổi màn bằng phím) */
  useEffect(() => {
    navRef.current?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'nearest' });
  }, [pathname]);

  const flowNode = (f: NavFlow) => {
    const key = `f:${f.id}`;
    const fOpen = isOpen(key);
    return (
      <li key={f.id} data-id={`${dataId}-flow-${f.id}`}>
        <Toggle open={fOpen} onClick={() => toggle(key)} dataId={`${dataId}-flow-${f.id}-toggle`} title={f.title}>
          <span data-id={`${dataId}-flow-${f.id}-title`} className="min-w-0 truncate text-zen-body_md font-zen-bold zen-object-primary">
            {f.title}
          </span>
          <span data-id={`${dataId}-flow-${f.id}-count`} className={countClass}>
            {f.states.length}
          </span>
        </Toggle>
        <Branch open={fOpen} dataId={`${dataId}-states-${f.id}`}>
          {f.overview && (
            <li>
              <StateLink
                dataId={`${dataId}-overview-${f.id}`}
                href={`/flow/${f.id}`}
                active={f.id === activeFlow && !activeState}
                badge={{ icon: IconGrid01Line }}
                label="Tổng quan"
              />
            </li>
          )}
          {f.states.map((s, i) => {
            const groupStart = s.group && f.states[i - 1]?.group !== s.group;
            return (
              <Fragment key={s.id}>
                {groupStart && (
                  <li data-id={`${dataId}-group-${f.id}-${s.id}`} title={s.group} className="truncate px-2 pb-0.5 pt-2 text-zen-body_sm font-zen-medium zen-object-tertiary">
                    {s.group}
                  </li>
                )}
                <li className={cn(s.group && 'pl-2')}>
                  <StateLink
                    dataId={`${dataId}-state-${f.id}-${s.id}`}
                    href={`/flow/${f.id}/${s.id}`}
                    active={f.id === activeFlow && s.id === activeState}
                    badge={{ no: s.no }}
                    label={s.label}
                    title={s.title}
                    forks={s.forks}
                  />
                  {/* QC 2026-12-20 đợt 5 #5: bỏ dòng mô tả nhánh in nghiêng dưới màn (`-branch-…`) — số nhánh đã có ở icon forks */}
                </li>
              </Fragment>
            );
          })}
        </Branch>
      </li>
    );
  };

  return (
    <>
      <PanelSearch dataId={`${dataId}-search`} value={q} onChange={setQ} placeholder="Tìm nhóm, flow, màn" count={count} />
      <nav ref={navRef} data-id={`${dataId}-nav`} aria-label="Danh sách flow" className="px-3 pb-3">
        <ul data-id={`${dataId}-flows`} className="flex flex-col gap-0.5">
          {shown.map((g) => {
            if (!g.name) return flowNode(g.flows[0]);
            const key = `g:${g.name}`;
            const gOpen = isOpen(key);
            return (
              <li key={key} data-id={`${dataId}-group-${groupSlug(g.name)}`}>
                <Toggle open={gOpen} onClick={() => toggle(key)} dataId={`${dataId}-group-${groupSlug(g.name)}-toggle`} title={g.name}>
                  <span className="min-w-0 truncate text-zen-caps_sm font-zen-bold uppercase tracking-wide zen-object-tertiary">{g.name}</span>
                  <span className={countClass}>{g.flows.length}</span>
                </Toggle>
                <Branch open={gOpen} dataId={`${dataId}-group-${groupSlug(g.name)}-flows`}>
                  {g.flows.map(flowNode)}
                </Branch>
              </li>
            );
          })}
        </ul>
        {searching && !count && (
          <p data-id={`${dataId}-empty`} className="px-2 py-3 text-zen-body_sm zen-object-tertiary">
            Không có nhóm, flow hay màn nào khớp.
          </p>
        )}
      </nav>
    </>
  );
}

function StateLink({ href, active, badge, label, title, forks = 0, dataId }: { href: string; active: boolean; badge: { no?: number; icon?: typeof IconGrid01Line }; label: string; title?: string; forks?: number; dataId: string }) {
  return (
    <Link data-id={dataId} href={href} title={title ?? label} aria-current={active ? 'page' : undefined} className={cn(rowBase, 'text-zen-body_md', active ? rowActive : rowIdle)}>
      {/* Badge ZEN — bỏ hiệu ứng pop khi dựng (danh sách điều hướng không nảy — ui.md › ngoại lệ workspace)
          QC 2026-11-29 (đợt 8): badge số = chấm tròn 20×20 (trước pill — min-w-5 + padding ngang)
          QC 2026-12-09: badge icon (Tổng quan) cũng tròn 20×20 như badge số · đang chọn = xanh dương (tone blue) thay hồng accent */}
      <Badge dataId={`${dataId}-badge`} size="xs" tone={active ? 'blue' : 'neutral'} variant={active ? 'solid' : 'subtle'} icon={badge.icon} className="h-5! w-5! animate-none px-0 tabular-nums">
        {badge.no}
      </Badge>
      <span className="min-w-0 truncate">{label}</span>
      {forks > 0 && (
        // QC 2026-12-20 đợt 6 #3: bấm số nhánh = vào màn + mở thẻ Mô tả bước (nơi liệt kê các hướng rẽ)
        <span
          data-id={`${dataId}-forks`}
          title={`Rẽ ${forks} hướng — bấm để xem mô tả bước`}
          onClick={() => {
            writePrefs({ stepCard: true });
            window.dispatchEvent(new Event(STEP_CARD_OPEN_EVENT));
          }}
          className={cn(countClass, 'flex items-center gap-0.5')}
        >
          <Icon glyph={IconGitBranch01Line} size={14} />
          {forks}
        </span>
      )}
      <LinkPending dataId={`${dataId}-pending`} />
    </Link>
  );
}

/** Chân side panel: keycap ← → "chuyển màn" (v3 — thay chọn breakpoint, breakpoint dời lên hàng điều khiển trên canvas) */
export function FlowPanelFooter({ dataId = 'flow-panel-keys' }: { dataId?: string }) {
  return (
    <p data-id={dataId} className="flex items-center gap-1 text-zen-body_sm zen-object-tertiary">
      <Keycap dataId={`${dataId}-prev`} icon={IconArrowLeftLine} label="Mũi tên trái" />
      <Keycap dataId={`${dataId}-next`} icon={IconArrowRightLine} label="Mũi tên phải" />
      <span className="pl-1">chuyển màn</span>
    </p>
  );
}
