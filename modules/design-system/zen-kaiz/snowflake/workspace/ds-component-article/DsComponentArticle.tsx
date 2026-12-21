/**
 * DỰNG — trang 1 component trong tab Design System, bố cục theo mẫu DS của thầy (D14 phương án A, 2026-11-29 — PLAN §5.11 C).
 * Dùng chung mọi DS (plan-dmx-docs D4): KHÔNG tự đọc dữ liệu — nơi gọi truyền entry · doc · hướng dẫn AID · cách vẽ ví dụ
 * (ZEN: `DocsArticle` · ĐMX: route `/design-system/ds-dmx`, demo trong iframe). Server component: dựng sẵn HTML 3 tab rồi giao cho client `DsComponentShell` (tab · khung preview iframe · cột Inspect).
 *   Đầu: breadcrumb `Thư viện › Components › Cấp` · tiêu đề + badge cấp (+ DỰNG · Element) · nút mode token (SettingsPanel) · dòng import + nút chép
 *   Tổng quan: preview (export Demo, 1 iframe) → Usage → Description (câu mở đầu · Dùng khi · Không dùng khi → link comp thay · Từ khoá) →
 *              Anatomy → Best practices (Do / Don't của ZEN) → Ví dụ (section còn lại của ZEN — DocSection: render · Mô tả / Code dưới, mẫu Astryx Z8)
 *              ĐMX có `body`: mở đầu doc.md + §1–§10 (Snowflake / Template) — §1 đã có Dùng khi / Tránh dùng nên thay cho Usage + Description
 *   Properties: bảng prop sinh từ TypeScript · Không phải prop (NOT PROPS) · Token naming · mục overview còn lại (Kích thước · Animation…)
 *   Accessibility (Z8, mẫu Astryx): mục a11y riêng của doc.md (`## A11y` · `## Bàn phím`…) + bảng tiêu chí WCAG 2.2 AA chung để soát
 * Không còn cột "Trong trang này" (cột phải = Inspect). Trang Bắt đầu / Foundation vẫn là trang ZEN (DocsArticle).
 */
import Link from 'next/link';
import { Fragment, type ReactNode } from 'react';
import { Badge } from '@zen/foundation/badge/Badge';
import { Icon } from '@zen/foundation/icon/Icon';
import { IconArrowRightLine, IconChevronLeftLineSmall, IconChevronRightLineSmall } from '@zen/foundation/icon/icons';
import { Tag } from '@zen/foundation/tag/Tag';
import { InlineMessage } from '@zen/foundation/inline-message/InlineMessage';
import type { DocEntry, DocSection as DocDemo } from '@zen/docs/data/types';
import { DocSection } from '@zen/docs/DocSection';
import { SettingsPanel } from '@zen/docs/SettingsPanel';
import { DsComponentShell } from '@zen/snowflake/workspace/ds-component-shell/DsComponentShell';
import type { ComponentDoc, DocPropsTable, DsGuide } from '@/lib/ds-doc';
import type { ZEN_DOC_TIERS } from '@/lib/ds-nav';

/** Phần khác nhau giữa các DS — mỗi DS 1 bộ, không đổi theo trang */
export type DsDocsKit = {
  /** Tên DS trong câu chữ, vd `ZEN` · `ĐMX` */
  name: string;
  tiers: typeof ZEN_DOC_TIERS;
  /** Câu dưới tiêu đề Props: sửa ở đâu thì bảng đổi */
  propsNote: string;
  /** Nút mode token ZEN (emphasis · radius · density · type) — DS khác không có các mode này */
  settings: boolean;
};

export type DsComponentArticleProps = {
  lib: string;
  libLabel: string;
  entry: DocEntry;
  prev?: Pick<DocEntry, 'slug' | 'name'>;
  next?: Pick<DocEntry, 'slug' | 'name'>;
  kit: DsDocsKit;
  doc?: ComponentDoc;
  guide: DsGuide | null;
  /** File doc.md chứa hướng dẫn + lỗi schema */
  guideFile?: string;
  guideIssues?: string[];
  /** Preview chính = section đầu nếu id trùng. `frameId`: id demo trong ghi chú UI Annotate (nhiều iframe / trang) · `ruleBelow`: mô tả là khối dài → đặt dưới khung */
  preview?: { id: string; src: string; frameId?: string; ruleBelow?: boolean };
  renderExample: (s: DocDemo) => ReactNode;
  /** Class khung render của ví dụ (DocSection) */
  exampleClassName?: string;
  /** Slug → tên component, cho link "dùng thay" */
  nameOf?: (slug: string) => string | undefined;
  /** Thân doc.md hiện nguyên ở tab Tổng quan */
  body?: { introHtml: string; sections: Array<{ id: string; title: string; html: string }> };
  /** Dòng frontmatter hiện ở tab Properties (Trạng thái · data-id · Nguồn…) */
  facts?: Array<{ label: string; value: string }>;
  dataId?: string;
};

