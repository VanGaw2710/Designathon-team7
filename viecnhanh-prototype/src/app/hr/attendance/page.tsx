"use client";
// H09 · Xác nhận ca (docs/brainstorm/2026-12-20 §5.3 H6 · docs/prd/L3 §5 L3-R11): căn cứ cho "ứng lương trên ca đã làm" (PH5, LC-06).
// HR xác nhận ca → Ví ứng lương phía người lao động (/worker/wallet) cập nhật ngay (cùng store, đồng bộ tab). URL: /hr/attendance?date=YYYY-MM-DD
import Link from "next/link";
import { useEffect, useState } from "react";
import { Avatar, Button, Icon, InlineNote, toast } from "@vn/components/ui";
import { findJob } from "@vn/lib/hr-state";
import { profileOf, urlParam, useApp } from "@vn/lib/store";

const T = {
  en: {
    title: "Confirm shifts",
    sub: "Workers hired through KINTRA",
    why: "Confirm worked shifts so workers can access only the wages they have already earned. KINTRA does not lend money; any amount drawn is deducted from the regular payday.",
    date: "Shift date",
    th: { worker: "Worker", job: "Job", shift: "Shift", hours: "Hours", status: "Status" },
    pending: "Awaiting confirmation",
    confirmed: "Confirmed",
    confirm: "Confirm",
    undo: "Undo",
    confirmAll: (n: number) => `Confirm all (${n})`,
    upload: "Import time-clock file",
    uploadNote: "Simulation · no file is read",
    imported: "Time-clock file matched (simulated)",
    done: (n: number) => `${n} shift${n > 1 ? "s" : ""} confirmed · workers' wallets updated`,
    empty: "No KINTRA workers on shift this day.",
    hrs: (h: number) => `${h} h`,
    night: "Night",
    day: "Day",
    total: (c: number, n: number) => `${c} of ${n} confirmed`,
    sample: "Sample data",
  },
  ja: {
    title: "シフト確認",
    sub: "KINTRA経由で採用したスタッフ",
    why: "勤務済みシフトを確認すると、スタッフは働いた分の給与だけを先に受け取れます。KINTRAは貸付を行いません。受け取った分は通常の給与日に控除されます。",
    date: "勤務日",
    th: { worker: "スタッフ", job: "求人", shift: "シフト", hours: "時間", status: "状態" },
    pending: "確認待ち",
    confirmed: "確認済み",
    confirm: "確認",
    undo: "取消",
    confirmAll: (n: number) => `すべて確認 (${n})`,
    upload: "勤怠ファイルを取込",
    uploadNote: "シミュレーション · ファイルは読み込みません",
    imported: "勤怠データと照合しました（シミュレーション）",
    done: (n: number) => `${n}件のシフトを確認 · スタッフのウォレットを更新しました`,
    empty: "この日にシフトのあるKINTRAスタッフはいません。",
    hrs: (h: number) => `${h}時間`,
    night: "夜勤",
    day: "日勤",
    total: (c: number, n: number) => `${n}件中 ${c}件確認済み`,
    sample: "サンプルデータ",
  },
} as const;

/** Giờ công = giờ ra − giờ vào (qua đêm thì +24h) − 1h nghỉ. */
const hoursOf = (start: string, end: string) => {
  const m = (x: string) => +x.slice(0, 2) * 60 + +x.slice(3, 5);
  let d = m(end) - m(start);
  if (d <= 0) d += 24 * 60;
  return Math.max(0, d / 60 - 1);
};

