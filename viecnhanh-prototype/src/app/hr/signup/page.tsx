"use client";
// H01 · Đăng ký HR (docs/prd/L5-hr-dang-ky.md §5, §6 H01).
// URL: ?step=1|2|3|wait · ?corp=<13 số> (điền sẵn + tra) · ?case=error|notfound · ?check=1 (hiện lỗi bước đang mở) · ?view=status
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button, Icon, InlineNote, Logo, Segmented, toast } from "@vn/components/ui";
import { CITIES, type CityId } from "@vn/lib/data";
import { CORP_LOOKUP, DEMO_COMPANY, type Company, type Plant } from "@vn/lib/hr-state";
import { simNow, urlParam, useApp, useNow } from "@vn/lib/store";

type Step = 1 | 2 | 3 | "wait";
type Lookup = "idle" | "found" | "notfound";
const VERIFY_MS = 2 * 60e3; // mô phỏng: xác minh xong sau 2 phút giờ demo

const T = {
  en: {
    title: "Create your KINTRA for Business account",
    sub: "Free to register. You only pay per hire. Verification takes about 1 business day.",
    steps: ["Company", "Plants", "Contact"],
    corp: "Corporate number (法人番号, 13 digits)",
    corpHint: "Find it on the National Tax Agency site. We fill in the name and address for you.",
    lookup: "Look up",
    corpErr: "Corporate number must be exactly 13 digits.",
    found: "Found in the corporate registry",
    notFound: "No company found for this number. Enter the details by hand — our team will check them.",
    nameJa: "Company name (Japanese)",
    nameEn: "Company name (English)",
    address: "Head office address",
    next: "Continue",
    back: "Back",
    plantsTitle: "Where will workers work?",
    plantsSub: "Each plant becomes a work location on your job posts.",
    plantName: "Plant name",
    city: "City",
    field: "Industry",
    dorm: "Dorm (yen / month, empty = none)",
    addPlant: "Add another plant",
    remove: "Remove",
    mfg: "Manufacturing",
    food: "Food processing",
    contactTitle: "Who should workers' applications go to?",
    cName: "Name",
    cRole: "Role",
    cEmail: "Work email",
    cPhone: "Phone",
    cLang: "Language for notifications",
    required: "Required",
    emailErr: "Enter a valid work email.",
    consent: "I agree to the KINTRA Business terms and confirm we will reply to every application within 24 hours.",
    consentErr: "Please agree to the terms to continue.",
    submit: "Submit for verification",
    waitTitle: "Thanks — we are verifying your company",
    waitBody: "Usually within 1 business day. Meanwhile you can prepare job posts as drafts; they go live after verification.",
    waitCta: "Prepare a job post",
    statusTitle: "Company information",
    st: { pending: "Verifying", verified: "Verified", needs_info: "Needs more information" },
    verifiedBody: "Your company is verified. Job posts go live after a short content check.",
    needsBody: "Our team needs one more thing before we can verify you:",
    needsAddress: "The head office address does not match the registry. Please upload a registry certificate (登記簿謄本) or correct the address.",
    fix: "Update and resubmit",
    toJobs: "Go to job posts",
    demo: "Demo — data is illustrative, no real check is made.",
    tryNo: "Try",
    submitted: "Submitted for verification",
    have: "Already registered?",
    signIn: "Go to dashboard",
  },
  ja: {
    title: "KINTRA for Business 登録",
    sub: "登録は無料。費用は採用1名ごとに発生します。審査は通常1営業日です。",
    steps: ["会社情報", "勤務地", "担当者"],
    corp: "法人番号（13桁）",
    corpHint: "国税庁法人番号公表サイトで確認できます。会社名・住所は自動で入力されます。",
    lookup: "検索",
    corpErr: "法人番号は13桁の数字で入力してください。",
    found: "法人番号で確認できました",
    notFound: "該当する法人が見つかりません。手入力してください（担当者が確認します）。",
    nameJa: "会社名（日本語）",
    nameEn: "会社名（英語）",
    address: "本社所在地",
    next: "次へ",
    back: "戻る",
    plantsTitle: "勤務地（工場）を登録",
    plantsSub: "工場ごとに求人の勤務地として使えます。",
    plantName: "工場名",
    city: "市町村",
    field: "業種",
    dorm: "寮費（円／月、空欄＝寮なし）",
    addPlant: "工場を追加",
    remove: "削除",
    mfg: "製造",
    food: "食品加工",
    contactTitle: "応募の通知先（担当者）",
    cName: "氏名",
    cRole: "役職",
    cEmail: "業務用メール",
    cPhone: "電話番号",
    cLang: "通知の言語",
    required: "必須",
    emailErr: "正しいメールアドレスを入力してください。",
    consent: "利用規約に同意し、すべての応募に24時間以内に返答することを確認します。",
    consentErr: "続けるには利用規約への同意が必要です。",
    submit: "審査を申請",
    waitTitle: "申請を受け付けました。会社情報を確認中です",
    waitBody: "通常1営業日で完了します。その間に求人を下書きとして作成できます（確認完了後に公開）。",
    waitCta: "求人を準備する",
    statusTitle: "会社情報",
    st: { pending: "確認中", verified: "確認済み", needs_info: "追加情報が必要" },
    verifiedBody: "会社の確認が完了しました。求人は内容確認後に公開されます。",
    needsBody: "確認のため、以下の対応をお願いします：",
    needsAddress: "本社所在地が法人登記と一致しません。登記簿謄本をアップロードするか、住所を修正してください。",
    fix: "修正して再申請",
    toJobs: "求人管理へ",
    demo: "デモ — データは例示です。実際の照会は行いません。",
    tryNo: "例",
    submitted: "審査を申請しました",
    have: "登録済みの方",
    signIn: "ダッシュボードへ",
  },
};

