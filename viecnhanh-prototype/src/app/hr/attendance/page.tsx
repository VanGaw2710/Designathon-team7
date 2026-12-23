"use client";
// H09 · Xác nhận ca (docs/brainstorm/2026-12-20 §5.3 H6 · docs/prd/L3 §5 L3-R11): căn cứ cho "ứng lương trên ca đã làm" (PH5, LC-06).
// HR xác nhận ca → Ví ứng lương phía người lao động (/worker/wallet) cập nhật ngay (cùng store, đồng bộ tab). URL: /hr/attendance?date=YYYY-MM-DD
import Link from "next/link";
import { useEffect, useState } from "react";
import { Avatar, Button, InlineNote, toast, FilterGroup, Surface, Badge, EmptyState } from "@vn/components/ui";
import { DataTable } from "@vn/components/DataTable";
import { hrT } from "@vn/lib/hr-i18n";
import { findJob } from "@vn/lib/hr-state";
import { profileOf, urlParam, useApp } from "@vn/lib/store";

const T = {
  vi: {
    title: "Xác nhận ca làm",
    sub: "Người lao động tuyển qua HitoGo",
    why: "Xác nhận ca đã làm để người lao động nhận trước đúng phần lương đã làm. HitoGo không cho vay, khoản nhận trước trừ vào kỳ lương.",
    date: "Ngày làm",
    th: { worker: "Người lao động", job: "Việc", shift: "Ca", hours: "Số giờ", status: "Trạng thái" },
    pending: "Chờ xác nhận",
    confirmed: "Đã xác nhận",
    confirm: "Xác nhận",
    undo: "Bỏ xác nhận",
    confirmAll: (n: number) => `Xác nhận tất cả (${n})`,
    upload: "Nhập file chấm công",
    uploadNote: "Mô phỏng, không đọc file thật",
    imported: "Đã khớp file chấm công (mô phỏng)",
    done: (n: number) => `Đã xác nhận ${n} ca. Ví của người lao động đã cập nhật`,
    empty: "Ngày này không có ai làm ca.",
    hrs: (h: number) => `${h} giờ`,
    night: "Ca đêm",
    day: "Ca ngày",
    total: (c: number, n: number) => `Đã xác nhận ${c} / ${n}`,
    sample: "Dữ liệu mẫu",
  },
  ja: {
    title: "シフト確認",
    sub: "HitoGo経由で採用したスタッフ",
    why: "勤務済みシフトを確認すると、スタッフは働いた分の給与だけを先に受け取れます。HitoGoは貸付を行いません。受け取った分は通常の給与日に控除されます。",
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
    empty: "この日にシフトのあるHitoGoスタッフはいません。",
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
  const fmtDay = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString(lang === "ja" ? "ja-JP" : "vi-VN", { weekday: "short", day: "2-digit", month: "2-digit" });
  const isNight = (start: string) => +start.slice(0, 2) >= 18;

  return (
    <div className="grid grid-cols-1 gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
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

      <FilterGroup data-id="att-dates" label={t.date} value={date} onChange={setDate} options={dates.map((d) => ({ value: d, label: fmtDay(d), badge: ids.reduce((c, id) => c + (s.shifts[id].some((x) => x.date === d && !x.confirmed) ? 1 : 0), 0) }))} />

      <Surface as="section" className="min-w-0 overflow-hidden" data-id="att-table">
        <div className="px-3 py-3 hair-b flex justify-between t-sm text-muted">
          <span>{fmtDay(date)}</span>
          <span>{t.total(rows.length - pending.length, rows.length)}</span>
        </div>
        <DataTable flat caption={`${t.title} · ${fmtDay(date)}`} rows={rows} rowKey={(r) => r.id} rowId={(r) => `att-row-${r.id}`} empty={<EmptyState variant="plain" live title={t.empty} />} columns={[
          { key: "worker", header: t.th.worker, rowHeader: true, cell: (r) => <span className="flex items-center gap-3"><Avatar name={r.name} size="xs" /><span><b className="block">{r.name}</b>{r.nat && <span className="t-sm text-muted">{hrT(lang).nationality[r.nat]}</span>}</span></span> },
          { key: "job", header: t.th.job, wrap: true, className: "t-sm", cell: (r) => (r.job ? (lang === "ja" ? r.job.titleJa : r.job.title) : "—") },
          { key: "shift", header: t.th.shift, className: "t-sm tnum", cell: (r) => `${isNight(r.sh.start) ? t.night : t.day} · ${r.sh.start}–${r.sh.end}` },
          { key: "hours", header: t.th.hours, className: "tnum", cell: (r) => t.hrs(hoursOf(r.sh.start, r.sh.end)) },
          { key: "status", header: t.th.status, cell: (r) => <Badge tone={r.sh.confirmed ? "outline" : "solid"} icon={r.sh.confirmed ? "check" : undefined}>{r.sh.confirmed ? t.confirmed : t.pending}</Badge> },
          { key: "action", header: t.confirm, hideHeader: true, align: "right", cell: (r) => (r.sh.confirmed
            ? <Button size="sm" variant="ghost" onClick={() => s.confirmShift(r.id, date, false)}>{t.undo}</Button>
            : <Button size="sm" onClick={() => { s.confirmShift(r.id, date); toast(t.done(1), "check-verified"); }} data-id={`btn-confirm-${r.id}`}>{t.confirm}</Button>) },
        ]} />
      </Surface>
      <p className="t-sm text-muted"><Link href="/hr" className="link-hit underline underline-offset-4">{lang === "ja" ? "候補者一覧へ" : "Về danh sách ứng viên"}</Link></p>
    </div>
  );
}