export default function Attendance() {
  const s = useApp();
  const lang = s.config.hrLang;
  const t = T[lang];
  const ids = Object.keys(s.shifts);
  const dates = [...new Set(ids.flatMap((id) => s.shifts[id].map((x) => x.date)))].sort();
  const [date, setDate] = useState(dates[0] ?? "");
  useEffect(() => { const d = urlParam("date"); if (d && dates.includes(d)) setDate(d); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const rows = ids.flatMap((id) => {
    const sh = s.shifts[id].find((x) => x.date === date);
    if (!sh) return [];
    const p = profileOf(id, s.profile);
    const app = s.apps.find((a) => a.candidateId === id && a.status === "approved");
    const job = app ? findJob(app.jobId, s.customJobs) : undefined;
    return [{ id, sh, name: p?.name ?? id, nat: p?.nationality, job }];
  });
  const pending = rows.filter((r) => !r.sh.confirmed);
  const fmtDay = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString(lang === "ja" ? "ja-JP" : "en-GB", { weekday: "short", day: "2-digit", month: "2-digit" });
  const isNight = (start: string) => +start.slice(0, 2) >= 18;

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="t-h2">{t.title}</h1>
          <p className="text-muted mt-1">{t.sub} · {t.sample}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" icon="file-check" onClick={() => toast(t.imported, "file-check")} data-id="btn-import" aria-describedby="import-note">{t.upload}</Button>
          <Button icon="check-verified" disabled={!pending.length} data-id="btn-confirm-all"
            onClick={() => { pending.forEach((r) => s.confirmShift(r.id, date)); toast(t.done(pending.length), "check-verified"); }}>
            {t.confirmAll(pending.length)}
          </Button>
        </div>
      </div>
      <p id="import-note" className="sr-only">{t.uploadNote}</p>

      <InlineNote icon="shield-tick">{t.why}</InlineNote>

      <div role="group" aria-label={t.date} className="flex flex-wrap gap-2" data-id="att-dates">
        {dates.map((d) => {
          const n = ids.reduce((c, id) => c + (s.shifts[id].some((x) => x.date === d && !x.confirmed) ? 1 : 0), 0);
          return (
            <button key={d} className="chip pressable !h-10" aria-pressed={d === date} onClick={() => setDate(d)}>
              {fmtDay(d)}{n > 0 && <span className="badge badge-solid tnum ml-1">{n}</span>}
            </button>
          );
        })}
      </div>

      <section className="card overflow-hidden" data-id="att-table">
        <div className="px-5 py-3 hair-b flex justify-between t-sm text-muted">
          <span>{fmtDay(date)}</span>
          <span>{t.total(rows.length - pending.length, rows.length)}</span>
        </div>
        {rows.length === 0 ? (
          <p className="p-6 text-muted">{t.empty}</p>
        ) : (
          <table className="w-full text-left">
            <thead className="t-sm text-muted">
              <tr className="hair-b">
                <th className="px-5 py-3 font-medium">{t.th.worker}</th>
                <th className="px-3 py-3 font-medium">{t.th.job}</th>
                <th className="px-3 py-3 font-medium">{t.th.shift}</th>
                <th className="px-3 py-3 font-medium">{t.th.hours}</th>
                <th className="px-3 py-3 font-medium">{t.th.status}</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="hair-b last:border-0" data-id={`att-row-${r.id}`}>
                  <td className="px-5 py-3"><span className="flex items-center gap-3"><Avatar name={r.name} size={32} /><span><b className="block">{r.name}</b>{r.nat && <span className="t-sm text-muted">{r.nat}</span>}</span></span></td>
                  <td className="px-3 py-3 t-sm">{r.job ? (lang === "ja" ? r.job.titleJa : r.job.titleEn) : "—"}</td>
                  <td className="px-3 py-3 t-sm tnum">{isNight(r.sh.start) ? t.night : t.day} · {r.sh.start}–{r.sh.end}</td>
                  <td className="px-3 py-3 tnum">{t.hrs(hoursOf(r.sh.start, r.sh.end))}</td>
                  <td className="px-3 py-3">
                    <span className={`badge ${r.sh.confirmed ? "badge-outline" : "badge-solid"}`}>{r.sh.confirmed && <Icon name="check" size={12} />}{r.sh.confirmed ? t.confirmed : t.pending}</span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    {r.sh.confirmed
                      ? <Button size="sm" variant="flat" onClick={() => s.confirmShift(r.id, date, false)}>{t.undo}</Button>
                      : <Button size="sm" onClick={() => { s.confirmShift(r.id, date); toast(t.done(1), "check-verified"); }} data-id={`btn-confirm-${r.id}`}>{t.confirm}</Button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
      <p className="t-sm text-muted"><Link href="/hr" className="underline underline-offset-4">{lang === "ja" ? "ダッシュボードへ" : "Back to overview"}</Link></p>
    </div>
  );
}