/** `muc` của doc.md ĐMX */
const STATUS: Record<string, { label: string; tone: 'green' | 'golden' }> = { chot: { label: 'Đã chốt', tone: 'green' }, nhap: { label: 'Nháp', tone: 'golden' } };

const h2 = 'text-zen-heading_4 font-zen-semibold zen-object-primary';
const label = 'text-zen-body_sm font-zen-medium uppercase tracking-wide zen-object-tertiary';
const cell = 'border-t zen-border-neutral_pale px-3 py-2 align-top';
const head = 'zen-bg-neutral_pale px-3 py-2 text-left font-zen-semibold zen-object-primary';

/** Tiêu chí WCAG 2.2 AA chung cho mọi component (mẫu tab Accessibility của Astryx) — là danh sách để SOÁT, không phải kết quả đã đo */
const WCAG: Array<[string, string, string, string]> = [
  ['Chữ trên nền', '4.5:1', 'Nhãn, chữ trong component ở mọi trạng thái (thường · hover · nhấn) — đo nền sau khi phủ lớp hover / nhấn', '1.4.3 Contrast (Minimum)'],
  ['Icon thay chữ · viền control · vòng xoay', '3:1', 'Icon đứng một mình, viền ô nhập / ô chọn, vòng loading — đủ để nhận ra control', '1.4.11 Non-text Contrast'],
  ['Vòng focus bàn phím', '3:1', 'Ring focus (token --focus-ring) so với vùng quanh component, mọi level / tone', '1.4.11 · 2.4.7 Focus Visible'],
  ['Vùng bấm', '≥ 24 × 24', 'Kể cả nút chỉ có icon; CTA mobile nên ≥ 40', '2.5.8 Target Size (Minimum)'],
  ['Dùng được bằng bàn phím', '—', 'Tab tới được, Enter / Space kích hoạt, Esc đóng lớp phủ, không kẹt focus', '2.1.1 Keyboard · 2.1.2 No Keyboard Trap'],
  ['Tên cho trình đọc màn hình', '—', 'Control không có chữ phải có label / aria-label; trạng thái qua aria-* (pressed · expanded · busy)', '4.1.2 Name, Role, Value'],
  ['Trạng thái disabled', 'Không bắt buộc', 'Control bị vô hiệu không cần đạt các tỉ lệ trên', '1.4.3 · 1.4.11'],
];

function Block({ id, title, children, dataId }: { id: string; title: string; children: ReactNode; dataId: string }) {
  return (
    <section id={id} data-id={`${dataId}-${id}`} className="flex scroll-mt-6 flex-col gap-3">
      <h2 data-id={`${dataId}-${id}-title`} className={h2}>
        {title}
      </h2>
      {children}
    </section>
  );
}

