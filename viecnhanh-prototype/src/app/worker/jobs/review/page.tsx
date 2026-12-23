"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, ButtonLink, EmptyState, InlineNote, Surface, toast } from "@vn/components/ui";
import { Checkbox } from "@vn/components/Field";
import { CriteriaTags } from "@vn/components/Criteria";
import { JobPhoto, JobTitle, jobPlace } from "@vn/components/JobSummaryCard";
import { Scanner } from "@vn/components/worker/Scanner";
import { Screen, TopBar } from "@vn/components/worker/Shell";
import { useLang, useT } from "@vn/lib/i18n";
import { takeHome, yen } from "@vn/lib/pay";
import { useBulkJobs } from "@vn/lib/rank";
import { loginThenReturn, useApp, useViewer } from "@vn/lib/store";

/** Nộp nhiều việc: xem lại từng việc trước, bỏ tích việc không muốn. */
export default function BulkReview() {
  const t = useT();
  const lang = useLang();
  const router = useRouter();
  const { p, guest } = useViewer();
  const s = useApp();
  const rows = useBulkJobs();
  const [off, setOff] = useState<string[]>([]);
  const chosen = rows.filter((r) => !off.includes(r.j.id));
  const submit = () => {
    const before = useApp.getState().apps;
    // Câu hỏi thêm của nhà máy để trống, không tự trả lời thay người lao động
    const ids = chosen.map((r) => s.apply(r.j.id)).filter((x): x is string => !!x);
    router.push("/worker/applications");
    toast(t(`Đã nộp ${ids.length} hồ sơ`, `${ids.length}件に応募しました`, `Sent ${ids.length} applications`), "check-circle", () => s.restoreApps(ids, before));
  };
  return (
    <Screen className="pb-4 max-w-[760px] lg:mx-auto">
      <TopBar back="/worker/jobs" title={t("Xem lại trước khi nộp", "応募内容の確認", "Review before applying")} />
      <div className="px-3 lg:px-0 grid gap-3">
        {!rows.length ? (
          <EmptyState icon="file-check" title={t("Không còn việc nào để nộp cùng lúc", "まとめて応募できる求人はありません", "Nothing left to apply to at once")} action={<ButtonLink variant="secondary" href="/worker/jobs">{t("Về danh sách việc", "求人一覧へ", "Back to jobs")}</ButtonLink>}>
            {t("Bạn đã nộp hết các việc đạt phần lớn yêu cầu.", "条件をほぼ満たす求人にはすべて応募済みです。", "You've applied to every job you mostly qualify for.")}
          </EmptyState>
        ) : (
          <>
            <p className="text-muted">{t("Đều đúng visa và bạn đạt phần lớn yêu cầu. Bỏ tích việc bạn không muốn nộp. Mỗi nhà máy nhận một hồ sơ riêng.", "すべて在留資格に合い、条件をほぼ満たす求人です。応募しない求人のチェックを外してください。工場ごとに個別に送信されます。", "All fit your visa and you meet most requirements. Untick any job you don't want. Each plant gets its own application.")}</p>
            {!s.scanned && !guest && <Surface as="section" pad="md" className="grid gap-3"><h2 className="t-sub">{t("Quét thẻ cư trú để nộp", "応募には在留カードが必要です", "Scan your residence card to apply")}</h2><Scanner done={false} onResult={() => s.setScanned(true)} /></Surface>}
            <ul className="grid gap-3">
              {rows.map((r) => (
                <li key={r.j.id}>
                  <Surface pad="sm">
                    <Checkbox checked={!off.includes(r.j.id)} onChange={(v) => setOff((x) => (v ? x.filter((y) => y !== r.j.id) : [...x, r.j.id]))} label={
                      <span className="flex gap-3">
                        <JobPhoto job={r.j} small className="size-14 shrink-0" />
                        <span className="grid min-w-0 gap-1">
                          <JobTitle job={r.j} as="p" className="t-h4" />
                          <span><span className="t-num-sm">{yen(takeHome(r.j, p.relocate).net)}</span> <span className="text-faint">{t("về tay/tháng", "手取り/月", "take-home/mo")}</span></span>
                          <span className="t-sm text-muted">{r.j.company}, {jobPlace(r.j, lang)}</span>
                          <CriteriaTags job={r.j} p={p} />
                        </span>
                      </span>} />
                  </Surface>
                </li>
              ))}
            </ul>
            {rows.some((r) => r.j.questions?.length) && <InlineNote>{t("Có nhà máy muốn hỏi thêm về ca đêm và cách phỏng vấn. HR sẽ hỏi bạn sau khi nhận hồ sơ.", "夜勤や面接方法について質問がある工場があります。応募後にHRから確認があります。", "Some plants have extra questions about night shifts and interviews. HR will ask you after you apply.")}</InlineNote>}
          </>
        )}
      </div>
      {rows.length > 0 && (
        <div className="dock"><div className="mx-auto max-w-[760px]">
          {guest ? <Button size="lg" block onClick={() => router.push(loginThenReturn("/worker/jobs/review"))}>{t("Đăng nhập để nộp", "ログインして応募", "Sign in to apply")}</Button>
            : <Button size="lg" block disabled={!chosen.length || !s.scanned} onClick={submit} data-id="btn-bulk-submit">{!s.scanned ? t("Quét thẻ cư trú trước", "先に在留カードを撮影", "Scan your card first") : chosen.length ? t(`Nộp ${chosen.length} hồ sơ`, `${chosen.length}件に応募する`, `Send ${chosen.length} applications`) : t("Chọn ít nhất 1 việc", "1件以上選択", "Pick at least 1 job")}</Button>}
        </div></div>
      )}
    </Screen>
  );
}
