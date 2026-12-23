"use client";
// H08 · Đẩy tin (docs/prd/L8-hr-goi-day-tin.md §6 H08). Mở từ H02, H03, H07 (`/hr/plan?boost=<jobId>`).
// Mọi giá là giá minh hoạ, thanh toán là mô phỏng (LC-12). Tin mời Zalo không nhắc quà (LC-09).
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ButtonLink, Button, Icon, InlineNote, Segmented, Dialog, Toggle, toast, Surface, PostStatusBadge } from "@vn/components/ui";
import { DEMO_PROFILE, SEED_CANDIDATES, type Profile } from "@vn/lib/data";
import { PRICES, findJob, type PostStatus } from "@vn/lib/hr-state";
import { fitOf, scoreMatch, visaGate } from "@vn/lib/scoring";
import { POST } from "@vn/lib/status";
import { simNow, useApp } from "@vn/lib/store";

/** Tập ứng viên demo ít người → nhân hệ số để ra số gần thật, luôn ghi "ước tính". */
const SCALE = 12;

const T = {
  vi: {
    title: "Đẩy tin này",
    notOpen: (st: string) => `Chỉ đẩy được tin đang tuyển. Tin này đang ở trạng thái “${st}”, mở lại trong Tin tuyển dụng trước.`,
    locked: "Đẩy tin thuộc gói Tuyển nhanh. Gói Cơ bản vẫn có đăng tin, AI xếp ứng viên, kiểm tra tư cách lưu trú và hạn 24 giờ.",
    seePlans: "So sánh gói",
    sponsored: "Tin tài trợ",
    sponsoredRules: ["Chỉ lên đầu trong nhóm đạt yêu cầu như nhau, không vượt việc hợp hơn.", "Người lao động luôn thấy nhãn “Tài trợ”.", "Không đẩy tới người có tư cách lưu trú chưa hợp."],
    period: "Thời gian tài trợ",
    days: (d: number) => `${d} ngày`,
    zalo: "Mời qua Zalo",
    zaloRules: ["Đạt phần lớn yêu cầu của tin này", "Tư cách lưu trú làm được việc này", "Chưa nộp hồ sơ vào tin này"],
    recipients: (n: number) => `Khoảng ${n} người nhận được (ước tính)`,
    already: (n: number) => `${n} người đã mời sẽ không nhận lại.`,
    quota: (n: number, q: number) => `Tháng này còn ${n} / ${q} lời mời`,
    noQuota: "Đã dùng hết lời mời tháng này. Ngày 1 tính lại (mô phỏng).",
    preview: "Xem trước tin nhắn",
    urgent: "Nhãn tuyển gấp",
    urgentNote: "Thêm nhãn “Tuyển gấp”. Thứ tự theo số yêu cầu đạt giữ nguyên.",
    gift: "Tặng người được tuyển 3 tháng HitoGo Plus",
    giftNotes: ["Mỗi người tuyển qua tin này được 3 tháng Plus (học và ôn thi).", "Người lao động chỉ biết sau khi đã nhận việc.", "Tin tuyển dụng không nhắc tới quà."],
    review: "Xem lại thay đổi",
    confirmTitle: "Xác nhận đẩy tin",
    summary: "Tóm tắt",
    on: "Bật",
    off: "Tắt",
    until: (d: string) => `tới ${d}`,
    included: "Có sẵn trong gói Tuyển nhanh",
    priceNote: (y: string) => `Tuyển nhanh ${y}/tháng, giá minh hoạ. Vẫn tính phí giới thiệu mỗi người tuyển được.`,
    simulated: "Mô phỏng, bản demo không thu tiền và không gửi tin nhắn.",
    back: "Quay lại",
    confirm: "Xác nhận",
    done: "Đã lưu cài đặt đẩy tin",
    open: "Mở tin",
  },
  ja: {
    title: "求人をブースト",
    notOpen: (st: string) => `ブーストできるのは「募集中」の求人のみです。この求人は「${st}」です。求人管理で再開してください。`,
    locked: "ブーストは「スピード採用」プランの機能です。ベーシックでも掲載・AI順位付け・在留資格確認済みの応募・24時間ルールは利用できます。",
    seePlans: "プランを比較",
    sponsored: "スポンサー表示",
    sponsoredRules: ["同じ適合度のグループ内でのみ上位に表示。より適合度の高い求人より上には出ません。", "求職者には常に「スポンサー」ラベルを表示。", "在留資格上この仕事ができない人には表示しません。"],
    period: "掲載期間",
    days: (d: number) => `${d}日間`,
    zalo: "Zaloで招待",
    zaloRules: ["この求人に「高い適合」", "在留資格がこの仕事に対応", "この求人にまだ応募していない"],
    recipients: (n: number) => `約${n}人に届きます（推定）`,
    already: (n: number) => `この求人で招待済みの${n}人には再送しません。`,
    quota: (n: number, q: number) => `今月の残り招待数 ${n} / ${q}`,
    noQuota: "今月の招待数を使い切りました。毎月1日にリセットされます（シミュレーション）。",
    preview: "招待メッセージのプレビュー",
    urgent: "急募ラベル",
    urgentNote: "「急募」ラベルを付けます。適合度による並び順は変わりません。",
    gift: "採用者にHitoGo Plus 3ヶ月をプレゼント",
    giftNotes: ["この求人で採用された人にPlus（学習・試験対策）3ヶ月分を付与。", "求職者が知るのは採用を承諾した後のみ。", "求人票にはプレゼントを一切表示しません。"],
    review: "変更内容を確認",
    confirmTitle: "ブースト内容の確認",
    summary: "概要",
    on: "オン",
    off: "オフ",
    until: (d: string) => `${d}まで`,
    included: "スピード採用プランに含まれます",
    priceNote: (y: string) => `スピード採用 ${y}/月 · 価格は例示です。採用ごとの紹介手数料は別途発生します。`,
    simulated: "シミュレーション — このデモでは実際の請求・送信は行われません。",
    back: "戻る",
    confirm: "確定する",
    done: "ブースト設定を保存しました",
    open: "求人を開く",
  },
};