/** Bảng thường (ZEN FREE không có Table) — khung bo + kẻ theo token */
function Table({ cols, rows, dataId }: { cols: ReactNode[]; rows: ReactNode[][]; dataId: string }) {
  return (
    <div data-id={dataId} className="overflow-x-auto rounded-zen-lg border zen-border-neutral_pale">
      <table className="w-full border-collapse text-zen-body_sm zen-object-secondary">
        <thead>
          <tr>
            {cols.map((c, i) => (
              <th key={i} className={head}>
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} data-id={`${dataId}-row`}>
              {r.map((c, j) => (
                <td key={j} className={cell}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function PropsTable({ t, dataId }: { t: DocPropsTable; dataId: string }) {
  return (
    <section data-id={dataId} className="flex flex-col gap-2">
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <h3 className="text-zen-subheading font-zen-semibold zen-object-primary">{t.component}</h3>
        <code className="font-mono text-zen-body_sm zen-object-tertiary">{t.from}</code>
      </div>
      {t.extends.length > 0 && (
        <p data-id={`${dataId}-extends`} className="text-zen-body_sm zen-object-secondary">
          Nhận thêm mọi thuộc tính của <code className="font-mono zen-object-primary">{t.extends.join(' & ')}</code>
        </p>
      )}
      {t.props.length ? (
        <Table
          dataId={`${dataId}-table`}
          cols={['Tên', 'Kiểu', 'Mặc định', 'Mô tả']}
          rows={t.props.map((p) => [
            <span key="n" className="inline-flex flex-wrap items-center gap-1.5">
              <code className="font-mono font-zen-medium zen-object-primary">{p.name}</code>
              {p.required && (
                <Badge size="xs" tone="red" dataId={`${dataId}-required`}>
                  bắt buộc
                </Badge>
              )}
            </span>,
            <span key="t" className="flex flex-col gap-0.5 font-mono">
              <code className="break-words zen-object-support-violet_strong">{p.type}</code>
              {p.expanded && <code className="break-words zen-object-tertiary">{p.expanded}</code>}
            </span>,
            p.default ? (
              <code key="d" className="font-mono zen-object-primary">
                {p.default}
              </code>
            ) : (
              <span key="d" className="zen-object-tertiary">
                —
              </span>
            ),
            p.description ?? (
              <span key="m" className="zen-object-tertiary">
                —
              </span>
            ),
          ])}
        />
      ) : (
        <p className="text-zen-body_sm zen-object-tertiary">Không có prop.</p>
      )}
    </section>
  );
}

/** Đầu trang: breadcrumb · tiêu đề + badge · mode token. Component riêng (không phải biến JSX) — node truyền qua prop của client component
 *  dựng từ JSX nhiều con có lúc bị RSC dev báo thiếu "key" (đo 2026-11-29) */
function Header({ libLabel, kit, e, isElement, dataId }: { libLabel: string; kit: DsDocsKit; e: DocEntry; isElement: boolean; dataId: string }) {
  const tier = kit.tiers.find((t) => t.id === e.tier);
  const status = STATUS[e.status];
  const tierLabel = tier ? tier.title : e.level; // Z8: tầng 7 tầng thay cấp atomic cũ — trang chưa có tầng giữ level
  return (
    <div data-id={`${dataId}-head`}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <nav aria-label="Breadcrumb" data-id={`${dataId}-breadcrumb`} className="flex items-center gap-1 text-zen-body_sm zen-object-tertiary">
          <span>{libLabel}</span>
          <Icon glyph={IconChevronRightLineSmall} size={16} />
          <span>Components</span>
          {tierLabel && (
            <>
              <Icon glyph={IconChevronRightLineSmall} size={16} />
              <span className={e.context ? undefined : 'zen-object-primary'}>{tierLabel}</span>
            </>
          )}
          {e.context && (
            <>
              <Icon glyph={IconChevronRightLineSmall} size={16} />
              <span className="zen-object-primary">{e.context}</span>
            </>
          )}
        </nav>
        {kit.settings && (
          <div data-id={`${dataId}-settings`}>
            <SettingsPanel />
          </div>
        )}
      </div>
      <header data-id={`${dataId}-header`} className="mb-4">
        <div className="flex flex-wrap items-center gap-2">
          <h2 data-id={`${dataId}-title`} className="text-zen-heading_1 font-zen-semibold zen-object-primary">
            {e.name}
          </h2>
          <span data-id={`${dataId}-meta`} className="flex flex-wrap items-center gap-1.5">
            {tierLabel && (
              <Badge size="sm" tone="accent" dataId={`${dataId}-level`}>
                {tier ? `${tier.no} · ${tier.title}` : tierLabel}
              </Badge>
            )}
            {/^DỰNG/i.test(e.status) && (
              <Badge size="sm" tone="golden" dataId={`${dataId}-status`}>
                DỰNG
              </Badge>
            )}
            {status && (
              <Badge size="sm" tone={status.tone} dataId={`${dataId}-status`}>
                {status.label}
              </Badge>
            )}
            {isElement && (
              <Badge size="sm" tone="violet" dataId={`${dataId}-type`}>
                Element
              </Badge>
            )}
          </span>
        </div>
        {e.figma && <p className="mt-1 text-zen-body_sm zen-object-tertiary">Figma: {e.figma}</p>}
      </header>
    </div>
  );
}

export function DsComponentArticle({ lib, libLabel, entry: e, prev, next, kit, doc, guide, guideFile: file = '', guideIssues: issues = [], preview, renderExample, exampleClassName, nameOf, body, facts = [], dataId = 'design-system-doc' }: DsComponentArticleProps) {
  const [demo, ...variants] = preview && e.sections[0]?.id === preview.id ? e.sections : [undefined, ...e.sections];
  const keywords = [...new Set(guide?.keywords.length ? guide.keywords : e.keywords.split(/\s+/).filter(Boolean))]; // keywords ZEN có từ lặp
  const fullBody = !!body?.sections.length; // §1–§10 đã gồm vai trò + dùng khi / tránh dùng
  const hasDescription = !guide || issues.length > 0 || !!guide.summary || guide.useWhen.length > 0 || guide.dont.length > 0 || keywords.length > 0;

  const exampleTitle = (t: string) => t.replace(/^Biến thể\s*·\s*/, '');
  /** Ví dụ: cuối trang · trang §1–§10: ngay sau bảng §8 Ca kiểm */
  const examples = variants.length > 0 && (
    <Block id="variants" title={fullBody ? 'Ca kiểm chạy được' : 'Ví dụ'} dataId={dataId}>
      <p className="-mt-1 text-zen-body_md zen-object-tertiary">{fullBody ? 'Mỗi khung là 1 dòng của bảng ca kiểm ở trên — ca đầu tiên là khung xem thử đầu trang.' : 'Cấu hình hay dùng, biến thể và trạng thái — mỗi ví dụ kèm mô tả cho AI và code chạy được.'}</p>
      <div className="mt-4 flex flex-col gap-12">
        {variants.map((s, idx) =>
          s ? (
            <DocSection key={s.id} id={s.id} index={idx} title={exampleTitle(s.title)} ruleHtml={s.ruleHtml} code={s.code} previewClassName={exampleClassName}>
              {renderExample(s)}
            </DocSection>
          ) : null,
        )}
      </div>
    </Block>
  );
  const casesId = fullBody ? (body.sections.find((x) => /ca kiểm/i.test(x.title)) ?? body.sections[body.sections.length - 1]).id : '';

  const overview = (
    <div className="flex flex-col gap-10">
      {!fullBody && (
        <Block id="usage" title="Usage" dataId={dataId}>
          <p className="text-zen-body_md zen-object-secondary">{guide?.usage || e.description}</p>
        </Block>
      )}

      {body?.introHtml && <div data-id={`${dataId}-intro`} className="zen-prose max-w-none" dangerouslySetInnerHTML={{ __html: body.introHtml }} />}
      {body?.sections.map((s) => (
        <Fragment key={s.id}>
          <Block id={s.id} title={s.title} dataId={dataId}>
            <div className="zen-prose max-w-none" dangerouslySetInnerHTML={{ __html: s.html }} />
          </Block>
          {s.id === casesId && examples}
        </Fragment>
      ))}

      {!fullBody && hasDescription && <Block id="description" title="Description" dataId={dataId}>
        {issues.length > 0 && (
          <InlineMessage theme="warning" title={`${file} chưa đúng schema`} dataId={`${dataId}-guide-issues`}>
            {issues.join(' · ')}
          </InlineMessage>
        )}
        {guide?.summary && <p className="text-zen-body_md font-zen-medium zen-object-primary">{guide.summary}</p>}
        {guide && guide.useWhen.length > 0 && (
          <div data-id={`${dataId}-use-when`} className="flex flex-col gap-1.5">
            <h3 className={label}>Dùng khi</h3>
            <ul className="list-disc pl-5 text-zen-body_md zen-object-secondary">
              {guide.useWhen.map((t, i) => (
                <li key={i}>{t}</li>
              ))}
            </ul>
          </div>
        )}
        {guide && guide.dont.length > 0 && (
          <div data-id={`${dataId}-dont`} className="flex flex-col gap-1.5">
            <h3 className={label}>Không dùng khi</h3>
            <ul className="list-disc pl-5 text-zen-body_md zen-object-secondary">
              {guide.dont.map((d, i) => {
                const name = d.use && nameOf?.(d.use);
                return (
                  <li key={i}>
                    {d.text}
                    {d.use && (
                      <span className="inline-flex items-center gap-1 pl-1 align-middle">
                        <Icon glyph={IconArrowRightLine} size={16} className="zen-object-tertiary" />
                        {name ? (
                          <Link data-id={`${dataId}-dont-link`} href={`/design-system/${lib}/${d.use}`} className="font-zen-medium zen-object-brand-primary hover:underline">
                            {name}
                          </Link>
                        ) : (
                          <span className="zen-object-warning" title="Slug không có trong thư viện (rule DE4)">
                            {d.use}
                          </span>
                        )}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        {keywords.length > 0 && (
          <div data-id={`${dataId}-keywords`} className="flex flex-col gap-1.5">
            <h3 className={label}>Từ khoá</h3>
            <div className="flex flex-wrap gap-1.5">
              {keywords.map((k) => (
                <Tag key={k} size="sm" dataId={`${dataId}-keyword`}>
                  {k}
                </Tag>
              ))}
            </div>
          </div>
        )}
        {!guide && !issues.length && (
          <p data-id={`${dataId}-guide-missing`} className="text-zen-body_sm zen-object-tertiary">
            Chưa có hướng dẫn AID (Dùng khi · Không dùng khi) — thêm khoá <code className="font-mono">aid_*</code> vào <code className="font-mono">{file || 'doc.md của component'}</code>. Đang hiện mô tả + từ khoá của {libLabel}.
          </p>
        )}
      </Block>}

      {(guide?.anatomy || doc?.anatomyHtml) && (
        <Block id="anatomy" title="Anatomy" dataId={dataId}>
          {guide?.anatomy ? (
            <Table dataId={`${dataId}-anatomy-table`} cols={['Thành phần', 'Mô tả']} rows={guide.anatomy.map((a) => [<span key="p" className="font-zen-medium zen-object-primary">{a.part}</span>, a.desc])} />
          ) : (
            <div className="zen-prose max-w-none" dangerouslySetInnerHTML={{ __html: doc!.anatomyHtml }} />
          )}
        </Block>
      )}

      {doc && doc.practices.length > 0 && (
        <Block id="best-practices" title="Best practices" dataId={dataId}>
          <Table
            dataId={`${dataId}-practices`}
            cols={['Guidance', 'Practice']}
            rows={doc.practices.map((p) => [
              p.kind === 'note' ? (
                <span key="k" className="zen-object-tertiary">
                  Ghi chú
                </span>
              ) : (
                <Badge key="k" size="sm" tone={p.kind === 'do' ? 'green' : 'red'} dataId={`${dataId}-practice-kind`}>
                  {p.kind === 'do' ? 'Do' : "Don't"}
                </Badge>
              ),
              <span key="h" className="zen-prose" dangerouslySetInnerHTML={{ __html: p.html }} />,
            ])}
          />
        </Block>
      )}

      {!fullBody && examples}
    </div>
  );

  const properties = (
    <div className="flex flex-col gap-10">
      <Block id="props" title="Props" dataId={dataId}>
        <p className="text-zen-body_sm zen-object-tertiary">{kit.propsNote}</p>
        {doc?.props.length ? doc.props.map((t) => <PropsTable key={t.component} t={t} dataId={`${dataId}-props-${t.component.toLowerCase()}`} />) : <p className="text-zen-body_sm zen-object-tertiary">Chưa đọc được props.</p>}
        {guide?.notProps?.length ? (
          <div data-id={`${dataId}-not-props`} className="flex flex-col gap-1.5">
            <h3 className={label}>Không phải prop (chỉ để xem)</h3>
            <div className="flex flex-wrap gap-1.5">
              {guide.notProps.map((k) => (
                <Tag key={k} size="sm" dataId={`${dataId}-not-prop`}>
                  {k}
                </Tag>
              ))}
            </div>
          </div>
        ) : null}
      </Block>
      {facts.length > 0 && (
        <Block id="facts" title="Thông tin khai báo" dataId={dataId}>
          <Table dataId={`${dataId}-facts`} cols={['Mục', 'Giá trị']} rows={facts.map((f) => [<span key="l" className="whitespace-nowrap font-zen-medium zen-object-primary">{f.label}</span>, f.value])} />
        </Block>
      )}
      {doc?.tokenNamingHtml && (
        <Block id="token-naming" title="Token naming" dataId={dataId}>
          <div className="zen-prose max-w-none" dangerouslySetInnerHTML={{ __html: doc.tokenNamingHtml }} />
        </Block>
      )}
      {doc?.rest.map((r, i) => (
        <Block key={i} id={`more-${i}`} title={r.title || 'Ghi chú'} dataId={dataId}>
          <div className="zen-prose max-w-none" dangerouslySetInnerHTML={{ __html: r.html }} />
        </Block>
      ))}
    </div>
  );

  const accessibility = (
    <div className="flex flex-col gap-10">
      {doc?.a11y.length ? (
        doc.a11y.map((r, i) => (
          <Block key={i} id={`a11y-${i}`} title={r.title === 'A11y' ? `Cách ${e.name} hỗ trợ trợ năng` : r.title} dataId={dataId}>
            <div className="zen-prose max-w-none" dangerouslySetInnerHTML={{ __html: r.html }} />
          </Block>
        ))
      ) : (
        <p data-id={`${dataId}-a11y-missing`} className="text-zen-body_sm zen-object-tertiary">
          Chưa có mục <code className="font-mono">## A11y</code> trong doc.md của {e.name} — thêm vai trò ARIA, phím tắt, cách đọc tên. Dưới đây là tiêu chí chung.
        </p>
      )}
      <Block id="a11y-wcag" title="Tiêu chí WCAG 2.2 AA cần soát" dataId={dataId}>
        <p className="text-zen-body_sm zen-object-tertiary">Áp cho mọi component {kit.name} ở mọi level, tone, theme sáng / tối. Đo màu chữ và nền như hiện trên màn (cùng lúc), không đo từng token riêng.</p>
        <Table
          dataId={`${dataId}-wcag`}
          cols={['Yêu cầu', 'Tỉ lệ', 'Áp cho', 'WCAG']}
          rows={WCAG.map(([req, ratio, guide, wcag]) => [
            <span key="r" className="font-zen-medium zen-object-primary">{req}</span>,
            <code key="t" className="font-mono whitespace-nowrap zen-object-primary">{ratio}</code>,
            guide,
            <span key="w" className="whitespace-nowrap">{wcag}</span>,
          ])}
        />
      </Block>
    </div>
  );

  const pager = (
    <div data-id={`${dataId}-pager`} className="mt-16 flex items-center justify-between gap-4 border-t zen-border-neutral_pale pt-6">
      {prev ? (
        <Link data-id={`${dataId}-prev`} href={`/design-system/${lib}/${prev.slug}`} className="flex items-center gap-2 rounded-zen-2xl px-3 py-2 transition-colors duration-(--transition-duration-zen-fast) ease-zen-standard hover:zen-bg-neutral_pale">
          <Icon glyph={IconChevronLeftLineSmall} />
          <span>
            <span className="block text-zen-body_sm zen-object-tertiary">Trước</span>
            <span className="font-zen-medium">{prev.name}</span>
          </span>
        </Link>
      ) : (
        <span />
      )}
      {next && (
        <Link data-id={`${dataId}-next`} href={`/design-system/${lib}/${next.slug}`} className="flex items-center gap-2 rounded-zen-2xl px-3 py-2 text-right transition-colors duration-(--transition-duration-zen-fast) ease-zen-standard hover:zen-bg-neutral_pale">
          <span>
            <span className="block text-zen-body_sm zen-object-tertiary">Tiếp</span>
            <span className="font-zen-medium">{next.name}</span>
          </span>
          <Icon glyph={IconChevronRightLineSmall} />
        </Link>
      )}
    </div>
  );

  /* Mục lục cột phải — chỉ trang §1–§10 (dài) */
  const toc = fullBody
    ? {
        overview: [
          ...(demo ? [{ id: demo.id, title: 'Xem thử' }] : []),
          ...body.sections.flatMap((s) => [
            { id: s.id, title: s.title },
            ...(s.id === casesId ? variants.flatMap((v) => (v ? [{ id: v.id, title: exampleTitle(v.title), level: 3 as const }] : [])) : []),
          ]),
        ],
        properties: [{ id: 'props', title: 'Props' }, ...(facts.length ? [{ id: 'facts', title: 'Thông tin khai báo' }] : [])],
        a11y: [...(doc?.a11y ?? []).map((r, i) => ({ id: `a11y-${i}`, title: r.title })), { id: 'a11y-wcag', title: 'Tiêu chí WCAG 2.2 AA cần soát' }],
      }
    : undefined;

  return (
    <DsComponentShell
      dataId={dataId}
      lib={lib}
      libLabel={libLabel}
      slug={e.slug}
      name={e.name}
      importCode={doc?.importCode ?? ''}
      importNoteHtml={doc?.importNoteHtml ?? ''}
      preview={e.hasExamples && demo && preview ? { src: preview.src, frameId: preview.frameId, ruleBelow: preview.ruleBelow, anchorId: fullBody ? preview.id : undefined, title: demo.title, ruleHtml: demo.ruleHtml, code: demo.code } : null}
      header={<Header libLabel={libLabel} kit={kit} e={e} isElement={guide?.type === 'element'} dataId={dataId} />}
      overview={overview}
      properties={properties}
      accessibility={accessibility}
      pager={pager}
      toc={toc}
    />
  );
}
