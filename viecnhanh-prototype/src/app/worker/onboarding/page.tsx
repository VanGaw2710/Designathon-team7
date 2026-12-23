"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useRef, useState } from "react";
import { IconButton, Button, Icon, InlineNote, Picker, Toggle, toast, Chip, Dialog, Radio, RadioGroup, Surface, Step, Stepper, stepAt } from "@vn/components/ui";
import { Field, FileDrop, Input, NumberStepper } from "@vn/components/Field";
import { Scanner } from "@vn/components/worker/Scanner";
import { CERTS, CITIES, JLPT, PREFECTURES, SKILLS, START_OPTIONS, VISAS, prefName, type CertId, type CityId, type Job, type Profile, type SkillId, type VisaId } from "@vn/lib/data";
import { cityName, useLang, useT } from "@vn/lib/i18n";
import { norm } from "@vn/lib/search";
import { visaGate } from "@vn/lib/scoring";
import { useApp, useJobs } from "@vn/lib/store";
import { enter, useGSAP } from "@vn/lib/motion";

// Draft lets JLPT start unanswered; workPrefs undefined = chưa trả lời, [] = ở đâu cũng được (mentor M3: no silent defaults).
type Draft = Omit<Profile, "jlpt"> & { jlpt: number | null };
const EMPTY: Draft = { name: "", nationality: "VN", visa: "ssw1_mfg", cardExpiry: "", skills: {}, certs: [], jlpt: null, availableInDays: 30, relocate: true, province: "" };
const toProfile = (d: Draft): Profile => ({ ...d, jlpt: d.jlpt ?? 0 });

export default function Page() {
  return <Suspense><Onboarding /></Suspense>;
}