const yenFmt = (n: number) => `¥${n.toLocaleString("en-US")}`;

export function BoostSheet({ open, onClose, jobId }: { open: boolean; onClose: () => void; jobId: string }) {
  const s = useApp();
  const lang = s.config.hrLang;
  const t = T[lang];
  const job = findJob(jobId, s.customJobs);
  const post = s.posts[jobId];
  const status: PostStatus = post?.status ?? "open"; // tin công khai ngoài công ty demo coi như đang tuyển
  const fast = s.hrPlan === "fast";
  const b = post?.boost ?? {};
  const now = simNow(s.clock, s.config.speed);

  const [sponsored, setSponsored] = useState(!!b.sponsored);
  const [urgent, setUrgent] = useState(!!b.urgent);
  const [gift, setGift] = useState(!!b.giftPlus);
  const [zalo, setZalo] = useState(false);
  const [days, setDays] = useState<7 | 14 | 30>(14);
  const [step, setStep] = useState<"edit" | "confirm">("edit");

  useEffect(() => {
    if (!open) return;
    setSponsored(!!b.sponsored); setUrgent(!!b.urgent); setGift(!!b.giftPlus); setZalo(false); setStep("edit");
  }, [open, jobId]); // eslint-disable-line react-hooks/exhaustive-deps

  const already = b.zaloSent ?? 0;
  const left = Math.max(0, PRICES.zaloQuota - s.zaloUsed);
  const reach = useMemo(() => {
    if (!job) return 0;
    const pool: { id: string; p: Profile }[] = [{ id: "me", p: s.profile ?? DEMO_PROFILE }, ...SEED_CANDIDATES.map((c) => ({ id: c.id, p: c.profile }))];
    const applied = new Set(s.apps.filter((a) => a.jobId === jobId).map((a) => a.candidateId));
    const n = pool.filter(({ id, p }) => !applied.has(id) && visaGate(p, job, now).pass && fitOf(scoreMatch(p, job, s.config.weights, now), s.config.threshold) === "great").length;
    return Math.max(0, n * SCALE + 13 - already);
  }, [job, jobId, s.apps, s.profile, s.config.weights, s.config.threshold, now, already]);
  const send = Math.min(reach, left);

  if (!job) return null;
  const name = lang === "ja" ? job.titleJa : job.title;
  const untilStr = new Date(now + days * 864e5).toLocaleDateString(lang === "ja" ? "ja-JP" : "vi-VN", { day: "2-digit", month: "short" });

  const save = () => {
    if (!post) s.setPostStatus(jobId, "open");
    s.setBoost(jobId, { sponsored, urgent, giftPlus: gift, until: sponsored ? now + days * 864e5 : b.until, zaloSent: already + (zalo ? send : 0) });
    if (zalo && send > 0) s.useZalo(send);
    toast(t.done, "rocket");
    onClose();
  };

  const blocked = status !== "open";
  const row = (label: string, v: boolean, extra?: string) => (
    <li className="flex items-center justify-between gap-3 py-2 hair-b last:border-0"><span>{label}</span><b className="t-sm">{v ? `${t.on}${extra ? ` · ${extra}` : ""}` : t.off}</b></li>
  );

  return (
    <Dialog
      open={open}
      onClose={onClose}
      dirty={step === "confirm" || sponsored !== !!b.sponsored || urgent !== !!b.urgent || gift !== !!b.giftPlus || zalo}
      title={step === "edit" ? t.title : t.confirmTitle}
      footer={
        blocked ? (
          <ButtonLink size="lg" variant="secondary" block href="/hr/jobs" onClick={onClose}>{lang === "ja" ? "求人管理へ" : "Về danh sách tin"}</ButtonLink>
        ) : !fast ? (
          <ButtonLink size="lg" block href="/hr/plan?change=fast" onClick={onClose}>{t.seePlans}</ButtonLink>
        ) : step === "edit" ? (
          <Button size="lg" block iconRight="arrow-right" onClick={() => setStep("confirm")}>{t.review}</Button>
        ) : (
          <div className="flex gap-2"><Button size="lg" variant="secondary" onClick={() => setStep("edit")}>{t.back}</Button><Button size="lg" className="flex-1" icon="check" onClick={save}>{t.confirm}</Button></div>
        )
      }
    >
      <Surface variant="inset" pad="sm" className="rounded-2xl mb-3">
        <p className="t-sm text-muted">{job.companyJa} · {job.company}</p>
        <p className="font-semibold">{name}</p>
        <PostStatusBadge status={status} className="mt-2" />
      </Surface>

      {blocked ? (
        <InlineNote icon="lock-01" tone="warning">{t.notOpen(POST[status][lang])}</InlineNote>
      ) : step === "confirm" ? (
        <div className="grid gap-3">
          <section>
            <h3 className="t-eyebrow mb-2">{t.summary}</h3>
            <ul>
              {row(t.sponsored, sponsored, sponsored ? t.until(untilStr) : undefined)}
              {row(t.zalo, zalo && send > 0, zalo ? t.recipients(send) : undefined)}
              {row(t.urgent, urgent)}
              {row(t.gift, gift)}
            </ul>
          </section>
          <InlineNote icon="receipt">{t.included}. {t.priceNote(yenFmt(PRICES.fastMonthly))}</InlineNote>
          <p className="t-sm text-muted">{t.simulated}</p>
        </div>
      ) : (
        <div className="grid gap-3">
          {!fast && <InlineNote icon="lock-01" tone="warning">{t.locked}</InlineNote>}
          <fieldset disabled={!fast} className={`grid gap-3 ${fast ? "" : "opacity-50"}`}>
            <Surface as="section" pad="sm">
              <div className="flex items-center justify-between gap-3"><h3 className="font-semibold flex items-center gap-2"><Icon name="trend-up-01" size={18} />{t.sponsored}</h3><Toggle checked={sponsored} onChange={setSponsored} label={t.sponsored} /></div>
              <ul className="mt-3 grid gap-2 t-sm text-muted">{t.sponsoredRules.map((r) => <li key={r} className="flex gap-2"><Icon name="check" size={16} className="text-fg shrink-0" />{r}</li>)}</ul>
              {sponsored && <div className="mt-3"><Segmented label={t.period} value={days} onChange={(v) => setDays(v)} options={[7, 14, 30].map((d) => ({ value: d as 7 | 14 | 30, label: t.days(d) }))} /></div>}
            </Surface>

            <Surface as="section" pad="sm">
              <div className="flex items-center justify-between gap-3"><h3 className="font-semibold flex items-center gap-2"><Icon name="message-chat-circle" size={18} />{t.zalo}</h3><Toggle checked={zalo && left > 0} onChange={(v) => setZalo(v && left > 0)} label={t.zalo} /></div>
              <ul className="mt-3 grid gap-2 t-sm text-muted">{t.zaloRules.map((r) => <li key={r} className="flex gap-2"><Icon name="check" size={16} className="text-fg shrink-0" />{r}</li>)}</ul>
              <p className="mt-3 font-medium">{t.recipients(send)}</p>
              {already > 0 && <p className="t-sm text-muted">{t.already(already)}</p>}
              <p className="t-sm text-muted">{left > 0 ? t.quota(left, PRICES.zaloQuota) : t.noQuota}</p>
              {zalo && (
                <div className="mt-3 rounded-2xl bg-subtle p-3 t-sm">
                  <p className="t-eyebrow mb-1">{t.preview}</p>
                  <p><b>HitoGo</b>: Việc mới hợp tay nghề của bạn, {job.title} tại {job.company}. Lương giờ ¥{job.hourly.toLocaleString("en-US")}. Xem chi tiết và mức phù hợp trong app.</p>
                  <Link href={`/worker/jobs/${job.id}`} className="underline underline-offset-2 mt-1 inline-block" target="_blank">{t.open}</Link>
                </div>
              )}
            </Surface>

            <Surface as="section" pad="sm">
              <div className="flex items-center justify-between gap-3"><h3 className="font-semibold flex items-center gap-2"><Icon name="zap" size={18} />{t.urgent}</h3><Toggle checked={urgent} onChange={setUrgent} label={t.urgent} /></div>
              <p className="mt-2 t-sm text-muted">{t.urgentNote}</p>
            </Surface>

            <Surface as="section" pad="sm">
              <div className="flex items-center justify-between gap-3"><h3 className="font-semibold flex items-center gap-2"><Icon name="graduation-hat" size={18} />{t.gift}</h3><Toggle checked={gift} onChange={setGift} label={t.gift} /></div>
              <ul className="mt-3 grid gap-2 t-sm text-muted">{t.giftNotes.map((r) => <li key={r} className="flex gap-2"><Icon name="info-circle" size={16} className="text-fg shrink-0" />{r}</li>)}</ul>
            </Surface>
          </fieldset>
          <p className="t-sm text-muted">{t.priceNote(yenFmt(PRICES.fastMonthly))}</p>
        </div>
      )}
    </Dialog>
  );
}
