'use client';

/**
 * DỰNG — chọn khung thiết bị của Flow viewer. Provider nằm ở flow/layout.tsx (v2, 2026-11-23 — không dựng lại khi đổi màn), lựa chọn
 * theo URL: trang màn = `breakpoints` của state, trang Tổng quan = hợp breakpoint mọi màn. Cỡ đang chọn giữ qua các màn nếu màn mới có;
 * không thì về số đầu của màn.
 * v3 (2026-11-29, D13): nút đổi DỜI từ chân side panel lên hàng điều khiển trên-giữa canvas (DeviceSwitch) = ZEN Segmented icon,
 *   gom breakpoint theo deviceName() (Mobile · Tablet · Desktop — loại nào có trong dự án mới hiện). Màn chưa có loại đó → icon disabled,
 *   tooltip "Màn này chưa có bản Desktop". Loại có > 1 cỡ (375 · 390) → chip cỡ nhỏ cạnh nhóm icon. Tooltip icon ghi px.
 *   Icon (user 2026-11-29): ZEN không có glyph điện thoại di động (IconPhoneLine của spec là ống nghe) → Mobile = IconTabletLine dọc,
 *   Tablet = cùng glyph xoay ngang (để 2 loại không trùng icon), Desktop = IconMonitor01Line.
 */
import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { Chip } from '@zen/foundation/chip/Chip';
import { Icon } from '@zen/foundation/icon/Icon';
import type { IconGlyph } from '@zen/foundation/icon/types';
import { IconMonitor01Line, IconTabletLine } from '@zen/foundation/icon/icons';
import { Tooltip } from '@zen/foundation/tooltip/Tooltip';
import { Segmented } from '@zen/foundation/segmented/Segmented';
import { deviceName } from '@/lib/device';
import { flowPath, overviewBreakpoints, type NavFlow } from '@/lib/flow-nav';

type Device = 'Mobile' | 'Tablet' | 'Desktop';
const DEVICES: { id: Device; icon: IconGlyph; landscape?: boolean }[] = [
  { id: 'Mobile', icon: IconTabletLine },
  { id: 'Tablet', icon: IconTabletLine, landscape: true },
  { id: 'Desktop', icon: IconMonitor01Line },
];

type BreakpointCtx = { bp: number; options: number[]; setBp: (bp: number) => void; /** loại máy có trong dự án (mọi flow) */ devices: Device[] };

const Ctx = createContext<BreakpointCtx | null>(null);

export function BreakpointProvider({ flows, children }: { flows: NavFlow[]; children: ReactNode }) {
  const pathname = usePathname();
  const options = useMemo(() => {
    const { flow, state } = flowPath(pathname);
    const f = flows.find((x) => x.id === flow);
    if (!f) return [375];
    return (state && f.states.find((s) => s.id === state)?.breakpoints) || overviewBreakpoints(f);
  }, [flows, pathname]);
  const devices = useMemo(() => {
    const used = new Set(flows.flatMap((f) => f.states.flatMap((s) => s.breakpoints.map(deviceName))));
    return DEVICES.map((d) => d.id).filter((d) => used.has(d));
  }, [flows]);
  const [picked, setBp] = useState(options[0]);
  const bp = options.includes(picked) ? picked : options[0];
  return <Ctx.Provider value={{ bp, options, setBp, devices }}>{children}</Ctx.Provider>;
}

export function useBreakpoint() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useBreakpoint phải nằm trong <BreakpointProvider>');
  return c;
}

/** Hàng điều khiển trên-giữa canvas: Segmented icon theo loại máy + chip cỡ (khi loại đang chọn có > 1 cỡ) */
export function DeviceSwitch({ dataId = 'device-switch' }: { dataId?: string }) {
  const { bp, options, setBp, devices } = useBreakpoint();
  const current = deviceName(bp) as Device;
  const sizesOf = (d: Device) => options.filter((w) => deviceName(w) === d);
  const sizes = sizesOf(current);
  return (
    <div data-id={dataId} className="flex items-center gap-2">
      <Segmented
        dataId={`${dataId}-device`}
        aria-label="Loại thiết bị"
        size="sm"
        value={current}
        onChange={(v) => {
          const s = sizesOf(v as Device);
          if (s.length) setBp(s[0]);
        }}
        options={DEVICES.filter((d) => devices.includes(d.id)).map((d) => {
          const s = sizesOf(d.id);
          const hint = s.length ? `${d.id} · ${s.join(' / ')}px` : `Màn này chưa có bản ${d.id}`;
          return {
            value: d.id,
            disabled: !s.length,
            // Segmented ZEN không có tooltip theo mục → bọc icon trong Tooltip ngay trong nhãn
            label: (
              <Tooltip content={hint} side="bottom" dataId={`${dataId}-${d.id.toLowerCase()}-tooltip`}>
                <Icon glyph={d.icon} size={16} label={hint} className={d.landscape ? 'rotate-90' : undefined} />
              </Tooltip>
            ),
          };
        })}
      />
      {sizes.length > 1 && (
        <div data-id={`${dataId}-sizes`} role="group" aria-label={`Cỡ ${current}`} className="flex items-center gap-1">
          {sizes.map((w) => (
            <Chip key={w} dataId={`${dataId}-size-${w}`} size="xs" level="secondary" selected={w === bp} onClick={() => setBp(w)}>
              {w}
            </Chip>
          ))}
        </div>
      )}
    </div>
  );
}
