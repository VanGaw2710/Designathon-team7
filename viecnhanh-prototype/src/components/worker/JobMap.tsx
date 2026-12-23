"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button, EmptyState } from "@vn/components/ui";
import { JobSummaryCard, jobCover } from "@vn/components/JobSummaryCard";
import { JobPreview } from "@vn/components/worker/JobPreview";
import { CITIES } from "@vn/lib/data";
import { useLang, useT } from "@vn/lib/i18n";
import { takeHome, yen, yenK } from "@vn/lib/pay";
import type { Ranked } from "@vn/lib/rank";

/* Bản đồ vẽ tay, 10 điểm ảnh = 1 km. Đường bờ và quốc lộ là nét đơn giản hoá, không dùng để dẫn đường. */
const W = 2960, H = 2220;
const at = (lat: number, lng: number) => [(lng - 136.35) * 910, (36.45 - lat) * 1110] as const;
const path = (pts: [number, number][]) => pts.map(([a, b], i) => `${i ? "L" : "M"}${at(a, b).map(Math.round).join(" ")}`).join("");
const COAST = path([[34.45, 136.9], [34.53, 136.72], [34.71, 136.55], [34.88, 136.64], [34.97, 136.66], [35.05, 136.85], [34.99, 136.83], [34.88, 136.82], [34.69, 136.95], [34.82, 136.96], [34.92, 136.95], [34.86, 136.99], [34.78, 137.05], [34.81, 137.21], [34.75, 137.31], [34.67, 137.24], [34.59, 137.02], [34.6, 137.2], [34.66, 137.6], [34.67, 137.95], [34.61, 138.2], [34.77, 138.27], [34.93, 138.38], [35.12, 138.68], [34.9, 138.76], [34.62, 138.82], [34.97, 139.1], [35.29, 139.3], [35.3, 139.6]]) + `L${W} ${H}L0 ${H}Z`;
const ROADS = [
  path([[34.5, 136.5], [34.86, 136.56], [35.07, 136.72], [35.17, 136.9], [35.07, 137.05], [34.95, 137.17], [34.77, 137.39], [34.72, 137.72], [34.8, 138.05], [34.97, 138.38], [35.16, 138.68], [35.3, 139.1], [35.45, 139.55]]),
  path([[35.17, 136.9], [35.41, 136.77], [35.45, 137.0], [35.49, 137.5], [35.8, 137.95], [36.1, 137.97]]),
  path([[35.17, 136.9], [35.08, 137.15], [34.92, 137.4], [34.86, 137.8], [35.0, 138.4]]),
  path([[35.7, 139.6], [36.0, 139.4], [36.29, 139.37], [36.4, 139.05]]),
];

/** Ghim gần nhau thì đẩy dần ra cho khỏi đè, không gộp thành cụm. */
function spread(points: { x: number; y: number }[]) {
  const p = points.map((q, i) => ({ x: q.x + (i % 7) - 3, y: q.y + (i % 5) - 2 }));
  for (let round = 0; round < 120; round++) {
    let moved = false;
    for (let i = 0; i < p.length; i++)
      for (let k = i + 1; k < p.length; k++) {
        const dx = p[k].x - p[i].x, dy = p[k].y - p[i].y;
        const ox = 64 - Math.abs(dx), oy = 72 - Math.abs(dy);
        if (ox <= 0 || oy <= 0) continue;
        moved = true;
        if (ox < oy) { const s = ((dx < 0 ? -1 : 1) * ox) / 2; p[i].x -= s; p[k].x += s; }
        else { const s = ((dy < 0 ? -1 : 1) * oy) / 2; p[i].y -= s; p[k].y += s; }
      }
    if (!moved) break;
  }
  return p;
}

