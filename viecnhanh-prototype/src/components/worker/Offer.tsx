"use client";
// Lời mời nhận việc: bật lên khi mở app, rồi còn lại ở banner trang chủ, chuông và thẻ ở "Hồ sơ đã gửi" cho tới khi trả lời.
import Link from "next/link";
import { useEffect, useState } from "react";
import { Button, ButtonLink, Dialog, Icon, toast } from "@vn/components/ui";
import { JobTitle, jobPlace } from "@vn/components/JobSummaryCard";
import type { Job } from "@vn/lib/data";
import { findJob } from "@vn/lib/hr-state";
import { useLang, useT } from "@vn/lib/i18n";
import { takeHome, yen } from "@vn/lib/pay";
import { OFFER_MS, appState } from "@vn/lib/status";
import { urlParam, useApp, useNow, type Application } from "@vn/lib/store";

/** 45:59 = 45 giờ 59 phút. */
const hm = (ms: number) => { const m = Math.max(0, Math.floor(ms / 6e4)); return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; };

/** Các lời mời đang chờ trả lời, gần hết hạn nhất đứng đầu. */
export function useOffers() {
  const now = useNow(1000);
  const apps = useApp((s) => s.apps);
  const custom = useApp((s) => s.customJobs);
  return apps
    .filter((a) => a.candidateId === "me" && appState(a, a.status, now) === "offer")
    .map((a) => ({ a, job: findJob(a.jobId, custom)!, left: hm(a.offerAt! + OFFER_MS - now) }))
    .sort((x, y) => x.a.offerAt! - y.a.offerAt!);
}

/** Nút nhận / từ chối, mỗi bên hỏi lại 1 lần trước khi chốt. */
function useAnswer(a: Application, job: Job, after?: () => void) {
  const t = useT();
  const accept = useApp((s) => s.acceptOffer);
  const decline = useApp((s) => s.declineOffer);
  const [ask, setAsk] = useState<null | "accept" | "decline">(null);
  const close = () => setAsk(null);
  const sheet = (
    <Dialog open={!!ask} onClose={close} title={ask === "decline" ? t("Từ chối lời mời này?", "この内定を辞退しますか？", "Decline this offer?") : t(`Nhận việc ở ${job.company}?`, `${job.company}に入社しますか？`, `Accept the job at ${job.company}?`)}
      footer={
        <div className="dialog-actions">
          {ask === "decline"
            ? <Button block variant="outline" size="lg" onClick={() => { decline(a.id); close(); after?.(); toast(t("Đã từ chối lời mời", "内定を辞退しました", "Offer declined"), "x-circle"); }}>{t("Từ chối lời mời", "辞退する", "Decline offer")}</Button>
            : <Button block size="lg" data-id="btn-accept-confirm" onClick={() => { accept(a.id); close(); after?.(); toast(t("Đã nhận việc. HitoGo báo cho nhà máy rồi", "入社を承諾しました。工場に連絡しました", "Accepted. The plant has been told"), "check-verified"); }}>{t("Nhận việc này", "入社を承諾する", "Accept this job")}</Button>}
          <Button block variant="secondary" onClick={close}>{t("Để sau", "あとで", "Not now")}</Button>
        </div>
      }>
      <p className="text-muted">{ask === "decline"
        ? t("Nhà máy sẽ mời người khác. Bạn vẫn nộp được việc khác.", "工場は他の候補者に声をかけます。他の求人には応募できます。", "The plant will invite someone else. You can still apply elsewhere.")
        : t("Nhận rồi thì HitoGo báo nhà máy chuẩn bị hợp đồng và giấy tờ visa. Các hồ sơ khác của bạn vẫn giữ nguyên.", "承諾すると、工場が契約書と在留手続きの準備を始めます。他の応募はそのまま残ります。", "The plant then prepares your contract and visa papers. Your other applications stay open.")}</p>
    </Dialog>
  );
  return { setAsk, sheet };
}

