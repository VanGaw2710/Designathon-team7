'use client';

/**
 * DỰNG — màn "Tạo mới" tab UX Writing (/writing/create). Người dùng ghi vài dòng, AI dựng sẵn bộ luật thành NHÁP → sang /writing/create/<id> tick chọn.
 *  - Domain mới: chỉ bắt buộc cái tên · Sub-domain mới: chọn domain, tên bỏ trống được (AI đề xuất phần còn thiếu) · Thêm luật: chọn phần đang có
 *  - link trang web + câu chữ đang dùng là tuỳ chọn, gấp sẵn
 * Nháp để ở .uxw-jobs/ (src/writing/create/draft.ts) — chưa phải bộ luật. ?kind= &domain= &part= mở sẵn đúng việc (nút ở trang bộ luật trỏ qua).
 */
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Badge } from '@zen/foundation/badge/Badge';
import { Button } from '@zen/foundation/button/Button';
import { Chip } from '@zen/foundation/chip/Chip';
import { IconButton } from '@zen/foundation/icon-button/IconButton';
import { IconChevronDownLine, IconChevronUpLine, IconMagicWand01Line, IconTrashLine } from '@zen/foundation/icon/icons';
import { InlineMessage } from '@zen/foundation/inline-message/InlineMessage';
import { SelectField, TextArea, TextField } from '@zen/foundation/input/Input';
import { Segmented } from '@zen/foundation/segmented/Segmented';
import type { CreateKind, DraftView } from '@/writing/create/draft';
import { fmtTime, post } from '../api';

export type DraftItem = Pick<DraftView, 'id' | 'created' | 'status'> & { title: string; rules: number; parts: number };
export type WritingCreateProps = {
  domains: { slug: string; name: string; subs: { slug: string; name: string }[] }[];
  drafts: DraftItem[];
  ai: { enabled: boolean; engines: string[]; reason: string };
  initial: { kind: CreateKind; domain: string; part: string };
  dataId?: string;
};

/** khoá phần nền của domain — trùng DOMAIN_PART ở src/writing/create/draft.ts (file đó đọc đĩa, client không import giá trị được) */
const DOMAIN_PART = '_domain';
export const DRAFT_STATUS = {
  outline: { label: 'AI đang dựng khung', tone: 'blue' },
  parts: { label: 'AI đang viết luật', tone: 'blue' },
  ready: { label: 'Chờ chọn', tone: 'orange' },
  failed: { label: 'AI chưa dựng được', tone: 'red' },
  saved: { label: 'Đã lưu', tone: 'green' },
} as const;

const KINDS: Record<CreateKind, { label: string; desc: string }> = {
  domain: { label: 'Domain mới', desc: 'Domain là 1 mảng sản phẩm hoặc dịch vụ, vd E-commerce. AI đề xuất trọn phần nền của domain và các sub-domain, kèm luật cho từng phần.' },
  sub: { label: 'Sub-domain mới', desc: 'Sub-domain là 1 lĩnh vực trong domain, vd Payments trong E-commerce. AI viết luật riêng cho lĩnh vực đó.' },
  rules: { label: 'Thêm luật', desc: 'AI viết thêm luật, thuật ngữ, giọng cho phần đang có. Luật cũ giữ nguyên, không bị lặp lại.' },
};

