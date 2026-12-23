"use client";
// H04 · Ứng viên: 3 ô số bấm để lọc, hàng giai đoạn có đếm, danh sách, bảng chi tiết 470px khi màn rộng từ 1200. ?state=loading|empty|offline|error
import { useState } from "react";
import { Button, ButtonLink, EmptyState, FilterGroup, Icon, Segmented } from "@vn/components/ui";
import { DataScreen, useScreenState } from "@vn/components/ScreenState";
import { CandidatePanel } from "@vn/components/hr/CandidatePanel";
import { CandidateList, isOpen, useCandidates, type CandRow } from "@vn/components/hr/CandidateTable";
import { JT } from "@vn/components/hr/JobsTable";
import type { VisaId } from "@vn/lib/data";
import { hrT } from "@vn/lib/hr-i18n";
import { useApp } from "@vn/lib/store";

type Kpi = "fresh" | "open" | "offer";
type Visa = "all" | "ssw" | "intern" | "resident";
const KPI: Record<Kpi, (r: CandRow) => boolean> = {
  fresh: (r) => r.st === "sent" && r.fit === "great",
  open: (r) => isOpen(r.st),
  offer: (r) => r.st === "offer",
};
type Stage = "all" | "new" | "viewed" | "interview" | "offer" | "hired" | "closed";
const stageOf = (r: CandRow): Stage => (r.st === "sent" ? "new" : r.st === "viewed" ? "viewed" : r.st === "approved" ? "interview" : r.st === "offer" ? "offer" : r.st === "hired" ? "hired" : "closed");
const visaKind = (v: VisaId): Visa | "other" => (v.startsWith("ssw") ? "ssw" : v === "intern" || v === "resident" ? v : "other");