export function JobMap({ rows, dorm }: { rows: Ranked[]; dorm: boolean }) {
  const t = useT();
  const ja = useLang() === "ja";
  const box = useRef<HTMLDivElement>(null);
  // Mỗi nhà máy 1 ghim, đứng tên việc hợp nhất của nhà máy đó
  const pins = useMemo(() => {
    const by = new Map<string, Ranked[]>();
    rows.forEach((r) => by.set(r.j.company, [...(by.get(r.j.company) ?? []), r]));
    const list = [...by.values()];
    const spots = spread(list.map(([r]) => { const [x, y] = at(CITIES[r.j.city].lat, CITIES[r.j.city].lng); return { x, y }; }));
    return list.map((jobs, i) => ({ jobs, ...spots[i] }));
  }, [rows]);
  const [sel, setSel] = useState(0);
  const cur = pins[Math.min(sel, pins.length - 1)];
  // QC 2026-12-24: màn rộng bấm thẻ thì mở khung xem trước ngay cột phải, bấm "Xem đầy đủ" mới sang trang chi tiết
  const [openId, setOpenId] = useState<string>();
  const opened = cur?.jobs.find((r) => r.j.id === openId);
  const seen = useRef(false);
  useEffect(() => {
    const el = box.current;
    if (!el || !cur) return;
    const still = !seen.current || matchMedia("(prefers-reduced-motion: reduce)").matches;
    seen.current = true;
    el.scrollTo({ left: cur.x - el.clientWidth / 2, top: cur.y - el.clientHeight / 2, behavior: still ? "instant" : "smooth" });
  }, [cur]);
  if (!cur) return <EmptyState live icon="map" title={t("Chưa có việc khớp bộ lọc", "条件に合う求人がありません", "No jobs match your filters")}>{t("Bỏ bớt bộ lọc để thấy thêm nhà máy.", "条件を減らすと工場が表示されます。", "Remove a filter to see more plants.")}</EmptyState>;

  const [nx, ny] = at(35.17, 136.9), [bx, by] = at(34.72, 136.7), [mx, my] = at(34.73, 137.13);
  return (
    <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start">
      <div className="relative min-w-0">
        <div ref={box} className="job-map" role="group" aria-label={t(`Bản đồ ${pins.length} nhà máy`, `工場${pins.length}社の地図`, `Map of ${pins.length} plants`)}>
          <div className="relative" style={{ width: W, height: H }}>
            <svg width={W} height={H} className="absolute inset-0" aria-hidden>
              <path className="map-sea" d={COAST} />
              {ROADS.map((d) => <path key={d} className="map-road" d={d} />)}
              <circle className="map-dot" cx={nx} cy={ny} r="7" /><text className="map-label" x={nx + 14} y={ny + 5}>Nagoya</text>
              <text className="map-label" x={bx} y={by}>{t("Vịnh Ise", "伊勢湾", "Ise Bay")}</text>
              <text className="map-label" x={mx} y={my}>{t("Vịnh Mikawa", "三河湾", "Mikawa Bay")}</text>
            </svg>
            {pins.map((p, i) => {
              const j = p.jobs[0].j, net = takeHome(j, dorm).net;
              return (
                <button key={j.company} type="button" className="map-pin" style={{ left: p.x, top: p.y }} aria-pressed={p === cur} onClick={() => setSel(i)}
                  aria-label={t(`${j.company}, ${CITIES[j.city].vi}, về tay ${yen(net)}`, `${j.company}、${CITIES[j.city].ja}、手取り${yen(net)}`, `${j.company}, ${CITIES[j.city].vi}, take-home ${yen(net)}`)}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={jobCover(j, true)} alt="" /><span>{yenK(net)}</span>
                </button>
              );
            })}
          </div>
        </div>
        {pins.length > 1 && <Button variant="secondary" iconRight="arrow-right" className="!absolute right-3 bottom-3 !bg-surface" onClick={() => setSel((pins.indexOf(cur) + 1) % pins.length)}>{t("Việc kế tiếp", "次の求人", "Next job")}</Button>}
      </div>
      <div className="grid gap-3" aria-live="polite">
        {opened && (
          <div className="hidden lg:grid gap-2" data-id="map-preview">
            <Button variant="ghost" size="sm" icon="arrow-left" className="justify-self-start" onClick={() => setOpenId(undefined)}>{t("Thu gọn", "閉じる", "Collapse")}</Button>
            <JobPreview key={opened.j.id} r={opened} dorm={dorm && opened.j.dorm !== null} />
          </div>
        )}
        <div className={`grid gap-3 ${opened ? "lg:hidden" : ""}`}>{cur.jobs.map((r) => <JobSummaryCard key={r.j.id} job={r.j} dorm={dorm} onSelect={() => setOpenId(r.j.id)} />)}</div>
        <p className="t-sm text-muted">{ja ? "地図は簡略化したイメージです。" : t("Bản đồ vẽ đơn giản để dễ hình dung vị trí.", "", "Simplified map to show rough locations.")}</p>
      </div>
    </div>
  );
}