export function WritingCreate({ domains, drafts, ai, initial, dataId = 'writing-add' }: WritingCreateProps) {
  const router = useRouter();
  const [kind, setKind] = useState<CreateKind>(initial.kind);
  const [domain, setDomain] = useState(initial.domain || domains[0]?.slug || '');
  const dom = domains.find((d) => d.slug === domain);
  const allParts = (slug: string) => [DOMAIN_PART, ...(domains.find((d) => d.slug === slug)?.subs.map((s) => s.slug) ?? [])];
  const [parts, setParts] = useState<string[]>(initial.part ? [initial.part] : allParts(domain));
  const [name, setName] = useState('');
  const [about, setAbout] = useState('');
  const [subs, setSubs] = useState('');
  const [more, setMore] = useState(false);
  const [url, setUrl] = useState('');
  const [copy, setCopy] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [dropping, setDropping] = useState('');

  const ready = kind === 'domain' ? !!name.trim() : kind === 'sub' ? !!dom : !!dom && parts.length > 0;

  async function start() {
    setBusy(true);
    setError('');
    try {
      const { id } = await post<{ id: string }>({
        action: 'create_start',
        input: { kind, domain: kind === 'domain' ? '' : domain, name: kind === 'domain' ? name : '', about, subs: kind === 'rules' ? [] : subs, parts: kind === 'rules' ? parts : [], url, copy },
      });
      router.push(`/writing/create/${id}`);
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  async function drop(id: string) {
    setError('');
    try {
      await post({ action: 'create_drop', id });
      setDropping('');
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  const domainSelect = (
    <SelectField
      dataId={`${dataId}-domain`}
      label="Domain"
      value={domain}
      onChange={(v) => {
        setDomain(v);
        setParts(allParts(v));
      }}
      options={domains.map((d) => ({ value: d.slug, label: d.name, description: d.subs.length ? d.subs.map((s) => s.name).join(', ') : 'chưa có sub-domain' }))}
    />
  );

  return (
    <main data-id={`${dataId}-scroll`} className="ws-float min-w-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex max-w-3xl flex-col gap-8 px-8 pt-6 pb-16">
        <header data-id={`${dataId}-header`} className="flex flex-col gap-2">
          <h2 data-id={`${dataId}-title`} className="text-zen-heading_1 font-zen-bold zen-object-primary">
            Tạo mới
          </h2>
          <p className="text-zen-body_lg zen-object-secondary">
            Ghi vài dòng, AI dựng sẵn luật, thuật ngữ và giọng cho từng phần. Đọc lại, bỏ tick chỗ không hợp rồi lưu.
          </p>
        </header>

        <section data-id={`${dataId}-form`} className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <Segmented
              dataId={`${dataId}-kind`}
              size="sm"
              value={kind}
              onChange={(v) => {
                setKind(v as CreateKind);
                setError('');
              }}
              options={(Object.keys(KINDS) as CreateKind[]).map((k) => ({ value: k, label: KINDS[k].label, disabled: k !== 'domain' && !domains.length }))}
              className="self-start"
            />
            <p data-id={`${dataId}-kind-note`} className="text-zen-body_md zen-object-secondary">
              {KINDS[kind].desc}
            </p>
          </div>

          {kind === 'domain' && (
            <TextField dataId={`${dataId}-name`} label="Tên domain" required value={name} placeholder="Vd: Tài chính cá nhân" onChange={(e) => setName(e.target.value)} />
          )}
          {kind !== 'domain' && domainSelect}
          {kind !== 'rules' && (
            <TextField
              dataId={`${dataId}-subs`}
              label={kind === 'domain' ? 'Sub-domain muốn có' : 'Tên sub-domain'}
              value={subs}
              placeholder={kind === 'domain' ? 'Vd: Báo giá, Theo dõi đơn, Đối soát' : 'Vd: Returns, Membership'}
              helpText={`Cách nhau bằng dấu phẩy. Để trống thì AI tự đề xuất${kind === 'sub' ? ' lĩnh vực còn thiếu' : ''}.`}
              onChange={(e) => setSubs(e.target.value)}
            />
          )}
          {kind === 'rules' && dom && (
            <div data-id={`${dataId}-parts`} className="flex flex-col gap-2">
              <p className="text-zen-body_sm font-zen-medium zen-object-primary">Phần cần thêm luật</p>
              <div className="flex flex-wrap items-center gap-1.5">
                {allParts(domain).map((p) => {
                  const on = parts.includes(p);
                  return (
                    <Chip
                      key={p}
                      dataId={`${dataId}-part-${p}`}
                      size="xs"
                      level="secondary"
                      showCheck
                      selected={on}
                      aria-pressed={on}
                      onClick={() => setParts(on ? parts.filter((x) => x !== p) : [...parts, p])}
                    >
                      {p === DOMAIN_PART ? `Nền ${dom.name}` : dom.subs.find((s) => s.slug === p)?.name}
                    </Chip>
                  );
                })}
              </div>
            </div>
          )}
          <TextArea
            dataId={`${dataId}-about`}
            label={kind === 'rules' ? 'Muốn luật tập trung vào gì (không bắt buộc)' : 'Mô tả ngắn (không bắt buộc)'}
            rows={3}
            value={about}
            placeholder={
              kind === 'domain'
                ? 'Vd: App giao hàng trong ngày. Người gửi là chủ shop online, tài xế nhận đơn trên app riêng, khách hay lo hàng tới trễ.'
                : kind === 'sub'
                  ? 'Vd: Đổi trả trong 30 ngày, khách mang máy ra cửa hàng hoặc hẹn lấy tận nhà.'
                  : 'Vd: Khách hay gọi tổng đài hỏi đã trừ tiền chưa khi thanh toán lỗi.'
            }
            onChange={(e) => setAbout(e.target.value)}
          />

          <div className="flex flex-col gap-4">
            <Button
              data-id={`${dataId}-more`}
              level="flat"
              size="sm"
              aria-expanded={more}
              trailingIcon={more ? IconChevronUpLine : IconChevronDownLine}
              className="self-start"
              onClick={() => setMore(!more)}
            >
              Thêm link hoặc câu chữ đang dùng
            </Button>
            {more && (
              <>
                <TextField
                  dataId={`${dataId}-url`}
                  label="Link trang web"
                  value={url}
                  placeholder="https://www.dienmayxanh.com"
                  helpText="AI đọc chữ trên trang để viết luật sát với cách đang nói."
                  onChange={(e) => setUrl(e.target.value)}
                />
                <TextArea
                  dataId={`${dataId}-copy`}
                  label="Câu chữ đang dùng"
                  rows={4}
                  value={copy}
                  placeholder="Dán vài câu thật trên app, web, tin nhắn. Mỗi câu 1 dòng."
                  onChange={(e) => setCopy(e.target.value)}
                />
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button data-id={`${dataId}-submit`} level="primary" leadingIcon={IconMagicWand01Line} loading={busy} disabled={!ready || !ai.enabled} onClick={start}>
              AI gợi ý
            </Button>
            <span data-id={`${dataId}-submit-note`} className="text-zen-body_sm zen-object-tertiary">
              {ai.enabled ? 'Chạy nền 2–6 phút, rời trang vẫn chạy tiếp. Chưa ghi gì vào bộ luật cho tới khi bấm Lưu.' : `Đang tắt: ${ai.reason}.`}
            </span>
          </div>
          {error && (
            <InlineMessage dataId={`${dataId}-error`} tone="negative">
              {error}
            </InlineMessage>
          )}
        </section>

        {drafts.length > 0 && (
          <section data-id={`${dataId}-list`} className="flex flex-col gap-3">
            <h3 className="text-zen-heading_3 font-zen-bold zen-object-primary">Nháp đang có</h3>
            <ul className="flex flex-col overflow-hidden rounded-zen-xl zen-bg-layer-2 ring-1 ring-(color:--zen-border-color-neutral_pale) ring-inset">
              {drafts.map((d) => (
                <li key={d.id} className="flex items-center gap-2 border-b zen-border-neutral_pale pr-3 last:border-b-0">
                  <Link
                    data-id={`${dataId}-list-${d.id}`}
                    href={`/writing/create/${d.id}`}
                    className="flex min-w-0 flex-1 items-center gap-3 px-4 py-3 transition-colors duration-(--transition-duration-zen-fast) ease-zen-standard hover:zen-bg-neutral_flat_hover"
                  >
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="truncate text-zen-body_md font-zen-medium zen-object-primary">{d.title}</span>
                      <span className="text-zen-body_sm zen-object-tertiary">
                        {fmtTime(d.created)}
                        {d.parts ? ` · ${d.parts} phần · ${d.rules} luật gợi ý` : ''}
                      </span>
                    </span>
                    <Badge dataId={`${dataId}-list-${d.id}-status`} size="xs" tone={DRAFT_STATUS[d.status].tone}>
                      {DRAFT_STATUS[d.status].label}
                    </Badge>
                  </Link>
                  {dropping === d.id ? (
                    <span className="flex shrink-0 items-center gap-2">
                      <Button data-id={`${dataId}-list-${d.id}-drop-yes`} level="danger-subtle" size="xs" onClick={() => drop(d.id)}>
                        Xoá nháp
                      </Button>
                      <Button data-id={`${dataId}-list-${d.id}-drop-no`} level="tertiary" size="xs" onClick={() => setDropping('')}>
                        Giữ lại
                      </Button>
                    </span>
                  ) : (
                    <IconButton dataId={`${dataId}-list-${d.id}-drop`} icon={IconTrashLine} label="Xoá nháp" level="flat" size="sm" onClick={() => setDropping(d.id)} />
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </main>
  );
}
