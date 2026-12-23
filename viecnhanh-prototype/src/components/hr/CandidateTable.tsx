"use client";
// Danh sách ứng viên của HR, dùng cho trang Ứng viên (H04) và Hồ sơ theo tin (H05).
import type { ReactNode } from "react";
import Link from "next/link";
import { ApplicationBadge, Badge, Button, EmptyState, toast } from "@vn/components/ui";
import { CriteriaTags, MetCount } from "@vn/components/Criteria";
import { SelectAll, SelectRow, type Selection } from "@vn/components/DataTable";
import { JLPT_SHORT, SKILLS, VISAS, type Job, type Profile, type SkillId } from "@vn/lib/data";
import { hrT, type Lang } from "@vn/lib/hr-i18n";
import { findJob } from "@vn/lib/hr-state";
import { fitOf, type Fit, type Match } from "@vn/lib/scoring";
import { OFFER_MS, appState, type AppState } from "@vn/lib/status";
import { INTERVIEW_SLOTS, deadlineOf, displayStatus, fmtSlot, matchOf, profileOf, useApp, useNow, type Application } from "@vn/lib/store";

export type CandRow = { a: Application; p: Profile; m: Match; fit: Fit; job: Job; st: AppState; /** ms còn lại để trả lời: HR trả lời hồ sơ, hoặc ứng viên trả lời lời mời */ left: number };

export const isOpen = (st: AppState) => st === "sent" || st === "viewed";
const STATUS_RANK = (st: AppState) => (isOpen(st) ? 0 : st === "approved" ? 1 : st === "offer" ? 2 : st === "hired" ? 3 : 4);
const FIT_RANK = { great: 0, possible: 1, not: 2 } as const;

/** 21:39 = còn 21 giờ 39 phút. */
export const hm = (ms: number) => { const m = Math.max(0, Math.floor(ms / 6e4)); return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; };

/** Hồ sơ của các tin: chờ trả lời trước, rồi tới mức đạt yêu cầu. Sai tư cách lưu trú vẫn hiện, mức luôn là thấp. */
export function useCandidates(jobIds: string[]) {
  const s = useApp();
  const now = useNow(1000);
  const rows = s.apps.filter((a) => jobIds.includes(a.jobId)).flatMap((a): CandRow[] => {
    const p = profileOf(a.candidateId, s.profile), m = matchOf(a, s.profile, s.config.weights, now), job = findJob(a.jobId, s.customJobs);
    if (!p || !m || !job) return [];
    const st = appState(a, displayStatus(a, s, now), now);
    return [{ a, p, m, job, st, fit: fitOf(m, s.config.threshold), left: (st === "offer" ? a.offerAt! + OFFER_MS : deadlineOf(a, s)) - now }];
  });
  rows.sort((x, y) => STATUS_RANK(x.st) - STATUS_RANK(y.st) || FIT_RANK[x.fit] - FIT_RANK[y.fit] || y.m.total - x.m.total);
  return { rows, now };
}

/** Việc làm tiếp theo trạng thái: mời phỏng vấn, rồi mời nhận việc. Gửi ngay, hoàn tác được trong 6 giây. */
export function useCandidateActions() {
  const lang = useApp((s) => s.config.hrLang);
  const s = useApp();
  const say = (ja: string, vi: string) => (lang === "ja" ? ja : vi);
  const run = (ids: string[], act: () => void, text: string, icon: Parameters<typeof toast>[1]) => {
    const before = useApp.getState().apps;
    act();
    toast(text, icon, () => useApp.getState().restoreApps(ids, before));
  };
  const nameOf = (r: CandRow) => r.p.name;
  return {
    invite: (rows: CandRow[], slot = INTERVIEW_SLOTS[0], mode: "onsite" | "online" = "onsite") =>
      run(rows.map((r) => r.a.id), () => s.decideMany(rows.map((r) => r.a.id), { slot, mode }),
        rows.length === 1 ? say(`${nameOf(rows[0])}さんを招待しました、${fmtSlot(slot, lang)}`, `Đã mời ${nameOf(rows[0])}, ${fmtSlot(slot, lang)}`) : say(`${rows.length}名を招待しました、${fmtSlot(slot, lang)}`, `Đã mời ${rows.length} người, ${fmtSlot(slot, lang)}`), "calendar-check"),
    offer: (r: CandRow) => run([r.a.id], () => s.sendOffer(r.a.id), say(`${nameOf(r)}さんに内定を送りました。回答期限は48時間です`, `Đã mời ${nameOf(r)} nhận việc, trả lời trong 48 giờ`), "send-01"),
    decline: (r: CandRow, reason: string) => run([r.a.id], () => s.decide(r.a.id, "rejected", { reason }), say(`${nameOf(r)}さんに結果を送りました`, `Đã gửi kết quả cho ${nameOf(r)}`), "send-01"),
  };
}

