"use client";
// Trang chủ người tìm việc: việc cần làm tiếp, lối tắt theo điều kiện / nghề / tỉnh, rồi các nhóm việc. Research 2026-12-24.
import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { ButtonLink, Chip, Icon } from "@vn/components/ui";
import { JobMiniCard, skillCover } from "@vn/components/JobSummaryCard";
import { useMyApps } from "@vn/components/worker/Applications";
import { HomeAbout, HomeNews } from "@vn/components/worker/HomeStories";
import { SKILLS, prefName, type SkillId } from "@vn/lib/data";
import { useLang, useT } from "@vn/lib/i18n";
import { postedDaysOf, prefOf } from "@vn/lib/job-facts";
import { jobsUrl } from "@vn/lib/jobs-url";
import { takeHome } from "@vn/lib/pay";
import { matchChips } from "@vn/lib/scoring";
import { useBulkJobs, type Ranked } from "@vn/lib/rank";
import { simNow, useApp, useViewer } from "@vn/lib/store";

const PER_GROUP = 3;

export function JobsHome({ ranked, quick }: { ranked: Ranked[]; quick: { id: string; label: string; href: string }[] }) {
  const t = useT();
  const lang = useLang();
  const { p, guest } = useViewer();
  const bulk = useBulkJobs();
  const posts = useApp((s) => s.posts);
  const clock = useApp((s) => s.clock);
  const speed = useApp((s) => s.config.speed);
  const { open, invites } = useMyApps();

  // Mỗi việc chỉ nằm ở 1 nhóm, để cả trang không lặp lại vài việc đầu bảng
  const groups = useMemo(() => {
    const now = simNow(clock, speed);
    const used = new Set<string>();
    const take = (list: Ranked[]) => { const out = list.filter((r) => !used.has(r.j.id)).slice(0, PER_GROUP); out.forEach((r) => used.add(r.j.id)); return out; };
    const able = ranked.filter((r) => r.m.gate.pass);
    const net = (r: Ranked) => takeHome(r.j, p.relocate).net;
    const age = (r: Ranked) => postedDaysOf(r.j, now, posts[r.j.id]?.createdAt);
    return {
      fit: guest ? [] : take(ranked.filter((r) => matchChips(p, r.j, r.m).every((c) => c.ok))),
      pay: take([...able].sort((a, b) => net(b) - net(a))),
      dorm: take(able.filter((r) => r.j.dorm !== null).sort((a, b) => a.j.dorm! - b.j.dorm!)),
      fresh: take([...able].sort((a, b) => age(a) - age(b))),
    };
  }, [ranked, p, guest, posts, clock, speed]);

  const count = (test: (r: Ranked) => boolean) => ranked.filter(test).length;
  const skills = (Object.keys(SKILLS) as SkillId[]).map((k) => ({ k, n: count((r) => r.j.required.includes(k)) })).filter((x) => x.n);
  const prefs = [...new Set(ranked.map((r) => prefOf(r.j)))].map((k) => ({ k, n: count((r) => prefOf(r.j) === k) })).sort((a, b) => b.n - a.n);
  const [allTrades, setAllTrades] = useState(false);
  const [pref, setPref] = useState<string>();
  const area = pref ?? prefs[0]?.k ?? "";
  // Việc đã nằm ở "Bạn đủ điều kiện" ngay phía trên thì xếp sau, đỡ lặp
  const shownAbove = new Set(groups.fit.map((r) => r.j.id));
  const inArea = ranked.filter((r) => prefOf(r.j) === area).sort((a, b) => Number(shownAbove.has(a.j.id)) - Number(shownAbove.has(b.j.id)));
  const todo = [invites.length && t(`${invites.length} lời mời phỏng vấn`, `面接の案内${invites.length}件`, `${invites.length} interview invites`), open.length && t(`${open.length} hồ sơ chờ nhà máy trả lời`, `返信待ち${open.length}件`, `${open.length} waiting for a reply`)].filter(Boolean);

  return (
    <div className="grid grid-cols-1 gap-4 lg:gap-8" data-id="jobs-home">
      {/* QC 2026-12-24: đã đăng nhập thì hàng này là tiêu chí trong hồ sơ, bấm để xem việc khớp tiêu chí đó. Khách thì là điều kiện phổ biến */}
      <div className="-mx-3 lg:mx-0 px-3 lg:px-0 py-1.5 -my-1.5 flex items-center gap-2 overflow-x-auto lg:flex-wrap no-scrollbar" role="group" aria-label={guest ? t("Tìm nhanh theo điều kiện", "条件から探す", "Quick search") : t("Tiêu chí của bạn", "あなたの条件", "Your criteria")} data-id="home-quick">
        {!guest && <span className="t-label shrink-0">{t("Tiêu chí của bạn", "あなたの条件", "Your criteria")}</span>}
        {quick.map((c) => <Link key={c.id} href={c.href} className="chip pressable shrink-0">{c.label}</Link>)}
      </div>

      {todo.length > 0 && (
        <Link href="/worker/applications" className="card pressable flex items-center gap-2.5 px-3 py-2.5" data-id="home-todo">
          <Icon name="file-check" size={18} className="text-brand" /><span className="flex-1 min-w-0 font-medium">{todo.join(lang === "ja" ? "・" : ", ")}</span><Icon name="chevron-right-01" size={16} className="text-faint" />
        </Link>
      )}

      {/* QC 2026-12-24 (đợt 2): 2 hàng, 6 cột ở màn rộng và 3 cột ở điện thoại. "Xem tất cả" mở hết nghề ngay tại chỗ */}
      <Group title={t("Tìm theo nghề", "職種から探す", "Browse by trade")} id="home-trades"
        action={skills.length > 6 && <button type="button" className={`link-hit pressable -my-2.5 t-sm font-semibold text-brand ${skills.length > 12 ? "" : "lg:hidden"}`} aria-expanded={allTrades} aria-controls="home-trades-list" onClick={() => setAllTrades((v) => !v)} data-id="btn-all-trades">{allTrades ? t("Thu gọn", "閉じる", "Show less") : t("Xem tất cả", "すべて見る", "See all")}<Icon name="chevron-down" size={14} className={allTrades ? "rotate-180" : ""} /></button>}>
        <ul id="home-trades-list" className="grid grid-cols-3 lg:grid-cols-6 gap-2">
          {skills.map(({ k, n }, i) => (
            <li key={k} className={allTrades || i < 6 ? "" : i < 12 ? "max-lg:hidden" : "hidden"}><Link href={jobsUrl({ skill: k })} className="card-flat pressable flex h-full max-md:flex-col items-center gap-2 max-md:gap-1 p-1.5 bg-surface max-md:text-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <span className="size-10 shrink-0 overflow-hidden rounded-md"><img src={skillCover(k)} alt="" loading="lazy" className="size-full object-cover" /></span>
              <span className="min-w-0"><span className="block t-label">{SKILLS[k][lang]}</span><span className="block t-sm text-muted tnum">{t(`${n} việc`, `${n}件`, `${n} jobs`)}</span></span>
            </Link></li>
          ))}
        </ul>
      </Group>

      {groups.fit.length > 0 && (
        <Group title={t("Bạn đủ điều kiện", "条件を満たす求人", "You meet every requirement")} href={jobsUrl({ f: "fit" })} id="home-fit">
          <Cards rows={groups.fit} dorm={p.relocate} />
          {bulk.length > 1 && <ButtonLink block className="lg:w-auto lg:justify-self-center" variant="outline" iconRight="arrow-right" href="/worker/jobs/review" data-id="btn-bulk">{t(`Nộp nhiều việc (${bulk.length})`, `${bulk.length}件をまとめて確認・応募`, `Review and apply to ${bulk.length} jobs`)}</ButtonLink>}
        </Group>
      )}
      {/* QC 2026-12-24: nằm dưới "Bạn đủ điều kiện", bấm tỉnh là đổi 9 việc ngay tại chỗ */}
      <Group title={t("Tìm theo tỉnh", "エリアから探す", "Browse by prefecture")} id="home-prefs">
        {/* QC 2026-12-24 (đợt 2): điện thoại 1 hàng cuộn ngang */}
        <div className="-mx-3 lg:mx-0 px-3 lg:px-0 flex gap-x-2 gap-y-3 py-1 overflow-x-auto lg:flex-wrap lg:overflow-visible no-scrollbar" role="group" aria-label={t("Chọn tỉnh", "エリアを選ぶ", "Pick a prefecture")}>{prefs.map(({ k, n }) => <Chip key={k} className="shrink-0" selected={k === area} onClick={() => setPref(k)}>{prefName(k, lang === "ja")} <span className="text-muted tnum">{n}</span></Chip>)}</div>
        <Cards rows={inArea.slice(0, 9)} dorm={p.relocate} />
        <ButtonLink block className="lg:w-auto lg:justify-self-center" variant="outline" iconRight="arrow-right" href={jobsUrl({ pref: area })} data-id="btn-pref-all">{t(`Xem tất cả ${inArea.length} việc ở ${prefName(area, false)}`, `${prefName(area, true)}の求人${inArea.length}件をすべて見る`, `See all ${inArea.length} jobs in ${prefName(area, false)}`)}</ButtonLink>
      </Group>

      <Group title={t("Lương về tay cao", "手取りが高い求人", "Highest take-home")} href={jobsUrl({ sort: "pay" })} id="home-pay"><Cards rows={groups.pay} dorm={p.relocate} /></Group>
      <Group title={t("Có ký túc xá giá rẻ", "寮費が安い求人", "Low-cost dorms")} href={jobsUrl({ f: "dorm" })} id="home-dorm"><Cards rows={groups.dorm} dorm={p.relocate} /></Group>
      <Group title={t("Mới đăng", "新着求人", "New jobs")} href={jobsUrl({ sort: "new" })} id="home-new"><Cards rows={groups.fresh} dorm={p.relocate} /></Group>
      <ButtonLink block className="lg:w-auto lg:justify-self-center" variant="secondary" href={jobsUrl({})} data-id="btn-all-jobs">{t(`Xem tất cả ${ranked.length} việc`, `すべての求人${ranked.length}件を見る`, `See all ${ranked.length} jobs`)}</ButtonLink>
      <HomeNews />
      <HomeAbout />
    </div>
  );
}

function Cards({ rows, dorm }: { rows: Ranked[]; dorm: boolean }) {
  return <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2 lg:gap-3">{rows.map((r) => <JobMiniCard key={r.j.id} job={r.j} dorm={dorm} />)}</div>;
}

function Group({ title, href, action, id, children }: { title: string; href?: string; action?: ReactNode; id: string; children: ReactNode }) {
  const t = useT();
  return (
    <section className="grid gap-2 lg:gap-3" aria-labelledby={id} data-id={id}>
      <div className="flex items-center justify-between gap-3">
        <h2 id={id} className="t-section">{title}</h2>
        {action}
        {href && <Link href={href} className="link-hit -my-2.5 t-sm font-semibold text-brand" aria-label={t(`Xem tất cả: ${title}`, `${title}をすべて見る`, `See all: ${title}`)}>{t("Xem tất cả", "すべて見る", "See all")}<Icon name="chevron-right-01" size={14} /></Link>}
      </div>
      {children}
    </section>
  );
}
