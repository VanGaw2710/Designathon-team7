"use client";
// Chi tiết ứng viên. Màn rộng: bảng 470px bên phải danh sách. Màn hẹp: trang /hr/candidates/[id].
import { useEffect, useState } from "react";
import { Button, Dialog, Meter, Radio, RadioGroup, Segmented } from "@vn/components/ui";
import { CriteriaRows, MetCount } from "@vn/components/Criteria";
import { Field, Select } from "@vn/components/Field";
import { CandidatePills, TimeLeft, isOpen, useCandidateActions, type CandRow } from "@vn/components/hr/CandidateTable";
import { CERTS, SEED_CANDIDATES, SKILLS, VISAS, prefName, type SkillId } from "@vn/lib/data";
import { cityName } from "@vn/lib/i18n";
import { critLabel, critNote, hrT } from "@vn/lib/hr-i18n";
import { REJECT_REASONS } from "@vn/lib/labels";
import { INTERVIEW_SLOTS, fmtSlot, urlParam, useApp } from "@vn/lib/store";

export function CandidatePanel({ r, titleAs: H = "h2", preview }: { r: CandRow; titleAs?: "h1" | "h2"; preview?: boolean }) {
  const s = useApp();
  const lang = s.config.hrLang;
  const t = hrT(lang);
  const tx = (ja: string, vi: string) => (lang === "ja" ? ja : vi);
  const act = useCandidateActions();
  const { a, p, m, job, st } = r;
  const [slot, setSlot] = useState(INTERVIEW_SLOTS[0]);
  const [mode, setMode] = useState<"onsite" | "online">("onsite");
  const [declining, setDeclining] = useState(false);
  const [reason, setReason] = useState(REJECT_REASONS[0].id);
  useEffect(() => { if (urlParam("mode") === "decline") setDeclining(true); }, []);
  const markViewed = s.markViewed;
  useEffect(() => { if (!preview && a.status === "sent") markViewed(a.id); }, [preview, a.id, a.status, markViewed]);

  const open = isOpen(st);
  const me = a.candidateId === "me";
  const note = SEED_CANDIDATES.find((c) => c.id === a.candidateId)?.note;
  const safety = me ? s.safetyDone : !!s.seedSafety[a.candidateId];
  const answers = (job.questions ?? []).filter((q) => a.answers?.[q.id]);
  const own = [p.otherSkills?.trim(), p.otherCerts?.trim()].filter(Boolean).join(", ");
  const facts: [string, string][] = [
    [tx("国籍", "Quốc tịch"), t.nationality[p.nationality]],
    [tx("在留期限", "Hạn lưu trú"), p.cardExpiry.split("-").reverse().join("/")],
    [tx("在留カード", "Thẻ cư trú"), !me || s.scanned ? tx("ICチップ照合済み", "Đã khớp chip IC") : tx("未スキャン、入社時に確認", "Chưa quét, kiểm tra khi vào làm")],
    [tx("就労制限", "Giới hạn làm việc"), VISAS[p.visa].weeklyHourCap ? tx(`週${VISAS[p.visa].weeklyHourCap}時間まで`, `Tối đa ${VISAS[p.visa].weeklyHourCap} giờ/tuần`) : tx("なし", "Không")],
    [tx("スキル", "Tay nghề"), [...(Object.keys(p.skills) as SkillId[]).map((k) => `${SKILLS[k][lang]} ${t.years(p.skills[k] ?? 0)}`), ...p.certs.map((c) => CERTS[c][lang])].join(tx("、", ", "))],
    ...(own ? [[tx("本人申告（未評価）", "Tự khai (chưa tính điểm)"), own] as [string, string]] : []),
    [tx("現住所", "Nơi ở"), `${p.city ? cityName(p.city, lang) : prefName(p.prefecture, lang === "ja")}${p.relocate ? tx("、入寮可", ", ở được ký túc xá") : ""}`],
    [tx("開始可能日", "Đi làm được"), t.days(p.availableInDays)],
    [tx("安全衛生教育", "Học an toàn"), safety ? tx("修了", "Đã xong") : tx("初出勤前に受講", "Học trước ca đầu")],
    [tx("応募日時", "Nộp lúc"), new Date(a.appliedAt).toLocaleString(tx("ja-JP", "vi-VN"), { day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" })],
  ];

  return (
    <article className="flex flex-col min-h-0 h-full" data-id="candidate-panel" aria-label={p.name}>
      <div className="grid gap-4 p-4 min-h-0 flex-1 overflow-y-auto content-start">
        <header className="grid gap-3 justify-items-start">
          <div className="flex w-full items-center justify-between gap-3">
            <MetCount job={job} p={p} m={m} />
            {(open || st === "offer") && <TimeLeft r={r} lang={lang} urgent={open && r.left < s.config.reminderH * 36e5} />}
          </div>
          <H className="t-h3">{p.name}</H>
          <CandidatePills r={r} lang={lang} />
          <p className="t-sm text-muted"><span lang="ja">{job.titleJa}</span>{lang === "vi" && <span className="block">{job.title}</span>}</p>
        </header>

        <section aria-labelledby="cp-crit" className="grid gap-2">
          <h3 id="cp-crit" className="t-label">{tx("応募条件との照合", "So với yêu cầu của tin")}</h3>
          <CriteriaRows job={job} p={p} m={m} />
        </section>
        <section aria-label={tx("AIの採点内訳", "Điểm AI từng mục")} className="grid gap-3">
          {m.criteria.map((c, i) => (
            <div key={c.key} className="grid gap-1.5">
              <p className="flex justify-between gap-3 t-label"><span>{critLabel(lang, c.key)}</span><span className="tnum">{c.points}/{c.weight}</span></p>
              <Meter value={c.weight ? (c.points / c.weight) * 100 : 0} label={critLabel(lang, c.key)} valueText={`${c.points}/${c.weight}`} delay={i * 0.06} />
              <p className="t-sm text-muted">{critNote(lang, c, p, job)}</p>
            </div>
          ))}
        </section>

        {(note || answers.length > 0) && (
          <section className="grid gap-3" aria-label={tx("本人のコメント", "Lời của ứng viên")}>
            {note && (
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl bg-subtle p-3"><p className="t-sm font-semibold text-muted">{tx("本人の原文（ベトナム語）", "Lời gốc, tiếng Việt")}</p><p lang="vi">{note.vi}</p></div>
                <div className="rounded-2xl bg-subtle p-3"><p className="t-sm font-semibold text-muted">{tx("AI翻訳（日本語）", "AI dịch, tiếng Nhật")}</p><p lang="ja">{note.ja}</p></div>
              </div>
            )}
            {answers.map((q) => {
              const o = q.options.find((x) => x.vi === a.answers?.[q.id]);
              return <div key={q.id} className="well p-3"><p className="t-sm text-muted">{q[lang]}</p><p className="font-medium">{o?.[lang] ?? a.answers![q.id]}</p></div>;
            })}
          </section>
        )}

        <dl className="grid gap-3">
          {facts.map(([k, v]) => <div key={k} className="grid grid-cols-[120px_minmax(0,1fr)] gap-3"><dt className="t-sm text-muted">{k}</dt><dd className="t-label">{v}</dd></div>)}
        </dl>

        {open && (
          <section className="grid gap-3" aria-label={tx("面接の設定", "Lịch phỏng vấn")}>
            <Field label={tx("面接日時", "Giờ phỏng vấn")}>
              <Select value={slot} onChange={(e) => setSlot(e.target.value)}>{INTERVIEW_SLOTS.map((d) => <option key={d} value={d}>{fmtSlot(d, lang)}</option>)}</Select>
            </Field>
            <Segmented label={tx("面接方法", "Cách phỏng vấn")} value={mode} onChange={setMode} options={[{ value: "onsite", label: tx("工場で", "Tại nhà máy") }, { value: "online", label: tx("Zalo通話", "Gọi Zalo") }]} />
          </section>
        )}
        {a.interview && !open && <p className="well p-3"><span className="block t-sm text-muted">{tx("面接", "Phỏng vấn")}</span>{fmtSlot(a.interview.slot, lang)}, {a.interview.mode === "onsite" ? tx("工場で", "tại nhà máy") : tx("Zalo通話", "gọi Zalo")}</p>}
        {st === "rejected" && <p className="well p-3"><span className="block t-sm text-muted">{tx("見送りの理由", "Lý do không chọn")}</span>{REJECT_REASONS.find((x) => x.id === a.rejectReason)?.[lang]}</p>}
      </div>

      {(open || st === "approved") && (
        <footer className="grid gap-2 p-3 border-t border-hair bg-surface">
          {open ? <Button size="lg" block data-id="btn-invite" onClick={() => act.invite([r], slot, mode)}>{t.invite}</Button> : <Button size="lg" block data-id="btn-offer" onClick={() => act.offer(r)}>{t.offer}</Button>}
          <Button block variant="ghost" onClick={() => setDeclining(true)}>{t.decline}</Button>
        </footer>
      )}

      <Dialog open={declining && (open || st === "approved")} onClose={() => setDeclining(false)} title={tx("理由を選んでください", "Chọn lý do")}
        footer={<div className="grid gap-2"><Button size="lg" block onClick={() => { setDeclining(false); act.decline(r, reason); }}>{tx("結果を送る", "Gửi kết quả")}</Button><Button block variant="secondary" onClick={() => setDeclining(false)}>{tx("戻る", "Quay lại")}</Button></div>}>
        <p className="text-muted mb-3">{tx("候補者にはベトナム語で伝わります。", "Ứng viên nhận được bằng tiếng Việt.")}</p>
        <RadioGroup label={tx("見送りの理由", "Lý do không chọn")} value={reason} onChange={setReason} className="grid gap-2">
          {REJECT_REASONS.map((x) => <Radio key={x.id} value={x.id} className="option-card pressable">{x[lang]}{lang === "ja" && <span className="block t-sm" lang="vi">{x.vi}</span>}</Radio>)}
        </RadioGroup>
      </Dialog>
    </article>
  );
}