function Onboarding() {
  const router = useRouter();
  const params = useSearchParams();
  const edit = params.get("edit") === "1";
  const startStep = Math.min(2, Math.max(0, Number(params.get("step")) || 0));
  const { profile, auth, scanned, setScanned, setProfile } = useApp();
  const jobs = useJobs();
  const lang = useLang();
  const t = useT();
  const years = (v: number) => (v === 0 ? t("< 1 năm", "1年未満", "< 1 yr") : lang === "ja" ? `${v}年` : lang === "en" ? `${v} ${v === 1 ? "yr" : "yrs"}` : `${v} năm`);
  // A scan survives reloads (persisted flag), so re-seed what it read.
  const [p, setP] = useState<Draft>(() => (profile ? { ...profile, province: profile.province ?? "" } : null) ?? { ...EMPTY, name: auth?.name || (scanned ? "Nguyễn Tuấn Anh" : ""), ...(scanned ? { visa: "ssw1_mfg", cardExpiry: "2028-03-31" } : {}) });
  const [step, setStep] = useState(startStep);
  const [manual, setManual] = useState(edit || scanned);
  const stage = useRef<HTMLDivElement>(null);
  const dir = useRef(1);
  const set = (patch: Partial<Draft>) => setP((x) => ({ ...x, ...patch }));
  const [upload, setUpload] = useState<{ state: "idle" | "busy" | "ok" | "error"; name?: string }>({ state: "idle" });
  // Chọn chip chứng chỉ → mở luôn hộp chọn file ảnh/PDF của chứng chỉ đó.
  const certFile = useRef<HTMLInputElement>(null);

  useGSAP(() => { enter("[data-step] > *", { x: 28 * dir.current }, { stagger: 0.05, duration: 0.7 }); }, { scope: stage, dependencies: [step] });

  const go = (n: number) => { dir.current = n > step ? 1 : -1; setStep(n); window.scrollTo({ top: 0 }); };
  const visaOk = !!p.visa && !!p.cardExpiry && !!p.name.trim();
  const whereOk = !!p.prefecture && !!p.workPrefs;
  const homeCities = (Object.keys(CITIES) as CityId[]).filter((c) => CITIES[c].pref === p.prefecture);
  const skillCount = Object.keys(p.skills).length + (p.otherSkills?.trim() ? 1 : 0);
  const legalJobs = jobs.filter((j) => visaGate(toProfile(p), j).pass).length;
  // Concrete reason (e.g. 28h/week cap) instead of a generic "contact support".
  const gateWhy = (() => { const g = visaGate(toProfile(p), jobs[0]); return g.pass ? "" : g.reason; })();
  const titles = [
    t("Tư cách lưu trú của bạn?", "在留資格は？", "What is your visa status?"),
    t("Bạn làm được việc gì?", "できる作業は？", "What factory skills do you have?"),
    t("Bạn đi làm được từ ngày nào, ở đâu?", "いつから・どこで働けますか？", "When can you start, and where?"),
  ];
  const subs = [
    t("Quét thẻ cư trú để AI chỉ gợi ý việc bạn được phép làm.", "在留カードを読み取り、就労可能な求人だけを表示します。", "Scan your residence card so AI only recommends jobs your visa allows."),
    t("Chọn kỹ năng, số năm kinh nghiệm và chứng chỉ bạn có.", "経験のある作業・年数・資格を選んでください。", "Pick your skills, years of experience, and any certificates."),
    t("Để tìm nhà máy cần người đúng lúc, đúng nơi.", "時期と場所の合う工場を探します。", "So we find plants hiring at the right time and place."),
  ];

  const finish = () => {
    setProfile(toProfile(p));
    if (edit) toast(t("Đã lưu, AI chấm lại các việc rồi", "保存しました。条件を照合し直しました", "Saved. Requirements rechecked"), "check-circle");
    router.push(edit ? "/worker/profile" : "/worker/analyzing");
  };

  const startOptText = (days: number, vi: string, sub: string) => {
    if (days === 0) return { label: t(vi, "すぐ", "Immediately"), sub: t(sub, "今週中", "this week") };
    if (days === 14) return { label: t(vi, "2週間後", "2 weeks"), sub: t(sub, "退職届後", "after notice") };
    if (days === 30) return { label: t(vi, "1ヶ月後", "1 month"), sub: t(sub, "30日前通知", "30-day notice") };
    return { label: t(vi, "2ヶ月以上", "2+ months"), sub: t(sub, "急がない", "flexible") };
  };

  return (
    <div className="min-h-dvh flex flex-col mx-auto w-full max-w-[640px]">
      <header className="sticky top-0 z-20 bg-canvas px-2 md:px-0">
        <div className="h-12 flex items-center gap-2">
          <IconButton variant="secondary" icon={step ? "arrow-left" : "x-medium"} label={step ? t("Câu trước", "前へ", "Previous step") : t("Thoát", "閉じる", "Exit")} onClick={() => (step > 0 ? go(step - 1) : router.push(edit ? "/worker/profile" : "/worker/jobs"))} />
          <div className="flex-1 px-2">
            <Stepper variant="bar" label={t(`Câu ${step + 1} trên 3`, `ステップ ${step + 1} / 3`, `Step ${step + 1} of 3`)}>
              {[0, 1, 2].map((i) => <Step key={i} hideLabel state={stepAt(i, step)} label={t(`Câu ${i + 1}`, `ステップ ${i + 1}`, `Step ${i + 1}`)} />)}
            </Stepper>
          </div>
          <span className="t-sm tnum text-muted w-12 text-right pr-2">{step + 1}/3</span>
        </div>
      </header>

      <div ref={stage} className="flex-1 px-3 md:px-0 pt-3 pb-32 overflow-x-clip">
        <div key={step} data-step>
          <p className="t-eyebrow mb-3">{t(`Câu ${step + 1}`, `質問 ${step + 1}`, `Step ${step + 1}`)}</p>
          <h1 className="t-h2">{titles[step]}</h1>
          <p className="t-lg text-muted mt-2 mb-4">{subs[step]}</p>

          {step === 0 && (
            <div className="grid gap-3">
              {!edit && (
                <Scanner
                  done={scanned}
                  onResult={(r) => {
                    setScanned(true);
                    setManual(true);
                    set({ name: p.name || "Nguyễn Tuấn Anh", visa: r.visa, cardExpiry: r.cardExpiry });
                  }}
                />
              )}
              {!edit && <p className="t-sm text-muted -mt-2">{t("Không bắt buộc lúc này. Bạn có thể chụp sau, khi ứng tuyển.", "今は必須ではありません。応募時に撮影することもできます。", "Optional right now. You can scan later when you apply.")}</p>}
              {!manual ? (
                <Button variant="secondary" className="justify-self-start" icon="edit-02" onClick={() => setManual(true)}>{t("Nhập tay", "手入力", "Enter manually")}</Button>
              ) : (
                <Surface pad="md" className="grid gap-3">
                  {scanned && <p className="t-sm font-semibold flex items-center gap-2"><Icon name="stars-01" solid size={16} />{t("AI đã điền từ thẻ. Bạn kiểm tra lại giúp nhé.", "AIがカードから読み取りました。内容をご確認ください。", "AI filled details from your card. Please review.")}</p>}
                  <Field label={t("Họ tên", "氏名", "Full name")}>
                    <Input autoComplete="name" value={p.name} onChange={(e) => set({ name: e.target.value })} placeholder="Nguyễn Văn A" />
                  </Field>
                  <Field id="vs" label={t("Tư cách lưu trú (在留資格)", "在留資格", "Residence status (在留資格)")}>
                    <Picker label={t("Tư cách lưu trú", "在留資格", "Residence status")} searchable value={p.visa} onChange={(v) => set({ visa: v })}
                      options={(Object.keys(VISAS) as VisaId[]).map((v) => ({ value: v, label: VISAS[v][lang], sub: lang === "ja" ? VISAS[v].en : VISAS[v].ja }))} />
                  </Field>
                  <Field label={t("Hạn thẻ cư trú", "在留期限", "Residence card expiry")}>
                    <Input type="date" className="tnum" value={p.cardExpiry} onChange={(e) => set({ cardExpiry: e.target.value })} />
                  </Field>
                  <Field label={t("Đang làm ở công ty nào?", "現在の勤務先", "Current employer")} optional={t("không bắt buộc", "任意", "optional")} hint={t("Chỉ để không ghép bạn với người cùng công ty. Không ai thấy thông tin này.", "同じ会社の先輩と繋がらないようにするためのみに使用します。他者には非公開です。", "Only used so we don't pair you with peers at the same company. Never shown.")}>
                    <Input value={p.currentCompany ?? ""} onChange={(e) => set({ currentCompany: e.target.value || undefined })} placeholder={t("Ví dụ: Kariya Parts", "例：Kariya Parts", "e.g. Kariya Parts")} />
                  </Field>
                  {visaOk && (
                    <InlineNote icon={legalJobs ? "shield-tick" : "alert-triangle"} tone={legalJobs ? "neutral" : "warning"}>
                      {legalJobs ? (
                        <><b>{t(`Visa cho phép làm ${legalJobs}/${jobs.length} việc đang tuyển.`, `この在留資格で${legalJobs}/${jobs.length}件に応募できます。`, `Your visa qualifies for ${legalJobs}/${jobs.length} open jobs.`)}</b> {t("Việc chưa hợp visa có nhãn riêng và xếp cuối.", "在留資格に合わない求人は印を付けて最後に表示します。", "Jobs that don't match are labelled and listed last.")}</>
                      ) : (
                        <>
                          <b>{t("Visa này chưa làm được các việc toàn thời gian đang tuyển.", "この在留資格では掲載中の正社員求人に就労できません。", "This visa does not permit the full-time jobs currently listed.")}</b>
                          <span className="block mt-1">{gateWhy}</span>
                          <span className="block mt-1">
                            {p.visa === "student"
                              ? t("HitoGo sẽ báo bạn qua Zalo khi có việc làm thêm dưới 28 giờ/tuần.", "週28時間以内のアルバイト求人が出たらZaloでお知らせします。", "HitoGo will message you on Zalo when under-28h/week part-time roles open.")
                              : t("Nhân viên tiếng Việt có thể hướng dẫn bạn đổi sang Kỹ năng đặc định (thi kỹ năng + tiếng Nhật).", "特定技能への切り替え（技能・日本語試験）についてスタッフが案内できます。", "Our staff can guide you on switching to SSW (skills + Japanese exam).")}
                          </span>
                          <span className="mt-3 flex flex-wrap gap-2">
                            <Button size="sm" icon="message-chat-circle" onClick={() => toast(t("Đã gửi yêu cầu · nhân viên tiếng Việt nhắn bạn qua Zalo trong ngày", "相談を送信しました · 本日中にZaloでご連絡します", "Request sent · staff will message you on Zalo today"), "message-chat-circle")}>{t("Nhận tư vấn qua Zalo", "Zaloで相談する", "Get help on Zalo")}
                            </Button>
                            <Button size="sm" variant="secondary" onClick={() => { const pick = document.getElementById("vs"); pick?.focus(); pick?.click(); }}>{t("Chọn lại visa", "在留資格を変更", "Change visa")}</Button>
                          </span>
                        </>
                      )}
                    </InlineNote>
                  )}
                </Surface>
              )}
            </div>
          )}

          {step === 1 && (
            <div className="grid gap-7">
              <fieldset>
                <legend className="label mb-3">{t("Kỹ năng · chọn tất cả việc bạn đã làm", "スキル · 経験した作業をすべて選択", "Skills · select all work you have done")}</legend>
                <div className="flex flex-wrap gap-2">
                  {(Object.keys(SKILLS) as SkillId[]).map((s) => {
                    const on = p.skills[s] !== undefined;
                    return (
                      <Chip key={s} selected={on} icon={on ? "check" : undefined} onClick={() => {
                        const next = { ...p.skills };
                        if (on) delete next[s]; else next[s] = 1;
                        set({ skills: next });
                      }}>
                        {SKILLS[s][lang]}
                      </Chip>
                    );
                  })}
                  <Chip selected={p.otherSkills !== undefined} icon={p.otherSkills !== undefined ? "check" : "plus"} onClick={() => set({ otherSkills: p.otherSkills === undefined ? "" : undefined })}>
                    {t("Khác", "その他", "Other")}
                  </Chip>
                </div>
                {p.otherSkills !== undefined && (
                  <Input autoFocus className="mt-3" aria-label={t("Kỹ năng khác", "その他のスキル", "Other skills")} placeholder={t("Ví dụ: Vận hành máy dập, lái cẩu trục…", "例：プレス機操作、天井クレーン…", "e.g. Stamping press, overhead crane…")} value={p.otherSkills} onChange={(e) => set({ otherSkills: e.target.value })} />
                )}
              </fieldset>

              {skillCount > 0 && (
                <Surface className="p-2">
                  <p className="label px-3 pt-2 pb-1">{t("Số năm kinh nghiệm", "経験年数", "Years of experience")}</p>
                  {(Object.keys(p.skills) as SkillId[]).map((s) => (
                    <div key={s} className="flex items-center justify-between gap-3 px-3 py-2 hair-b last:border-0">
                      <span className="font-medium">{SKILLS[s][lang]} {lang !== "ja" && <span className="t-sm text-muted">{SKILLS[s].ja}</span>}</span>
                      <NumberStepper max={10} format={years} lessLabel={t("Bớt 1 năm", "1年減らす", "Decrease 1 year")} moreLabel={t("Thêm 1 năm", "1年増やす", "Increase 1 year")} value={p.skills[s] ?? 1} onChange={(v) => set({ skills: { ...p.skills, [s]: v } })} label={t(`Số năm ${SKILLS[s][lang]}`, `${SKILLS[s].ja}の経験年数`, `Years of ${SKILLS[s].en}`)} />
                    </div>
                  ))}
                </Surface>
              )}

              <fieldset>
                <legend className="label mb-1">{t("Chứng chỉ · không bắt buộc", "資格 · 任意", "Certificates · optional")}</legend>
                <p className="t-sm text-muted mb-3">
                  {t("Chứng chỉ giúp nhà máy tin tay nghề của bạn hơn.", "資格があると工場側がスキルを評価しやすくなります。", "Certificates give factories stronger proof of your skills.")}
                </p>
                <div className="flex flex-wrap gap-2">
                  {(Object.keys(CERTS) as CertId[]).map((c) => {
                    const on = p.certs.includes(c);
                    return (
                      <Chip key={c} selected={on} icon={on ? "check" : "certificate"} onClick={() => { set({ certs: on ? p.certs.filter((x) => x !== c) : [...p.certs, c] }); if (!on) certFile.current?.click(); }}>
                        {CERTS[c][lang]}
                      </Chip>
                    );
                  })}
                  <Chip selected={p.otherCerts !== undefined} icon={p.otherCerts !== undefined ? "check" : "plus"} onClick={() => set({ otherCerts: p.otherCerts === undefined ? "" : undefined })}>
                    {t("Chứng chỉ khác", "その他の資格", "Other certificate")}
                  </Chip>
                </div>
                {p.otherCerts !== undefined && (
                  <Input autoFocus className="mt-3" aria-label={t("Chứng chỉ khác", "その他の資格", "Other certificate")} placeholder={t("Ví dụ: Chứng chỉ điện, an toàn hoá chất…", "例：電気工事士、有機溶剤作業主任者…", "e.g. Electrical license, chemical safety…")} value={p.otherCerts} onChange={(e) => set({ otherCerts: e.target.value })} />
                )}
                <FileDrop className="mt-3" accept="image/*,application/pdf" inputRef={certFile} state={upload.state} detail={upload.name ?? t("Ảnh rõ 4 góc · JPG, PNG hoặc PDF", "四隅が写った写真 · JPG, PNG, PDF", "All 4 corners clear · JPG, PNG or PDF")} retry={t("Thử lại", "再試行", "Retry")}
                  title={upload.state === "busy"
                        ? t("Đang tải lên…", "アップロード中…", "Uploading…")
                        : upload.state === "ok"
                          ? t("Đã thêm · AI chấm lại khi bạn lưu", "追加済み · 保存時にAIが再判定します", "Added · AI rescores when saved")
                          : upload.state === "error"
                            ? t("Tải lên chưa được · ảnh quá 8 MB", "アップロード失敗 · 8MB超", "Upload failed · file over 8 MB")
                            : t("Chụp hoặc chọn ảnh chứng chỉ", "資格証を撮影または選択", "Take or upload certificate photo")}
                  onPick={(f) => {
                    setUpload({ state: "busy", name: f.name });
                    // Demo: files over 8 MB fail so the error state is reachable.
                    setTimeout(() => setUpload({ state: f.size > 8e6 ? "error" : "ok", name: f.name }), 900);
                  }} />
              </fieldset>

              <Field label={t("Tiếng Nhật (JLPT / JFT)", "日本語レベル (JLPT / JFT)", "Japanese level (JLPT / JFT)")}>
                <Picker label={t("Trình độ tiếng Nhật", "日本語レベル", "Japanese level")} value={p.jlpt === null ? "" : String(p.jlpt)} onChange={(v) => set({ jlpt: Number(v) })} placeholder={t("Chọn trình độ…", "レベルを選択…", "Select level…")}
                  options={JLPT.map((l, i) => ({ value: String(i), label: i === 0 ? t("Chưa có", "なし", "None") : l, sub: i === 0 ? t("Chưa thi JLPT / JFT", "未受験", "Haven't taken JLPT / JFT") : undefined }))} />
              </Field>
            </div>
          )}

          {step === 2 && (
            <div className="grid gap-7">
              <fieldset>
                <legend className="label mb-3">{t("Bạn bắt đầu làm được từ", "いつから勤務できますか", "When can you start?")}</legend>
                <RadioGroup label={t("Bạn bắt đầu làm được từ", "いつから勤務できますか", "When can you start?")} value={p.availableInDays} onChange={(v) => set({ availableInDays: v })} className="grid grid-cols-2 gap-2">
                  {START_OPTIONS.map((o) => {
                    const txt = startOptText(o.days, o.vi, o.sub);
                    return (
                      <Radio key={o.days} value={o.days}
                        className="option-card pressable">
                        <span className="t-sub block">{txt.label}</span>
                        <span className="t-sm text-muted">{txt.sub}</span>
                      </Radio>
                    );
                  })}
                </RadioGroup>
              </fieldset>
              <div className="grid gap-3">
                <Field label={t("Bạn đang ở tỉnh nào?", "お住まいの都道府県", "Which prefecture do you live in?")}>
                  <Picker label={t("Tỉnh đang ở", "お住まいの都道府県", "Home prefecture")} searchable placeholder={t("Chọn tỉnh", "都道府県を選択", "Pick a prefecture")} value={p.prefecture ?? ""} onChange={(v) => set({ prefecture: v, city: undefined })}
                    options={PREFECTURES.map((x) => (lang === "ja" ? { value: x.id, label: x.ja, sub: x.id } : { value: x.id, label: x.id, sub: x.ja }))} />
                </Field>
                {homeCities.length > 0 && (
                  <Field label={t("Thành phố", "市区町村", "City")} optional={t("không bắt buộc", "任意", "optional")} hint={t("Có thành phố thì HitoGo tính được quãng đường đi làm.", "通勤距離の計算に使います。", "Lets HitoGo work out your commute.")}>
                    <Picker<CityId> label={t("Thành phố", "市区町村", "City")} searchable placeholder={t("Chọn thành phố", "市区町村を選択", "Pick a city")} value={p.city ?? ""} onChange={(v) => set({ city: v })}
                      options={homeCities.map((c) => ({ value: c, label: cityName(c, lang), sub: lang === "ja" ? CITIES[c].vi : CITIES[c].ja }))} />
                  </Field>
                )}
              </div>
              <WorkAreas value={p.workPrefs} home={p.prefecture} jobs={jobs} onChange={(workPrefs) => set({ workPrefs })} />
              <Surface pad="sm" className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-semibold">{t("Sẵn sàng ở ký túc xá nếu việc ở xa", "遠方の場合は社員寮に入居可能", "Open to factory dorms for farther jobs")}</p>
                  <p className="t-sm text-muted">{t("AI sẽ gợi ý cả việc xa hơn có chỗ ở.", "寮付きの遠方求人も提案に含めます。", "AI will include farther jobs that offer housing.")}</p>
                </div>
                <Toggle checked={p.relocate} onChange={(v) => set({ relocate: v })} label={t("Sẵn sàng ở ký túc xá", "入寮可", "Open to dorms")} />
              </Surface>
            </div>
          )}
        </div>
      </div>

      <div className="dock">
        <div className="mx-auto max-w-[640px]">
          {step === 0 && (
            <Button size="lg" block variant={visaOk && !legalJobs ? "outline" : "primary"} disabled={!visaOk} onClick={() => go(1)} iconRight="arrow-right">
              {!manual
                ? t("Quét thẻ hoặc nhập tay", "読み取りまたは手入力で次へ", "Scan card or enter manually to continue")
                : !p.name.trim()
                  ? t("Nhập họ tên để tiếp tục", "氏名を入力してください", "Enter your full name to continue")
                  : !p.cardExpiry
                    ? t("Chọn hạn thẻ cư trú để tiếp tục", "在留期限を選択してください", "Select residence card expiry")
                    : legalJobs
                        ? t("Tiếp tục", "次へ", "Continue")
                        : t("Vẫn tạo hồ sơ để nhận báo việc", "通知を受けるためプロフィールを作成", "Create profile for job alerts")}
            </Button>
          )}
          {step === 1 && (
            <Button size="lg" block disabled={!skillCount || p.jlpt === null} onClick={() => go(2)} iconRight="arrow-right">
              {!skillCount ? t("Chọn ít nhất 1 kỹ năng", "スキルを1つ以上選択", "Pick at least 1 skill") : p.jlpt === null ? t("Chọn trình độ tiếng Nhật", "日本語レベルを選択", "Select Japanese level") : t("Tiếp tục", "次へ", "Continue")}
            </Button>
          )}
          {step === 2 && (
            <Button size="lg" block disabled={!whereOk} onClick={finish}>
              {!p.prefecture ? t("Chọn tỉnh bạn đang ở", "お住まいの都道府県を選択", "Pick your prefecture") : !p.workPrefs ? t("Chọn nơi muốn làm", "希望勤務地を選択", "Pick where to work") : edit ? t("Lưu hồ sơ", "保存する", "Save profile") : t("Tạo hồ sơ và tìm việc", "プロフィールを作成して求人を見る", "Create profile and find jobs")}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

/** Nơi muốn làm: chọn nhiều tỉnh, hoặc ở đâu cũng được. Chip hiện sẵn là tỉnh đang ở, tỉnh đang có việc và tỉnh đã chọn; đủ 47 tỉnh nằm trong bảng "Tỉnh khác". */
function WorkAreas({ value, home, jobs, onChange }: { value?: string[]; home?: string; jobs: Job[]; onChange: (v: string[]) => void }) {
  const t = useT();
  const ja = useLang() === "ja";
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const near = [...new Set([...(home ? [home] : []), ...jobs.map((j) => CITIES[j.city].pref), ...(value ?? [])])];
  const flip = (id: string) => onChange(value?.includes(id) ? value.filter((x) => x !== id) : [...(value ?? []), id]);
  const chip = (id: string) => <Chip key={id} selected={!!value?.includes(id)} icon={value?.includes(id) ? "check" : undefined} onClick={() => flip(id)}>{prefName(id, ja)}</Chip>;
  const label = t("Bạn muốn làm ở đâu?", "希望の勤務地は？", "Where do you want to work?");
  return (
    <fieldset>
      <legend className="label mb-3">{label}</legend>
      <div className="flex flex-wrap gap-2">
        <Chip selected={value?.length === 0} icon={value?.length === 0 ? "check" : undefined} onClick={() => onChange([])}>{t("Ở đâu cũng được", "どこでも可", "Anywhere")}</Chip>
        {near.map(chip)}
        <Chip icon="plus" aria-haspopup="dialog" onClick={() => setOpen(true)}>{t("Tỉnh khác", "他の都道府県", "Other prefectures")}</Chip>
      </div>
      <Dialog open={open} onClose={() => setOpen(false)} title={label} footer={<Button block size="lg" onClick={() => setOpen(false)}>{value?.length ? t(`Xong, đã chọn ${value.length} tỉnh`, `完了（${value.length}件選択）`, `Done, ${value.length} picked`) : t("Xong", "完了", "Done")}</Button>}>
        <Input icon="search-md" className="mb-3" aria-label={t("Tìm tỉnh", "都道府県を検索", "Search prefectures")} placeholder={t("Tìm tỉnh", "都道府県を検索", "Search prefectures")} value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="flex flex-wrap gap-2">{PREFECTURES.filter((x) => norm(`${x.id} ${x.ja}`).includes(norm(q))).map((x) => chip(x.id))}</div>
      </Dialog>
    </fieldset>
  );
}