function Summary({ a, job, left }: { a: Application; job: Job; left: string }) {
  const t = useT();
  const lang = useLang();
  const relocate = useApp((s) => s.profile?.relocate ?? true);
  const start = a.startDate && new Date(a.startDate).toLocaleDateString(lang === "ja" ? "ja-JP" : "vi-VN", { day: "numeric", month: "numeric" });
  return (
    <div className="grid gap-3">
      <div><JobTitle job={job} /><p className="t-sm text-muted mt-1">{job.company}, {jobPlace(job, lang)}</p></div>
      <p><span className="t-num">{yen(takeHome(job, relocate).net)}</span> <span className="text-muted">{t("về tay/tháng, ước tính", "手取り/月（目安）", "take-home/mo, est.")}</span></p>
      {start && <p>{t(`Đi làm từ ${start}, dự kiến`, `${start}から勤務（予定）`, `Starts ${start}, estimated`)}</p>}
      <p className="justify-self-start inline-flex items-center gap-2 rounded-full bg-surface min-h-8 px-3 py-1 t-sm font-medium"><Icon name="clock" size={16} />{t("Trả lời trong", "回答期限まで", "Reply within")} <b className="tnum">{left}</b></p>
    </div>
  );
}

/** Dùng ở "Hồ sơ đã gửi": chi tiết việc nằm ngay bên dưới nên không có link sang trang chi tiết (QC 2026-12-24). */
export function OfferCard({ a, job, left }: { a: Application; job: Job; left: string }) {
  const t = useT();
  const { setAsk, sheet } = useAnswer(a, job);
  return (
    <article className="rounded-2xl bg-highlight p-[18px] grid gap-3" data-id="offer-card">
      <Summary a={a} job={job} left={left} />
      <div className="grid gap-2 lg:grid-cols-2 lg:*:first:order-2">
        <Button size="lg" block data-id="btn-accept" onClick={() => setAsk("accept")}>{t("Nhận việc này", "入社を承諾する", "Accept this job")}</Button>
        <div className="grid">
          <Button variant="secondary" block onClick={() => setAsk("decline")}>{t("Từ chối", "辞退する", "Decline")}</Button>
        </div>
      </div>
      {sheet}
    </article>
  );
}

export function OfferBanner() {
  const t = useT();
  const offers = useOffers();
  const o = offers[0];
  if (!o) return null;
  return (
    <Link href="/worker/applications" data-id="offer-banner" className="pressable flex min-h-14 items-center gap-3 rounded-full bg-highlight py-1.5 pl-5 pr-1.5">
      <span className="flex-1 min-w-0"><span className="block t-label">{t(`${o.job.company} muốn nhận bạn`, `${o.job.company}から内定が届いています`, `${o.job.company} wants to hire you`)}</span><span className="block t-sm text-muted">{t("Trả lời trong", "回答期限まで", "Reply within")} <span className="tnum">{o.left}</span></span></span>
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-cta text-on-solid"><Icon name="arrow-right" /></span>
    </Link>
  );
}

const SEEN = "hitogo-offer-seen";
/** Mở app mà đang có lời mời thì hiện ngay, mỗi lời mời 1 lần trong phiên. */
export function OfferSheet() {
  const t = useT();
  const o = useOffers()[0];
  const [open, setOpen] = useState(false);
  const id = o?.a.id;
  useEffect(() => {
    if (!id || urlParam("sheet")) return;
    try { if (sessionStorage.getItem(SEEN) === id) return; sessionStorage.setItem(SEEN, id); } catch {}
    setOpen(true);
  }, [id]);
  return o ? <Sheet key={o.a.id} o={o} open={open} onClose={() => setOpen(false)} title={t(`${o.job.company} muốn nhận bạn`, `${o.job.company}から内定が届きました`, `${o.job.company} wants to hire you`)} /> : null;
}
function Sheet({ o, open, onClose, title }: { o: ReturnType<typeof useOffers>[number]; open: boolean; onClose: () => void; title: string }) {
  const t = useT();
  const { setAsk, sheet } = useAnswer(o.a, o.job, onClose);
  return (
    <>
      <Dialog open={open} onClose={onClose} title={title}
        footer={<div className="grid gap-2">
          <Button size="lg" block onClick={() => setAsk("accept")}>{t("Nhận việc này", "入社を承諾する", "Accept this job")}</Button>
          <div className="grid grid-cols-2 gap-2">
            <ButtonLink variant="secondary" className="!px-3" href={`/worker/jobs/${o.job.id}`} onClick={onClose}>{t("Xem lại việc", "求人を見直す", "Review job")}</ButtonLink>
            <Button variant="secondary" onClick={onClose}>{t("Để sau", "あとで", "Later")}</Button>
          </div>
        </div>}>
        <div className="rounded-2xl bg-highlight p-[18px]"><Summary {...o} /></div>
      </Dialog>
      {sheet}
    </>
  );
}