export default function HRCandidates() {
  const s = useApp();
  const lang = s.config.hrLang;
  const tx = (ja: string, vi: string) => (lang === "ja" ? ja : vi);
  const t = hrT(lang);
  const screen = useScreenState();
  const [kpi, setKpi] = useState<Kpi | null>(null);
  const [visa, setVisa] = useState<Visa>("all");
  const [sort, setSort] = useState<"fit" | "due">("fit");
  const [stage, setStage] = useState<Stage>("all");
  const [openId, setOpenId] = useState<string>();
  const { rows } = useCandidates(Object.keys(s.posts));

  if (!Object.keys(s.posts).length)
    return <EmptyState as="section" titleAs="h1" icon="briefcase" title={JT[lang].emptyTitle} action={<ButtonLink size="lg" href="/hr/jobs/new">{JT[lang].emptyCta}</ButtonLink>}>{JT[lang].emptyBody}</EmptyState>;

  // Lọc giai đoạn và tư cách lưu trú trước, 3 ô số đếm trên phần còn lại: số trong ô luôn bằng số dòng khi bấm
  const byVisa = rows.filter((r) => visa === "all" || visaKind(r.p.visa) === visa);
  const base = byVisa.filter((r) => stage === "all" || stageOf(r) === stage);
  const stages: [Stage, string][] = [["all", tx("すべて", "Tất cả")], ["new", tx("新着", "Mới")], ["viewed", tx("確認中", "Đang xem")], ["interview", tx("面接", "Phỏng vấn")], ["offer", tx("内定", "Mời nhận việc")], ["hired", tx("入社", "Đã nhận")], ["closed", tx("終了", "Đã đóng")]];
  const shown = base.filter((r) => !kpi || KPI[kpi](r));
  if (sort === "due") shown.sort((x, y) => (isOpen(x.st) ? x.left : Infinity) - (isOpen(y.st) ? y.left : Infinity) || 0);
  const waiting = rows.filter((r) => isOpen(r.st)).length;
  const due = rows.filter((r) => isOpen(r.st) && r.left < s.config.reminderH * 36e5).length;
  // Bấm 1 hồ sơ "mới" thì nó rời bộ lọc: panel vẫn giữ hồ sơ đó. Hồ sơ tự mở đầu danh sách chỉ là xem trước, chưa tính đã xem.
  const picked = rows.find((r) => r.a.id === openId);
  const current = picked ?? shown[0];

  const tile = (k: Kpi, label: string, bg: string, note?: string) => (
    <button type="button" className={`kpi pressable ${bg}`} aria-pressed={kpi === k} onClick={() => { setKpi(kpi === k ? null : k); setStage("all"); setOpenId(undefined); }} data-id={`kpi-${k}`}>
      <span className="block t-label">{label}</span>
      <span className="block t-hero text-brand ">{byVisa.filter(KPI[k]).length}</span>
      {note && <span className="block t-sm text-muted">{note}</span>}
    </button>
  );

  return (
    <div className="grid gap-3">
      <h1 className="t-h2">{tx("返信待ちの候補者 ", "")}<span className="t-key tnum">{waiting}</span>{tx(" 名", " ứng viên chờ trả lời")}</h1>
      <DataScreen state={screen} isEmpty={!rows.length} rows={4} rowClass="h-24" empty={<EmptyState icon="users" title={t.empty} action={<ButtonLink variant="secondary" href="/hr/jobs">{tx("求人を見る", "Xem tin tuyển")}</ButtonLink>}>{tx("応募が届くとここに表示されます。24時間以内に返信してください。", "Có hồ sơ là hiện ở đây. Trả lời trong 24 giờ nhé.")}</EmptyState>}>
            <div className="grid gap-3 md:grid-cols-3" role="group" aria-label={tx("件数で絞り込み", "Lọc theo số")}>
              {tile("fresh", tx("条件をほぼ満たす新着", "Hồ sơ mới, đạt phần lớn yêu cầu"), "card", tx("未確認", "Chưa mở, chưa trả lời"))}
              {tile("open", tx("24時間以内に返信", "Cần trả lời trong 24 giờ"), "card", tx("応募から24時間が期限", "Tính từ lúc nộp hồ sơ"))}
              {tile("offer", tx("入社承諾待ち", "Chờ nhận việc"), "card", tx("候補者は48時間以内に回答", "Ứng viên trả lời trong 48 giờ"))}
            </div>
        <div className="hr-split">
          <div className="grid gap-2 min-w-0 content-start">
            <FilterGroup data-id="hr-stages" label={tx("選考段階で絞り込み", "Lọc theo giai đoạn")} value={stage} onChange={(v) => { setStage(v); setKpi(null); setOpenId(undefined); }} options={stages.map(([value, label]) => ({ value, label, count: value === "all" ? byVisa.length : byVisa.filter((r) => stageOf(r) === value).length }))} />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <FilterGroup label={tx("在留資格で絞り込み", "Lọc theo tư cách lưu trú")} value={visa} onChange={(v) => { setVisa(v); setOpenId(undefined); }} options={[
                { value: "all", label: tx("すべて", "Tất cả") }, { value: "ssw", label: tx("特定技能", "Kỹ năng đặc định") }, { value: "intern", label: tx("技能実習", "Thực tập sinh") }, { value: "resident", label: tx("永住者", "Vĩnh trú") },
              ]} />
              <div className="w-full sm:w-72"><Segmented label={tx("並び順", "Sắp xếp")} value={sort} onChange={setSort} options={[{ value: "fit", label: tx("条件一致順", "Đạt nhiều nhất") }, { value: "due", label: tx("期限が近い順", "Sắp hết hạn") }]} /></div>
            </div>
            <CandidateList top={due > 0 && (
              <div className="flex flex-wrap items-center gap-3 bg-highlight px-3 py-3" role="status">
                <Icon name="clock" /><p className="flex-1 font-semibold">{tx(`期限まで${s.config.reminderH}時間を切った候補者が${due}名います`, `${due} ứng viên còn dưới ${s.config.reminderH} giờ để trả lời`)}</p>
                {sort !== "due" && <Button variant="outline" onClick={() => { setSort("due"); setKpi(null); setVisa("all"); setStage("all"); }}>{t.review}</Button>}
              </div>
            )} rows={shown} openId={current?.a.id} onOpen={setOpenId} empty={tx("条件に合う候補者はいません", "Không có ứng viên khớp bộ lọc")} />
          </div>
          {current && <aside className="hr-dock card" aria-label={tx("候補者の詳細", "Chi tiết ứng viên")}><CandidatePanel key={current.a.id} r={current} preview={!picked} /></aside>}
        </div>
      </DataScreen>
    </div>
  );
}
