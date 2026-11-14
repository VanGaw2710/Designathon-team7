"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useRef, useState } from "react";
import { Button, Icon, InlineNote, Picker, Segmented, Toggle, toast } from "@/components/ui";
import { Scanner } from "@/components/worker/Scanner";
import { CERTS, CITIES, JLPT, JOBS, SKILLS, START_OPTIONS, VISAS, type CertId, type CityId, type Profile, type SkillId, type VisaId } from "@/lib/data";
import { visaGate } from "@/lib/scoring";
import { useApp } from "@/lib/store";
import { enter, gsap, useGSAP } from "@/lib/motion";

const EMPTY: Profile = { name: "", nationality: "VN", visa: "ssw1_mfg", cardExpiry: "", skills: {}, certs: [], jlpt: 2, availableInDays: 30, city: "chiryu", relocate: true };

export default function Page() {
  return <Suspense><Onboarding /></Suspense>;
}

function Onboarding() {
  const router = useRouter();
  const edit = useSearchParams().get("edit") === "1";
  const { profile, auth, scanned, setScanned, setProfile } = useApp();
  // A scan survives reloads (persisted flag), so re-seed what it read.
  const [p, setP] = useState<Profile>(() => profile ?? { ...EMPTY, name: auth?.name || (scanned ? "Nguyễn Tuấn Anh" : ""), ...(scanned ? { visa: "ssw1_mfg", cardExpiry: "2028-03-31" } : {}) });
  const [step, setStep] = useState(0);
  const [manual, setManual] = useState(edit || scanned);
  const stage = useRef<HTMLDivElement>(null);
  const dir = useRef(1);
  const set = (patch: Partial<Profile>) => setP((x) => ({ ...x, ...patch }));

  useGSAP(() => { enter("[data-step] > *", { x: 28 * dir.current }, { stagger: 0.05, duration: 0.7 }); }, { scope: stage, dependencies: [step] });

  const go = (n: number) => { dir.current = n > step ? 1 : -1; setStep(n); window.scrollTo({ top: 0 }); };
  const visaOk = !!p.visa && !!p.cardExpiry && !!p.name.trim();
  const skillCount = Object.keys(p.skills).length + (p.otherSkills?.trim() ? 1 : 0);
  const legalJobs = JOBS.filter((j) => visaGate(p, j).pass).length;
  // Concrete reason (e.g. 28h/week cap) instead of a generic "contact support".
  const gateWhy = (() => { const g = visaGate(p, JOBS[0]); return g.pass ? "" : g.reason; })();
  const titles = ["Tư cách lưu trú của bạn?", "Bạn làm được việc gì?", "Khi nào và ở đâu?"];
  const subs = [
    "Quét thẻ cư trú để AI chỉ gợi ý việc bạn được phép làm.",
    "Chọn kỹ năng, số năm kinh nghiệm và chứng chỉ bạn có.",
    "Để AI tính khoảng cách và chọn nhà máy cần người đúng lúc.",
  ];

  const finish = () => {
    setProfile(p);
    router.push(edit ? "/worker/jobs" : "/worker/analyzing");
  };

  return (
    <div className="min-h-dvh flex flex-col mx-auto w-full max-w-[640px]">
      <header className="sticky top-0 z-20 bg-[color-mix(in_oklab,var(--color-bg-canvas)_88%,transparent)] backdrop-blur-xl px-2 md:px-0">
        <div className="h-14 flex items-center gap-2">
          <button className="icon-btn pressable" aria-label={step ? "Câu trước" : "Thoát"} onClick={() => (step ? go(step - 1) : router.push(edit ? "/worker/profile" : "/worker"))}>
            <Icon name={step ? "arrow-left" : "x-medium"} />
          </button>
          <div className="flex-1 grid grid-cols-3 gap-1.5 px-2" role="progressbar" aria-valuemin={1} aria-valuemax={3} aria-valuenow={step + 1} aria-label={`Câu ${step + 1} trên 3`}>
            {[0, 1, 2].map((i) => (
              <span key={i} className="h-1.5 rounded-full bg-subtle overflow-hidden"><span className="block h-full bg-solid origin-left transition-transform duration-[var(--motion-slower)] [transition-timing-function:var(--ease-emphasized)]" style={{ transform: `scaleX(${i <= step ? 1 : 0})` }} /></span>
            ))}
          </div>
          <span className="t-sm tnum text-muted w-12 text-right pr-2">{step + 1}/3</span>
        </div>
      </header>

      <div ref={stage} className="flex-1 px-5 md:px-0 pt-4 pb-36">
        <div key={step} data-step>
          <p className="t-eyebrow mb-3">Câu {step + 1}</p>
          <h1 className="t-h2">{titles[step]}</h1>
          <p className="t-lg text-muted mt-2 mb-6">{subs[step]}</p>

          {step === 0 && (
            <div className="grid gap-5">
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
              {!manual ? (
                <button className="t-base underline underline-offset-4 justify-self-start" onClick={() => setManual(true)}>Không có thẻ bên cạnh? Nhập tay</button>
              ) : (
                <div className="card p-5 grid gap-4">
                  {scanned && <p className="t-sm font-semibold flex items-center gap-2"><Icon name="stars-01" solid size={16} />AI đã điền từ thẻ. Bạn kiểm tra lại giúp nhé.</p>}
                  <div className="field">
                    <label htmlFor="nm">Họ tên</label>
                    <input id="nm" className="input" autoComplete="name" value={p.name} onChange={(e) => set({ name: e.target.value })} placeholder="Nguyễn Văn A" />
                  </div>
                  <div className="field">
                    <label htmlFor="vs">Tư cách lưu trú (在留資格)</label>
                    <Picker id="vs" label="Tư cách lưu trú" searchable value={p.visa} onChange={(v) => set({ visa: v })}
                      options={(Object.keys(VISAS) as VisaId[]).map((v) => ({ value: v, label: VISAS[v].vi, sub: VISAS[v].ja }))} />
                  </div>
                  <div className="field">
                    <label htmlFor="ex">Hạn thẻ cư trú</label>
                    <input id="ex" type="date" className="input tnum" value={p.cardExpiry} onChange={(e) => set({ cardExpiry: e.target.value })} />
                  </div>
                  {visaOk && (
                    <InlineNote icon={legalJobs ? "shield-tick" : "alert-triangle"} tone={legalJobs ? "neutral" : "warn"}>
                      {legalJobs ? (
                        <><b>Visa cho phép làm {legalJobs}/{JOBS.length} việc đang tuyển.</b> Việc sai ngành visa sẽ được ẩn để bạn không mất công apply.</>
                      ) : (
                        <>
                          <b>Visa này chưa làm được các việc toàn thời gian đang tuyển.</b>
                          <span className="block mt-1">{gateWhy}</span>
                          <span className="block mt-1">{p.visa === "student" ? "ViệcNhanh sẽ báo bạn qua Zalo khi có việc làm thêm dưới 28 giờ/tuần." : "Nhân viên tiếng Việt có thể hướng dẫn bạn đổi sang Kỹ năng đặc định (thi kỹ năng + tiếng Nhật)."}</span>
                          <span className="mt-3 flex flex-wrap gap-2">
                            <button type="button" className="btn btn-sm btn-primary pressable" onClick={() => toast("Đã gửi yêu cầu · nhân viên tiếng Việt nhắn bạn qua Zalo trong ngày", "message-chat-circle")}>
                              <Icon name="message-chat-circle" size={18} />Nhận tư vấn qua Zalo
                            </button>
                            <button type="button" className="btn btn-sm btn-secondary pressable" onClick={() => { const pick = document.getElementById("vs"); pick?.focus(); pick?.click(); }}>Chọn lại visa</button>
                          </span>
                        </>
                      )}
                    </InlineNote>
                  )}
                </div>
              )}
            </div>
          )}

          {step === 1 && (
            <div className="grid gap-7">
              <fieldset>
                <legend className="label mb-3">Kỹ năng · chọn tất cả việc bạn đã làm</legend>
                <div className="flex flex-wrap gap-2">
                  {(Object.keys(SKILLS) as SkillId[]).map((s) => {
                    const on = p.skills[s] !== undefined;
                    return (
                      <button key={s} type="button" className="chip pressable" aria-pressed={on} onClick={() => {
                        const next = { ...p.skills };
                        if (on) delete next[s]; else next[s] = 1;
                        set({ skills: next });
                      }}>
                        {on && <Icon name="check" size={16} />}{SKILLS[s].vi}
                      </button>
                    );
                  })}
                  <button type="button" className="chip pressable" aria-pressed={p.otherSkills !== undefined} onClick={() => set({ otherSkills: p.otherSkills === undefined ? "" : undefined })}>
                    <Icon name={p.otherSkills !== undefined ? "check" : "plus"} size={16} />Khác
                  </button>
                </div>
                {p.otherSkills !== undefined && (
                  <input autoFocus className="input mt-3" aria-label="Kỹ năng khác" placeholder="Ví dụ: Vận hành máy dập, lái cẩu trục…" value={p.otherSkills} onChange={(e) => set({ otherSkills: e.target.value })} />
                )}
              </fieldset>

              {skillCount > 0 && (
                <div className="card p-2">
                  <p className="label px-3 pt-2 pb-1">Số năm kinh nghiệm</p>
                  {(Object.keys(p.skills) as SkillId[]).map((s) => (
                    <div key={s} className="flex items-center justify-between gap-3 px-3 py-2 hair-b last:border-0">
                      <span className="font-medium">{SKILLS[s].vi} <span className="t-sm text-muted">{SKILLS[s].ja}</span></span>
                      <Stepper value={p.skills[s] ?? 1} onChange={(v) => set({ skills: { ...p.skills, [s]: v } })} label={`Số năm ${SKILLS[s].vi}`} />
                    </div>
                  ))}
                </div>
              )}

              <CertField p={p} set={set} />

              <div>
                <p className="label mb-3">Tiếng Nhật (JLPT / JFT)</p>
                <Segmented label="Trình độ tiếng Nhật" value={p.jlpt} onChange={(v) => set({ jlpt: v })} options={JLPT.map((l, i) => ({ value: i, label: l === "Chưa có" ? "Chưa" : l }))} />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="grid gap-7">
              <fieldset>
                <legend className="label mb-3">Bạn bắt đầu làm được từ</legend>
                <div className="grid grid-cols-2 gap-2">
                  {START_OPTIONS.map((o) => (
                    <button key={o.days} type="button" aria-pressed={p.availableInDays === o.days} onClick={() => set({ availableInDays: o.days })}
                      className="pressable text-left rounded-2xl border p-4 border-line aria-pressed:border-line-strong aria-pressed:ring-1 aria-pressed:ring-[var(--color-border-neutral-solid)] aria-pressed:bg-surface">
                      <span className="t-sub block">{o.vi}</span>
                      <span className="t-sm text-muted">{o.sub}</span>
                    </button>
                  ))}
                </div>
              </fieldset>
              <div className="field">
                <label htmlFor="ct">Bạn đang sống ở · tỉnh Aichi (愛知県)</label>
                <Picker id="ct" label="Thành phố ở Aichi" searchable value={p.city} onChange={(v) => set({ city: v })}
                  options={(Object.keys(CITIES) as CityId[]).map((c) => ({ value: c, label: CITIES[c].vi, sub: `Aichi · ${CITIES[c].ja}` }))} />
              </div>
              <div className="card p-4 flex items-center justify-between gap-4">
                <div>
                  <p className="font-semibold">Sẵn sàng ở ký túc xá nếu việc ở xa</p>
                  <p className="t-sm text-muted">AI sẽ gợi ý cả việc xa hơn có chỗ ở.</p>
                </div>
                <Toggle checked={p.relocate} onChange={(v) => set({ relocate: v })} label="Sẵn sàng ở ký túc xá" />
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="fixed bottom-0 inset-x-0 z-20 bg-[color-mix(in_oklab,var(--color-bg-canvas)_90%,transparent)] backdrop-blur-xl border-t border-hair">
        <div className="mx-auto max-w-[640px] px-5 md:px-0 pt-3 safe-b">
          {step === 0 && <Button size="lg" block variant={visaOk && !legalJobs ? "tertiary" : "primary"} disabled={!visaOk} onClick={() => go(1)} iconRight="arrow-right">{visaOk && !legalJobs ? "Vẫn tạo hồ sơ để nhận báo việc" : "Tiếp tục"}</Button>}
          {step === 1 && <Button size="lg" block disabled={!skillCount} onClick={() => go(2)} iconRight="arrow-right">{skillCount ? "Tiếp tục" : "Chọn ít nhất 1 kỹ năng"}</Button>}
          {step === 2 && <Button size="lg" block icon="stars-01" onClick={finish}>{edit ? "Lưu hồ sơ" : "Để AI tìm việc cho tôi"}</Button>}
        </div>
      </div>
    </div>
  );
}

/**
 * Chứng chỉ: chọn chip nào cũng mở hộp chọn file để tải bản scan (PDF, Word, ảnh).
 * "Chứng chỉ khác" mở ô nhập tên → thêm thành chip mới (lưu vào otherCerts, ngăn bằng dấu phẩy).
 */
const CERT_ACCEPT = ".pdf,.doc,.docx,.jpg,.jpeg,.png,.heic,application/pdf,image/*";
function CertField({ p, set }: { p: Profile; set: (patch: Partial<Profile>) => void }) {
  const fileInput = useRef<HTMLInputElement>(null);
  const target = useRef<string | null>(null);
  const [files, setFiles] = useState<Record<string, string>>({});
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState("");
  const custom = (p.otherCerts ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  const setCustom = (list: string[]) => set({ otherCerts: list.length ? list.join(", ") : undefined });

  const upload = (key: string) => { target.current = key; fileInput.current?.click(); };
  const dropFile = (key: string) => setFiles(({ [key]: _, ...rest }) => rest);

  const togglePreset = (c: CertId) => {
    if (p.certs.includes(c)) { set({ certs: p.certs.filter((x) => x !== c) }); dropFile(c); return; }
    set({ certs: [...p.certs, c] });
    upload(c);
  };
  const removeCustom = (name: string) => { setCustom(custom.filter((x) => x !== name)); dropFile(`x:${name}`); };
  const addCustom = () => {
    const name = draft.trim();
    if (!name) return;
    if (!custom.includes(name)) setCustom([...custom, name]);
    setDraft("");
    setAdding(false);
    upload(`x:${name}`);
  };

  const selected: { key: string; label: string; remove: () => void }[] = [
    ...p.certs.map((c) => ({ key: c as string, label: CERTS[c].vi, remove: () => togglePreset(c) })),
    ...custom.map((n) => ({ key: `x:${n}`, label: n, remove: () => removeCustom(n) })),
  ];

  return (
    <fieldset>
      <legend className="label mb-3">Chứng chỉ · không bắt buộc · kèm bản scan</legend>
      <div className="flex flex-wrap gap-2">
        {(Object.keys(CERTS) as CertId[]).map((c) => {
          const on = p.certs.includes(c);
          return (
            <button key={c} type="button" className="chip pressable" aria-pressed={on} onClick={() => togglePreset(c)}>
              {on ? <Icon name="check" size={16} /> : <Icon name="certificate" size={16} />}{CERTS[c].vi}
            </button>
          );
        })}
        {custom.map((n) => (
          <button key={n} type="button" className="chip pressable animate-[zen-pop_var(--motion-slow)_var(--ease-bounce)]" aria-pressed onClick={() => removeCustom(n)} aria-label={`Bỏ chứng chỉ ${n}`}>
            <Icon name="check" size={16} />{n}
          </button>
        ))}
        <button type="button" className="chip pressable" aria-expanded={adding} onClick={() => setAdding((v) => !v)}>
          <Icon name={adding ? "x-medium" : "plus"} size={16} />Chứng chỉ khác
        </button>
      </div>

      {adding && (
        <form className="mt-3 flex gap-2 animate-[zen-slide-up_var(--motion-slow)_var(--ease-spring)_both]" onSubmit={(e) => { e.preventDefault(); addCustom(); }}>
          <input autoFocus className="input flex-1 min-w-0" aria-label="Tên chứng chỉ khác" placeholder="Ví dụ: Chứng chỉ điện, an toàn hoá chất…" value={draft} onChange={(e) => setDraft(e.target.value)} />
          <Button type="submit" variant="secondary" size="lg" icon="plus" disabled={!draft.trim()}>Thêm</Button>
        </form>
      )}

      {selected.length > 0 && (
        <ul className="card p-2 mt-3" aria-label="Bản scan chứng chỉ">
          {selected.map((s) => {
            const f = files[s.key];
            return (
              <li key={s.key} className="flex items-center gap-3 px-3 py-2.5 hair-b last:border-0 animate-[zen-slide-up_var(--motion-slow)_var(--ease-spring)_both]">
                <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${f ? "bg-brand-soft text-brand" : "bg-subtle text-muted"}`}>
                  <Icon name={f ? "file-check" : "certificate"} size={18} />
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block font-medium truncate">{s.label}</span>
                  <span className={`block t-sm truncate ${f ? "text-muted" : "text-warn"}`}>{f ?? "Chưa có bản scan"}</span>
                </span>
                <Button type="button" variant={f ? "flat" : "secondary"} size="sm" icon={f ? "refresh-ccw-01" : "image-plus"} onClick={() => upload(s.key)}>{f ? "Đổi file" : "Tải lên"}</Button>
                <button type="button" className="icon-btn sm pressable text-muted" aria-label={`Bỏ ${s.label}`} onClick={s.remove}><Icon name="x-medium" size={18} /></button>
              </li>
            );
          })}
        </ul>
      )}

      <input ref={fileInput} type="file" accept={CERT_ACCEPT} className="hidden" aria-hidden tabIndex={-1}
        onChange={(e) => {
          const f = e.target.files?.[0];
          const key = target.current;
          e.target.value = "";
          if (!f || !key) return;
          setFiles((x) => ({ ...x, [key]: f.name }));
          toast("Đã tải lên bản scan chứng chỉ", "file-check");
        }} />
    </fieldset>
  );
}

function Stepper({ value, onChange, label }: { value: number; onChange: (v: number) => void; label: string }) {
  const num = useRef<HTMLSpanElement>(null);
  const bump = (v: number) => {
    onChange(v);
    gsap.fromTo(num.current, { scale: 1.3 }, { scale: 1, duration: 0.45, ease: "back.out(3)" });
  };
  return (
    <div className="flex items-center gap-1" role="group" aria-label={label}>
      <button className="icon-btn sm pressable bg-subtle" aria-label="Bớt 1 năm" disabled={value <= 0} onClick={() => bump(Math.max(0, value - 1))}><Icon name="minus" size={18} /></button>
      <span ref={num} className="w-16 text-center tnum font-semibold" aria-live="polite">{value === 0 ? "< 1 năm" : `${value} năm`}</span>
      <button className="icon-btn sm pressable bg-subtle" aria-label="Thêm 1 năm" disabled={value >= 10} onClick={() => bump(Math.min(10, value + 1))}><Icon name="plus" size={18} /></button>
    </div>
  );
}