const appliedText = (at: number, lang: Lang) => new Date(at).toLocaleString(lang === "ja" ? "ja-JP" : "vi-VN", { day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" });

/** Pill thông tin chính của ứng viên: tư cách lưu trú, tay nghề, tiếng Nhật, trạng thái. */
export function CandidatePills({ r, lang }: { r: CandRow; lang: Lang }) {
  const t = hrT(lang);
  const top = (Object.entries(r.p.skills) as [SkillId, number][]).sort((x, y) => y[1] - x[1])[0];
  return (
    <span className="flex flex-wrap items-center gap-x-3 gap-y-0.5 t-sm text-muted">
      {/* Dữ kiện là chữ thường. Nhãn có nền chỉ khi sai tư cách lưu trú hoặc để báo trạng thái */}
      {r.m.gate.pass ? <span>{VISAS[r.p.visa][lang]}{lang === "ja" ? "（" : ", hạn "}{r.p.cardExpiry.slice(0, 7).split("-").reverse().join("/")}{lang === "ja" ? "まで）" : ""}</span> : <Badge tone="negative" icon="alert-triangle">{lang === "ja" ? `${VISAS[r.p.visa].ja}（対象外）` : `${VISAS[r.p.visa].vi}, chưa hợp`}</Badge>}
      {top && <span>{SKILLS[top[0]][lang]} {t.years(top[1])}</span>}
      <span>{r.p.jlpt === 0 ? (lang === "ja" ? "日本語なし" : "Chưa có tiếng Nhật") : JLPT_SHORT[r.p.jlpt]}</span>
      <span>{lang === "ja" ? `開始 ${t.days(r.p.availableInDays)}` : r.p.availableInDays === 0 ? "Đi làm ngay" : `Đi làm sau ${r.p.availableInDays} ngày`}</span>
      {r.st !== "sent" && <ApplicationBadge role="hr" state={r.st} />}
    </span>
  );
}

/** Giờ còn lại. Sắp hết hạn: nền vàng kèm chữ, không chỉ dựa vào màu. */
export function TimeLeft({ r, lang, urgent }: { r: CandRow; lang: Lang; urgent?: boolean }) {
  if (!urgent) return <span className="t-sm text-muted tnum whitespace-nowrap">{hrT(lang).left} {hm(r.left)}</span>;
  return <Badge icon="clock" tone="warning"><span className="tnum">{lang === "ja" ? "期限間近 " : "Sắp hết hạn, "}{hrT(lang).left} {hm(r.left)}</span></Badge>;
}

export type CandidateSelection = { selected: string[]; onChange: (ids: string[]) => void; eligible: Set<string> };

/** `onOpen`: màn rộng có bảng chi tiết bên cạnh thì mở tại chỗ. Không có thì sang trang ứng viên. */
export function CandidateList({ rows, empty, top, select, openId, onOpen }: { rows: CandRow[]; empty: string; top?: ReactNode; select?: CandidateSelection; openId?: string; onOpen?: (id: string) => void }) {
  const { hrLang: lang, reminderH } = useApp((s) => s.config);
  const t = hrT(lang);
  const act = useCandidateActions();
  const tx = (ja: string, vi: string) => (lang === "ja" ? ja : vi);
  const selection: Selection<CandRow> | undefined = select && {
    selected: select.selected, onChange: select.onChange, selectable: (r) => select.eligible.has(r.a.id),
    rowLabel: (r) => tx(`${r.p.name}を選択`, `Chọn ${r.p.name}`),
    allLabel: tx("招待できる候補者をすべて選択", "Chọn tất cả người mời được"),
  };
  if (!rows.length) return <EmptyState live icon="users" title={empty} />;
  return (
    <div className="@container grid gap-3">
      {selection && <SelectAll showLabel rows={rows} rowKey={(r) => r.a.id} selection={selection} />}
      <div className="card overflow-hidden">{top}<ul aria-label={tx("候補者一覧", "Danh sách ứng viên")}>
        {rows.map((r) => {
          const timed = isOpen(r.st) || r.st === "offer";
          const urgent = isOpen(r.st) && r.left < reminderH * 36e5;
          return (
            <li key={r.a.id} data-id={`cand-${r.a.id}`} className={`cand-row ${openId === r.a.id ? "cand-row-on" : ""}`}>
              <span className="flex items-center gap-3">
                {selection && <span className="relative z-10 grid empty:hidden"><SelectRow row={r} id={r.a.id} selection={selection} /></span>}
                <MetCount job={r.job} p={r.p} m={r.m} />
              </span>
              <span className="grid gap-1 min-w-0 cand-main">
                <Link href={`/hr/candidates/${r.a.id}`} className="t-sub after:absolute after:inset-0" aria-current={openId === r.a.id || undefined}
                  onClick={(e) => { if (onOpen && !e.metaKey && !e.ctrlKey && window.matchMedia("(min-width: 1200px)").matches) { e.preventDefault(); onOpen(r.a.id); } }}>{r.p.name}</Link>
                <span className="t-sm text-muted">{lang === "ja" ? r.job.titleJa : r.job.title}{tx("・応募", ", nộp")} {appliedText(r.a.appliedAt, lang)}</span>
                <CandidatePills r={r} lang={lang} />
                <CriteriaTags missingOnly job={r.job} p={r.p} m={r.m} />
              </span>
              <span className="cand-time">{timed && <TimeLeft r={r} lang={lang} urgent={urgent} />}</span>
              <span className="relative z-10 cand-act">
                {isOpen(r.st) && <Button block variant="outline" onClick={() => act.invite([r])}>{t.invite}</Button>}
                {r.st === "approved" && <Button block variant="outline" onClick={() => act.offer(r)}>{t.offer}</Button>}
              </span>
            </li>
          );
        })}
      </ul></div>
    </div>
  );
}