const blankPlant = (i: number): Plant => ({ id: `p${i}`, name: "", city: "toyota", field: "mfg", dorm: null });

export default function HRSignup() {
  const s = useApp();
  const now = useNow(1000);
  const router = useRouter();
  const lang = s.config.hrLang;
  const t = T[lang];
  const [view, setView] = useState<"form" | "status">("form");
  const [step, setStep] = useState<Step>(1);
  const [corp, setCorp] = useState("");
  const [lookup, setLookup] = useState<Lookup>("idle");
  const [check, setCheck] = useState(false);
  const [co, setCo] = useState({ nameJa: "", name: "", address: "" });
  const [plants, setPlants] = useState<Plant[]>([blankPlant(1)]);
  const [contact, setContact] = useState({ name: "", role: "", email: "", phone: "" });
  const [agree, setAgree] = useState(false);

  const runLookup = (no: string) => {
    const hit = CORP_LOOKUP[no];
    if (!/^\d{13}$/.test(no)) { setLookup("idle"); setCheck(true); return; }
    setCheck(false);
    if (hit) { setCo(hit); setLookup("found"); } else { setCo({ nameJa: "", name: "", address: "" }); setLookup("notfound"); }
  };

  useEffect(() => {
    if (urlParam("view") === "status") setView("status");
    const c = urlParam("case");
    const no = urlParam("corp") ?? (c === "error" ? "118000101" : c === "notfound" ? "9999999999999" : null);
    if (no) { setCorp(no); runLookup(no); }
    const st = urlParam("step");
    if (st === "2" || st === "3" || st === "wait") {
      // Bước sau: điền sẵn dữ liệu công ty mẫu để màn có nội dung
      setCorp(DEMO_COMPANY.corpNo); setCo({ nameJa: DEMO_COMPANY.nameJa, name: DEMO_COMPANY.name, address: DEMO_COMPANY.address }); setLookup("found");
      setPlants(urlParam("plants") === "2" ? [DEMO_COMPANY.plants[0], { id: "p2", name: "刈谷物流センター (Kariya DC)", city: "kariya", field: "mfg", dorm: null }] : DEMO_COMPANY.plants);
      if (st === "3" && urlParam("fill") === "1") setContact({ name: "佐藤 健二", role: "人事課長", email: "sato@mikawa-precision.example", phone: "0565-00-0000" });
      setStep(st === "wait" ? "wait" : (Number(st) as 2 | 3));
    }
    if (urlParam("check") === "1") setCheck(true);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Giờ demo trôi quá VERIFY_MS → công ty đang xác minh tự chuyển sang đã xác minh (mô phỏng)
  useEffect(() => {
    if (s.company?.status === "pending" && s.company.submittedAt && now - s.company.submittedAt > VERIFY_MS) s.setCompany({ ...s.company, status: "verified" });
  }, [now, s]);

  const corpOk = /^\d{13}$/.test(corp);
  const step1Ok = lookup !== "idle" && co.nameJa.trim() !== "" && co.address.trim() !== "";
  const step2Ok = plants.every((p) => p.name.trim() !== "");
  const emailOk = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(contact.email);
  const step3Ok = contact.name.trim() !== "" && emailOk && contact.phone.trim() !== "" && agree;

  const go = (ok: boolean, next: Step) => { if (!ok) { setCheck(true); return; } setCheck(false); setStep(next); };
  const submit = () => {
    if (!step3Ok) { setCheck(true); return; }
    const c: Company = { status: "pending", corpNo: corp, ...co, name: co.name || co.nameJa, plants, contact: { ...contact, lang }, submittedAt: simNow(s.clock, s.config.speed) };
    s.setCompany(c);
    toast(t.submitted, "send-01");
    setStep("wait");
  };

  const shell = (body: React.ReactNode) => (
    <div className="min-h-dvh grid place-items-start md:place-items-center px-4 py-8">
      <div className="w-full max-w-[640px] mx-auto">
        <div className="flex items-center justify-between gap-3 mb-6">
          <Link href="/hr" className="flex items-center gap-2"><Logo /><span className="t-sm text-muted">for Business</span></Link>
          <Segmented value={lang} onChange={(v) => s.setConfig({ hrLang: v as "en" | "ja" })} label={t.cLang} options={[{ value: "ja", label: "日本語" }, { value: "en", label: "English" }]} />
        </div>
        {body}
        <p className="t-sm text-faint text-center mt-6">{t.demo}</p>
      </div>
    </div>
  );

  /* ---------- Trạng thái công ty (H01.12–H01.14) ---------- */
  if (view === "status") {
    const c = s.company;
    if (!c) {
      return shell(
        <section className="card p-6 grid gap-3 text-center">
          <Icon name="building-02" size={28} className="mx-auto" />
          <p>{lang === "ja" ? "会社情報がまだ登録されていません。" : "No company registered yet."}</p>
          <Button onClick={() => setView("form")}>{t.title}</Button>
        </section>,
      );
    }
    return shell(
      <section className="card p-6 grid gap-4" data-id="hr-company-status">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="t-eyebrow mb-1">{t.statusTitle}</p>
            <h1 className="t-h3" lang="ja">{c.nameJa}</h1>
            <p className="text-muted">{c.name}</p>
          </div>
          <span className={`badge ${c.status === "verified" ? "badge-solid" : c.status === "pending" ? "badge-outline" : "badge-dash"} whitespace-nowrap`}>
            <Icon name={c.status === "verified" ? "check-verified" : c.status === "pending" ? "hourglass" : "alert-triangle"} size={12} />{t.st[c.status]}
          </span>
        </div>
        {c.status === "pending" && <InlineNote icon="hourglass">{t.waitBody}</InlineNote>}
        {c.status === "verified" && <InlineNote icon="check-verified">{t.verifiedBody}</InlineNote>}
        {c.status === "needs_info" && <InlineNote icon="alert-triangle" tone="warn"><b>{t.needsBody}</b> {t.needsAddress}</InlineNote>}
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 t-sm">
          <dt className="text-muted">{t.corp}</dt><dd className="tnum">{c.corpNo}</dd>
          <dt className="text-muted">{t.address}</dt><dd lang="ja">{c.address}</dd>
          <dt className="text-muted">{t.steps[1]}</dt><dd>{c.plants.map((p) => `${p.name} · ${CITIES[p.city][lang === "ja" ? "ja" : "vi"]}`).join(" / ")}</dd>
          <dt className="text-muted">{t.steps[2]}</dt><dd>{c.contact.name} · {c.contact.email}</dd>
        </dl>
        <div className="flex flex-wrap gap-2">
          {c.status === "needs_info" && <Button icon="edit-02" onClick={() => { setCorp(c.corpNo); setCo({ nameJa: c.nameJa, name: c.name, address: c.address }); setLookup("found"); setPlants(c.plants); setContact({ name: c.contact.name, role: c.contact.role, email: c.contact.email, phone: c.contact.phone }); setStep(1); setView("form"); }}>{t.fix}</Button>}
          <Button variant={c.status === "needs_info" ? "secondary" : "primary"} iconRight="arrow-right" onClick={() => router.push("/hr/jobs")}>{t.toJobs}</Button>
        </div>
      </section>,
    );
  }

  /* ---------- Đã gửi (H01.12) ---------- */
  if (step === "wait") {
    return shell(
      <section className="card p-8 grid gap-4 text-center place-items-center" data-id="hr-signup-wait">
        <span className="grid size-14 place-items-center rounded-full bg-subtle"><Icon name="hourglass" size={26} /></span>
        <h1 className="t-h3">{t.waitTitle}</h1>
        <p className="text-muted">{t.waitBody}</p>
        <span className="badge badge-outline"><Icon name="hourglass" size={12} />{t.st.pending}</span>
        <div className="flex flex-wrap justify-center gap-2 mt-2">
          <Button icon="magic-wand-01" onClick={() => router.push("/hr/jobs/new")}>{t.waitCta}</Button>
          <Button variant="secondary" onClick={() => router.push("/hr/signup?view=status")}>{t.statusTitle}</Button>
        </div>
      </section>,
    );
  }

  const err = (show: boolean, msg: string) => (check && show ? <p className="t-sm font-medium text-[var(--color-content-negative-base)] flex items-center gap-1" role="alert"><Icon name="alert-circle" size={14} />{msg}</p> : null);

  return shell(
    <section className="card p-6 md:p-8 grid gap-6" data-id="hr-signup">
      <div>
        <h1 className="t-h3">{t.title}</h1>
        <p className="text-muted mt-1">{t.sub}</p>
        <ol className="flex gap-2 mt-5" aria-label="steps">
          {t.steps.map((label, i) => {
            const n = i + 1, cur = step === n, done = typeof step === "number" && step > n;
            return (
              <li key={label} className="flex-1" aria-current={cur ? "step" : undefined}>
                <span className={`block h-1.5 rounded-full ${cur || done ? "bg-solid" : "bg-subtle"}`} />
                <span className={`block t-sm mt-1.5 ${cur ? "font-semibold" : "text-muted"}`}>{n}. {label}</span>
              </li>
            );
          })}
        </ol>
      </div>

      {step === 1 && (
        <div className="grid gap-4">
          <div className="field">
            <label htmlFor="corp">{t.corp} <span className="text-faint">· {t.required}</span></label>
            <div className="flex gap-2">
              <input id="corp" className="input tnum" inputMode="numeric" maxLength={13} value={corp} placeholder="1180001012345"
                onChange={(e) => { setCorp(e.target.value.replace(/\D/g, "")); setLookup("idle"); }} onKeyDown={(e) => e.key === "Enter" && runLookup(corp)} aria-invalid={check && !corpOk} />
              <Button variant="secondary" icon="search-md" onClick={() => runLookup(corp)}>{t.lookup}</Button>
            </div>
            <p className="t-sm text-muted">{t.corpHint} {t.tryNo}: <button type="button" className="underline tnum" onClick={() => { setCorp("1180001012345"); runLookup("1180001012345"); }}>1180001012345</button></p>
            {err(!corpOk, t.corpErr)}
          </div>
          {lookup === "found" && <InlineNote icon="check-verified" tone="ink">{t.found}</InlineNote>}
          {lookup === "notfound" && <InlineNote icon="info-circle" tone="warn">{t.notFound}</InlineNote>}
          {lookup !== "idle" && (
            <div className="grid gap-3">
              <div className="field"><label htmlFor="nja">{t.nameJa}</label><input id="nja" className="input" lang="ja" value={co.nameJa} readOnly={lookup === "found"} onChange={(e) => setCo({ ...co, nameJa: e.target.value })} />{err(!co.nameJa.trim(), t.required)}</div>
              <div className="field"><label htmlFor="nen">{t.nameEn}</label><input id="nen" className="input" value={co.name} onChange={(e) => setCo({ ...co, name: e.target.value })} /></div>
              <div className="field"><label htmlFor="adr">{t.address}</label><input id="adr" className="input" lang="ja" value={co.address} readOnly={lookup === "found"} onChange={(e) => setCo({ ...co, address: e.target.value })} />{err(!co.address.trim(), t.required)}</div>
            </div>
          )}
          <div className="flex justify-between gap-2">
            <Link href="/hr" className="btn btn-md btn-tertiary pressable">{t.have} {t.signIn}</Link>
            <Button iconRight="arrow-right" onClick={() => (lookup === "idle" ? runLookup(corp) : go(step1Ok, 2))}>{t.next}</Button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="grid gap-4">
          <div><h2 className="font-semibold">{t.plantsTitle}</h2><p className="t-sm text-muted">{t.plantsSub}</p></div>
          {plants.map((p, i) => {
            const set = (patch: Partial<Plant>) => setPlants(plants.map((x, j) => (j === i ? { ...x, ...patch } : x)));
            return (
              <div key={p.id} className="well p-4 grid gap-3">
                <div className="flex items-center justify-between"><b className="t-sm">#{i + 1}</b>{plants.length > 1 && <button type="button" className="t-sm underline text-muted" onClick={() => setPlants(plants.filter((_, j) => j !== i))}>{t.remove}</button>}</div>
                <div className="field"><label htmlFor={`pn${i}`}>{t.plantName}</label><input id={`pn${i}`} className="input" value={p.name} onChange={(e) => set({ name: e.target.value })} />{err(!p.name.trim(), t.required)}</div>
                <div className="grid md:grid-cols-2 gap-3">
                  <div className="field"><label htmlFor={`pc${i}`}>{t.city}</label>
                    <select id={`pc${i}`} className="input" value={p.city} onChange={(e) => set({ city: e.target.value as CityId })}>
                      {(Object.keys(CITIES) as CityId[]).map((c) => <option key={c} value={c}>{CITIES[c][lang === "ja" ? "ja" : "vi"]}</option>)}
                    </select>
                  </div>
                  <div className="field"><label htmlFor={`pf${i}`}>{t.field}</label>
                    <select id={`pf${i}`} className="input" value={p.field} onChange={(e) => set({ field: e.target.value as Plant["field"] })}>
                      <option value="mfg">{t.mfg}</option><option value="food">{t.food}</option>
                    </select>
                  </div>
                </div>
                <div className="field"><label htmlFor={`pd${i}`}>{t.dorm}</label><input id={`pd${i}`} className="input tnum" inputMode="numeric" value={p.dorm ?? ""} onChange={(e) => set({ dorm: e.target.value ? Number(e.target.value.replace(/\D/g, "")) : null })} /></div>
              </div>
            );
          })}
          <Button variant="tertiary" icon="plus" onClick={() => setPlants([...plants, blankPlant(plants.length + 1)])}>{t.addPlant}</Button>
          <div className="flex justify-between gap-2">
            <Button variant="tertiary" icon="arrow-left" onClick={() => setStep(1)}>{t.back}</Button>
            <Button iconRight="arrow-right" onClick={() => go(step2Ok, 3)}>{t.next}</Button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="grid gap-4">
          <h2 className="font-semibold">{t.contactTitle}</h2>
          <div className="grid md:grid-cols-2 gap-3">
            <div className="field"><label htmlFor="cn">{t.cName} <span className="text-faint">· {t.required}</span></label><input id="cn" className="input" value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })} />{err(!contact.name.trim(), t.required)}</div>
            <div className="field"><label htmlFor="cr">{t.cRole}</label><input id="cr" className="input" value={contact.role} onChange={(e) => setContact({ ...contact, role: e.target.value })} /></div>
            <div className="field"><label htmlFor="ce">{t.cEmail} <span className="text-faint">· {t.required}</span></label><input id="ce" type="email" className="input" value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} />{err(!emailOk, t.emailErr)}</div>
            <div className="field"><label htmlFor="cp">{t.cPhone} <span className="text-faint">· {t.required}</span></label><input id="cp" type="tel" className="input tnum" value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} />{err(!contact.phone.trim(), t.required)}</div>
          </div>
          <div className="field"><span className="label">{t.cLang}</span><Segmented value={lang} onChange={(v) => s.setConfig({ hrLang: v as "en" | "ja" })} label={t.cLang} options={[{ value: "ja", label: "日本語" }, { value: "en", label: "English" }]} /></div>
          <label className="flex items-start gap-3 cursor-pointer">
            <input type="checkbox" className="size-5 mt-0.5 accent-[var(--color-bg-accent-solid)]" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
            <span className="t-sm">{t.consent}</span>
          </label>
          {err(!agree, t.consentErr)}
          <div className="flex justify-between gap-2">
            <Button variant="tertiary" icon="arrow-left" onClick={() => setStep(2)}>{t.back}</Button>
            <Button icon="send-01" onClick={submit}>{t.submit}</Button>
          </div>
        </div>
      )}
    </section>,
  );
}
