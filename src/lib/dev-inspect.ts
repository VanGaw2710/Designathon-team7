/**
 * Inspect của Flow viewer (Phase 4 mode Dev selection → v3 2026-11-29, D13: cột phải "Inspect" ở mode Default + Dev) — iframe CÙNG ORIGIN.
 * v3: cây DOM + thống kê comp DS (`data-ds` — quy ước modules/prototype/CLAUDE.md) · token màu toàn màn (badge alias = token trỏ var(--khác)) ·
 *   overlay vẽ khung KHÔNG chặn chuột ở mode Default (`pick: false` — prototype bấm thử bình thường) · viền toàn bộ element · chép context cho AI.
 * Click element → getComputedStyle → CSS gọn + map giá trị → token của CHÍNH prototype (biến `--*` khai trên `:root` / `html`),
 * không khớp token nào → "Chưa đặt tên" (PLAN §3). 2 token cùng giá trị → giữ mọi ứng viên, không đoán (PLAN §6).
 * Chỉ chạy ở client. DOM prototype chỉ thêm 1 lớp overlay (Shadow DOM) — iframe nạp lại khi rời mode là sạch.
 * DS v2 (2026-11-29, PLAN §5.11 D — dùng chung Flow viewer + preview trang component DS): thêm nhóm **Effect** (box-shadow · backdrop-filter · filter,
 *   map token đổ bóng `--shadow-*` + blur) · **Asset** (`<img>` · svg — icon ZEN nhận qua `data-icon` · ảnh nền `url()`) · context AI nhận dòng nguồn tuỳ nơi.
 */

import { selectorOf } from './note-overlay';

/* ---------- Bảng token của prototype ---------- */

export type TokenKind = 'color' | 'length' | 'number' | 'font' | 'shadow' | 'other';
export type Token = { name: string; value: string; kind: TokenKind };
/** alias: token khai bằng var(--khác) → tên token đích */
export type TokenTable = { count: number; byKey: Map<string, Token[]>; alias: Map<string, string>; byName: Map<string, Token> };

/** Vai trò của thuộc tính → lọc token theo tên, tránh "font-size 16px → --space-4" */
type Role = 'color' | 'space' | 'radius' | 'type' | 'weight' | 'family' | 'blur';
const ROLE_RE: Record<Exclude<Role, 'color'>, RegExp> = {
  space: /space|spacing|gap|pad|margin|inset|gutter/i,
  radius: /radius|round|corner/i,
  type: /font|text|leading|line|tracking|letter|type/i,
  weight: /weight/i,
  family: /font|family|typeface/i,
  blur: /blur/i,
};
const ANY_ROLE = Object.values(ROLE_RE);

const px = (v: string) => `${Number(parseFloat(v).toFixed(2))}px`;
const normFamily = (v: string) => v.replace(/["']/g, '').replace(/\s*,\s*/g, ',').trim().toLowerCase();

/** rgb()/rgba() → #rrggbb(aa). Hệ màu khác (oklch…) giữ nguyên chuỗi */
export function toHex(rgb: string): string {
  const m = rgb.match(/^rgba?\(([^)]+)\)$/);
  if (!m) return rgb;
  const [r, g, b, a = '1'] = m[1].split(/[\s,/]+/).filter(Boolean);
  const hex = [r, g, b].map((n) => Math.round(Number(n)).toString(16).padStart(2, '0')).join('');
  const alpha = Number(a);
  return `#${hex}${alpha < 1 ? Math.round(alpha * 255).toString(16).padStart(2, '0') : ''}`;
}
const isTransparent = (c: string) => c === 'transparent' || /rgba?\([^)]*[,/]\s*0\)$/.test(c);
/** box-shadow đã tính → bỏ lớp trong suốt (Tailwind xếp sẵn lớp ring / shadow rỗng `rgba(0, 0, 0, 0) 0px 0px 0px 0px`) — rỗng hết = '' */
export const cleanShadow = (v: string) =>
  v === 'none' ? '' : v.split(/,(?![^(]*\))/).map((x) => x.trim()).filter((x) => !/^(transparent|rgba?\([^)]*[,/]\s*0\))(\s|$)/.test(x)).join(', ');

/** Biến `--*` khai trên selector bắt đầu bằng `:root` / `html` (kể cả trong @media) + inline style của <html> → giá trị KHAI (chưa giải var) */
function tokenNames(doc: Document): Map<string, string> {
  const names = new Map<string, string>();
  const visit = (rules: CSSRuleList) => {
    for (const r of Array.from(rules)) {
      // duck typing — CSSStyleRule của iframe là constructor khác, instanceof sai
      const sel = (r as CSSStyleRule).selectorText;
      const style = (r as CSSStyleRule).style;
      if (sel && style && sel.split(',').some((s) => /^\s*(:root|html)\b/.test(s))) {
        for (let i = 0; i < style.length; i++) if (style[i].startsWith('--')) names.set(style[i], style.getPropertyValue(style[i]).trim());
      }
      const inner = (r as CSSGroupingRule).cssRules;
      if (inner) visit(inner);
    }
  };
  for (const sheet of Array.from(doc.styleSheets)) {
    try {
      visit(sheet.cssRules);
    } catch {
      /* stylesheet khác origin (vd Google Fonts) — bỏ qua */
    }
  }
  const inline = doc.documentElement.style;
  for (let i = 0; i < inline.length; i++) if (inline[i].startsWith('--')) names.set(inline[i], inline.getPropertyValue(inline[i]).trim());
  return names;
}

/** Đọc token đang có hiệu lực (theo theme / media hiện tại) — gọi lại khi đổi breakpoint nếu token theo @media */
export function readTokens(doc: Document): TokenTable {
  const win = doc.defaultView;
  const byKey = new Map<string, Token[]>();
  const alias = new Map<string, string>();
  const byName = new Map<string, Token>();
  if (!win) return { count: 0, byKey, alias, byName };
  const root = win.getComputedStyle(doc.documentElement);
  const probe = doc.createElement('span');
  probe.style.display = 'none';
  doc.documentElement.appendChild(probe);
  const pcs = win.getComputedStyle(probe);
  let count = 0;

  for (const [name, declared] of tokenNames(doc)) {
    const target = declared.match(/^var\(\s*(--[\w-]+)\s*[,)]/)?.[1];
    if (target) alias.set(name, target);
    const raw = root.getPropertyValue(name).trim();
    if (!raw) continue;
    let kind: TokenKind = 'other';
    let value = raw;
    probe.style.color = '';
    probe.style.color = raw;
    probe.style.paddingLeft = '';
    probe.style.paddingLeft = raw;
    if (probe.style.color) {
      kind = 'color';
      value = toHex(pcs.color);
    } else if (/^-?\d+(\.\d+)?$/.test(raw)) {
      kind = 'number';
    } else if (probe.style.paddingLeft && pcs.paddingLeft.endsWith('px')) {
      kind = 'length';
      value = px(pcs.paddingLeft);
    } else if (ROLE_RE.family.test(name)) {
      kind = 'font';
      value = normFamily(raw);
    } else if (/shadow|elevation/i.test(name)) {
      // Đổ bóng: chuẩn hoá qua probe → cùng dạng với getComputedStyle(el).boxShadow
      probe.style.boxShadow = '';
      probe.style.boxShadow = raw;
      if (probe.style.boxShadow) {
        kind = 'shadow';
        value = cleanShadow(pcs.boxShadow) || 'none';
      }
    }
    const key = `${kind}:${value}`;
    const t = { name, value, kind };
    byKey.set(key, [...(byKey.get(key) ?? []), t]);
    byName.set(name, t);
    count++;
  }
  probe.remove();
  return { count, byKey, alias, byName };
}

function match(table: TokenTable, kind: TokenKind, value: string, role: Role): string[] {
  const list = table.byKey.get(`${kind}:${value}`) ?? [];
  if (role === 'color') return list.map((t) => t.name);
  const re = ROLE_RE[role];
  // tên đúng vai trò, hoặc tên chung chung (không mang vai trò nào) thì vẫn nhận
  if (role === 'blur') return list.filter((t) => re.test(t.name)).map((t) => t.name); // blur: chỉ token tên có "blur"
  return list.filter((t) => re.test(t.name) || !ANY_ROLE.some((r) => r.test(t.name))).map((t) => t.name);
}

/* ---------- Đọc 1 element ---------- */

/** Asset trong màn: ảnh `<img>` · icon ZEN (`data-icon`) · svg inline · ảnh nền `url()` */
export type Asset = { kind: 'img' | 'icon' | 'svg' | 'bg'; name: string; src: string; thumb: string };

export type Usage = {
  key: string;
  group: 'color' | 'typography' | 'effect' | 'asset';
  /** Giá trị hiển thị: #hex · "16/24 · 600 · Inter" */
  value: string;
  /** Màu cho ô swatch (group color) */
  swatch?: string;
  /** Typography: từng phần + token khớp */
  parts?: { label: string; value: string; tokens: string[] }[];
  tokens: string[];
  /** Ứng viên cùng giá trị nhưng tên không khớp class nào của element (DS v2 — ZEN 1 màu trùng ~20 token): hiện "+N", giữ đủ để tra */
  alt?: string[];
  named: boolean;
  /** Thuộc tính dùng giá trị này (chữ · nền · viền …) */
  props: string[];
  elements: Element[];
  asset?: Asset;
};

export type NodeRef = { el: Element; label: string };

export type Inspection = {
  el: Element;
  label: string;
  dataId: string | null;
  /** data-ds — tên component DS (quy ước modules/prototype/CLAUDE.md) */
  ds: string | null;
  selector: string;
  size: { w: number; h: number };
  /** Tổ tiên từ <body> tới thẻ đang chọn (gồm nó) */
  path: NodeRef[];
  children: NodeRef[];
  css: string;
  /** Màu · chữ · effect · asset dùng trong thẻ đang chọn và cây con */
  usages: Usage[];
  scanned: number;
  truncated: boolean;
};

const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'LINK', 'META', 'TEMPLATE', 'NOSCRIPT', 'HEAD', 'TITLE']);
const SVG_SHAPES = new Set(['path', 'circle', 'rect', 'line', 'polyline', 'polygon', 'ellipse', 'text']);
const OVERLAY_ATTR = 'data-ws-dev-overlay';
const SCAN_LIMIT = 1500;
const CHILD_LIMIT = 40;

export function labelOf(el: Element): string {
  const tag = el.tagName.toLowerCase();
  const id = el.id ? `#${el.id}` : '';
  const cls = Array.from(el.classList)
    .slice(0, 2)
    .map((c) => `.${c}`)
    .join('');
  return `${tag}${id}${cls}`;
}

const ownText = (el: Element) => Array.from(el.childNodes).some((n) => n.nodeType === 3 && n.textContent?.trim());
const isSkipped = (el: Element) => SKIP_TAGS.has(el.tagName) || el.hasAttribute(OVERLAY_ATTR);

export function scan(root: Element, table: TokenTable): { usages: Usage[]; scanned: number; truncated: boolean } {
  const win = root.ownerDocument.defaultView;
  const map = new Map<string, Usage>();
  if (!win) return { usages: [], scanned: 0, truncated: false };

  const add = (key: string, init: () => Omit<Usage, 'props' | 'elements' | 'key'>, prop: string, el: Element) => {
    let u = map.get(key);
    if (!u) {
      u = { key, ...init(), props: [], elements: [] };
      map.set(key, u);
    }
    if (!u.props.includes(prop)) u.props.push(prop);
    if (!u.elements.includes(el)) u.elements.push(el);
  };
  const color = (c: string, prop: string, el: Element) => {
    if (!c || isTransparent(c) || !/^(rgb|#|color|oklch|oklab|lab|lch|hsl|hwb)/.test(c)) return;
    const hex = toHex(c);
    add(
      `color:${hex}`,
      () => {
        const tokens = match(table, 'color', hex, 'color');
        return { group: 'color', value: hex, swatch: c, tokens, named: tokens.length > 0 };
      },
      prop,
      el,
    );
  };

  const effect = (prop: string, value: string, tokens: string[], el: Element) =>
    add(`effect:${prop}:${value}`, () => ({ group: 'effect', value, tokens, named: tokens.length > 0 }), prop, el);
  const asset = (a: Asset, el: Element) =>
    add(`asset:${a.kind}:${a.kind === 'svg' ? a.thumb : a.src}`, () => ({ group: 'asset', value: a.name, tokens: [], named: true, asset: a }), a.kind === 'bg' ? 'nền' : a.kind, el);

  const origin = root.ownerDocument.location?.origin ?? '';
  const rel = (src: string) => (origin && src.startsWith(origin + '/') ? src.slice(origin.length) : src);

  const all = [root, ...Array.from(root.querySelectorAll('*'))];
  let scanned = 0;
  for (const el of all) {
    if (scanned >= SCAN_LIMIT) break;
    if (isSkipped(el) || el.closest(`[${OVERLAY_ATTR}]`) || el.getClientRects().length === 0) continue;
    scanned++;
    const cs = win.getComputedStyle(el);
    const text = ownText(el);

    if (text) color(cs.color, 'chữ', el);
    color(cs.backgroundColor, 'nền', el);
    for (const side of ['Top', 'Right', 'Bottom', 'Left'] as const) {
      const w = cs.getPropertyValue(`border-${side.toLowerCase()}-width`);
      const s = cs.getPropertyValue(`border-${side.toLowerCase()}-style`);
      if (parseFloat(w) > 0 && s !== 'none') color(cs.getPropertyValue(`border-${side.toLowerCase()}-color`), 'viền', el);
    }
    if (el.namespaceURI === 'http://www.w3.org/2000/svg' && SVG_SHAPES.has(el.tagName.toLowerCase())) {
      if (cs.fill !== 'none') color(cs.fill, 'fill', el);
      if (cs.stroke !== 'none' && parseFloat(cs.strokeWidth) > 0) color(cs.stroke, 'stroke', el);
    }

    // Effect — đổ bóng khớp nguyên chuỗi token `--shadow-*`; blur(Npx) khớp token độ dài tên có "blur"
    const shadow = cleanShadow(cs.boxShadow);
    if (shadow) effect('đổ bóng', shadow, table.byKey.get(`shadow:${shadow}`)?.map((t) => t.name) ?? [], el);
    const bf = cs.getPropertyValue('backdrop-filter') || cs.getPropertyValue('-webkit-backdrop-filter');
    if (bf && bf !== 'none') effect('blur nền', bf, blurTokens(bf, table), el);
    if (cs.filter && cs.filter !== 'none') effect('filter', cs.filter, blurTokens(cs.filter, table), el);

    // Asset — đường dẫn cùng origin hiện gọn (/zen/images/3.webp), ảnh thu nhỏ giữ URL đầy đủ
    const tag = el.tagName.toLowerCase();
    if (tag === 'img') {
      const src = (el as HTMLImageElement).currentSrc || (el as HTMLImageElement).src;
      if (src) asset({ kind: 'img', name: fileName(src), src: rel(src), thumb: src }, el);
    } else if (tag === 'svg' && el.namespaceURI === 'http://www.w3.org/2000/svg' && !el.parentElement?.closest('svg')) {
      const icon = el.getAttribute('data-icon');
      const thumb = svgThumb(el as SVGSVGElement, cs.color);
      if (icon) asset({ kind: 'icon', name: icon, src: icon, thumb }, el);
      else asset({ kind: 'svg', name: el.getAttribute('aria-label') || 'svg inline', src: `${Math.round(el.getBoundingClientRect().width)}×${Math.round(el.getBoundingClientRect().height)}`, thumb }, el);
    }
    if (cs.backgroundImage && cs.backgroundImage !== 'none')
      for (const m of cs.backgroundImage.matchAll(/url\(["']?([^"')]+)["']?\)/g)) asset({ kind: 'bg', name: fileName(m[1]), src: rel(m[1]), thumb: m[1] }, el);

    if (text) {
      const parts = typeParts(cs, table);
      const key = `type:${parts.map((p) => p.value).join('|')}`;
      add(
        key,
        () => ({
          group: 'typography',
          value: parts.map((p) => p.value).join(' · '),
          parts,
          tokens: parts.flatMap((p) => p.tokens),
          named: parts.every((p) => p.tokens.length > 0),
        }),
        'chữ',
        el,
      );
    }
  }

  // DS v2: nhiều token cùng giá trị → token có tên nằm trong class của element (utility Tailwind `zen-bg-brand-primary` ↔ `--zen-bg-color-brand-primary`,
  // `text-(--zen-object-color-tab)`) đứng trước, phần còn lại thành `alt`. Không khớp class nào → giữ nguyên mọi ứng viên (PLAN §6: không đoán)
  for (const u of map.values()) {
    if (u.tokens.length < 2 || u.group === 'typography') continue;
    // + class của 3 tầng cha: màu chữ thường kế thừa từ thẻ bọc (`text-content-…` đặt ở cha)
    const classes = new Set<string>();
    for (const el of u.elements.slice(0, 50)) for (let n: Element | null = el, i = 0; n && i < 4; n = n.parentElement, i++) n.classList.forEach((c) => classes.add(c));
    const used = u.tokens.filter((t) => {
      const k = t.replace(/^--(color-)?/, '');
      // tên token mới (plan-token-naming): --background-color-x ↔ bg-x · --border-color-x ↔ border-x · --object-color-x ↔ object-x · --zen-bg-color-x ↔ zen-bg-x
      const k2 = t.replace(/^--background-color-/, 'bg-').replace(/^--border-color-/, 'border-').replace(/^--object-color-/, 'object-').replace(/^--zen-(bg|object|border)-color-/, 'zen-$1-');
      for (const c of classes) if (c === k || c.endsWith(`-${k}`) || (k2 !== t && c.replace(/\/\d+$/, '') === k2) || c.includes(`(${t})`) || c.includes(`(${t},`) || c.includes(`:${t})`)) return true;
      return false;
    });
    if (used.length && used.length < u.tokens.length) {
      u.alt = u.tokens.filter((t) => !used.includes(t));
      u.tokens = used;
    }
  }

  // v3: xếp theo tần suất (×số lần), bằng nhau thì "chưa đặt tên" lên trước (soát hardcode)
  const usages = [...map.values()].sort((a, b) => b.elements.length - a.elements.length || Number(a.named) - Number(b.named));
  return { usages, scanned, truncated: scanned >= SCAN_LIMIT };
}

const fileName = (src: string) => {
  if (src.startsWith('data:')) return 'data URL';
  try {
    return decodeURIComponent(new URL(src, 'http://x').pathname.split('/').pop() || src);
  } catch {
    return src;
  }
};

/** blur(24px) trong filter / backdrop-filter → token độ dài có "blur" trong tên */
function blurTokens(v: string, table: TokenTable) {
  return [...v.matchAll(/blur\(([\d.]+)px\)/g)].flatMap((m) => match(table, 'length', px(m[1]), 'blur'));
}

/** Ảnh thu nhỏ của svg inline — data URL (thẻ <img> không chạy script), currentColor = màu chữ đang tính */
function svgThumb(svg: SVGSVGElement, color: string) {
  const c = svg.cloneNode(true) as SVGSVGElement;
  c.setAttribute('style', `color:${color}`);
  c.removeAttribute('class');
  if (!c.getAttribute('xmlns')) c.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(c))}`;
}

function typeParts(cs: CSSStyleDeclaration, table: TokenTable) {
  const family = cs.fontFamily;
  const parts = [
    { label: 'Font', value: family.split(',')[0].replace(/["']/g, '').trim(), tokens: match(table, 'font', normFamily(family), 'family') },
    { label: 'Cỡ', value: px(cs.fontSize), tokens: match(table, 'length', px(cs.fontSize), 'type') },
    { label: 'Đậm', value: cs.fontWeight, tokens: match(table, 'number', cs.fontWeight, 'weight') },
  ];
  if (cs.lineHeight.endsWith('px')) parts.push({ label: 'Dòng', value: px(cs.lineHeight), tokens: match(table, 'length', px(cs.lineHeight), 'type') });
  if (cs.letterSpacing !== 'normal' && parseFloat(cs.letterSpacing) !== 0)
    parts.push({ label: 'Giãn', value: px(cs.letterSpacing), tokens: match(table, 'length', px(cs.letterSpacing), 'type') });
  return parts;
}

/* ---------- Hand-off CSS ---------- */

type Decl = { prop: string; value: string; note?: string };

function handoffCss(el: Element, table: TokenTable, label: string, size: { w: number; h: number }, dataId: string | null): string {
  const cs = el.ownerDocument.defaultView!.getComputedStyle(el);
  const out: Decl[] = [];
  const unnamed: string[] = [];

  /** Giá trị → var(--token) nếu khớp, ghi chú giá trị gốc / ứng viên khác */
  const tok = (raw: string, kind: TokenKind, role: Role, key = raw) => {
    const names = match(table, kind, key, role);
    if (!names.length) {
      unnamed.push(raw);
      return { v: raw, n: false, alt: [] as string[] };
    }
    return { v: `var(${names[0]})`, n: true, alt: names.slice(1) };
  };
  const push = (prop: string, parts: ReturnType<typeof tok>[], raws: string[]) => {
    const value = parts.map((p) => p.v).join(' ');
    const anyNamed = parts.some((p) => p.n);
    const missing = parts.some((p) => !p.n);
    const alt = parts.flatMap((p) => p.alt);
    const notes = [anyNamed ? raws.join(' ') : '', missing ? 'chưa đặt tên' : '', alt.length ? `cũng khớp ${alt.join(', ')}` : ''].filter(Boolean);
    out.push({ prop, value, note: notes.join(' · ') || undefined });
  };
  const lengthTok = (v: string, role: Role) => (parseFloat(v) === 0 && v.endsWith('px') ? { v: '0', n: true, alt: [] } : tok(px(v), 'length', role));
  const shorthand = (vals: string[]) => {
    const [t, r, b, l] = vals;
    if (t === r && r === b && b === l) return [t];
    if (t === b && r === l) return [t, r];
    if (r === l) return [t, r, b];
    return vals;
  };
  const box = (prop: string, sides: string[], role: Role) => {
    const vals = sides.map((s) => cs.getPropertyValue(s));
    if (vals.every((v) => parseFloat(v) === 0)) return;
    const short = shorthand(vals.map((v) => (v.endsWith('px') ? px(v) : v)));
    push(prop, short.map((v) => (v.endsWith('px') ? lengthTok(v, role) : { v, n: true, alt: [] })), short);
  };
  const colorDecl = (prop: string, c: string) => {
    if (!c || isTransparent(c)) return;
    const hex = toHex(c);
    push(prop, [tok(hex, 'color', 'color')], [hex]);
  };

  // Bố cục
  const display = cs.display;
  if (/flex|grid/.test(display) || display === 'none' || display.startsWith('inline')) out.push({ prop: 'display', value: display });
  if (cs.position !== 'static') out.push({ prop: 'position', value: cs.position });
  if (/flex/.test(display)) {
    if (cs.flexDirection !== 'row') out.push({ prop: 'flex-direction', value: cs.flexDirection });
    if (cs.flexWrap !== 'nowrap') out.push({ prop: 'flex-wrap', value: cs.flexWrap });
  }
  if (/grid/.test(display) && cs.gridTemplateColumns !== 'none') out.push({ prop: 'grid-template-columns', value: cs.gridTemplateColumns });
  if (/flex|grid/.test(display)) {
    if (!['normal', 'stretch'].includes(cs.alignItems)) out.push({ prop: 'align-items', value: cs.alignItems });
    if (!['normal', 'flex-start', 'start'].includes(cs.justifyContent)) out.push({ prop: 'justify-content', value: cs.justifyContent });
    const rg = cs.rowGap;
    const cg = cs.columnGap;
    if (rg !== 'normal' && cg !== 'normal' && (parseFloat(rg) > 0 || parseFloat(cg) > 0)) {
      if (rg === cg) push('gap', [lengthTok(rg, 'space')], [px(rg)]);
      else push('gap', [lengthTok(rg, 'space'), lengthTok(cg, 'space')], [px(rg), px(cg)]);
    }
  }
  if (cs.flexGrow !== '0') out.push({ prop: 'flex-grow', value: cs.flexGrow });
  box('padding', ['padding-top', 'padding-right', 'padding-bottom', 'padding-left'], 'space');
  box('margin', ['margin-top', 'margin-right', 'margin-bottom', 'margin-left'], 'space');

  // Viền + bo góc
  const sides = ['top', 'right', 'bottom', 'left'].map((s) => ({
    s,
    w: cs.getPropertyValue(`border-${s}-width`),
    st: cs.getPropertyValue(`border-${s}-style`),
    c: cs.getPropertyValue(`border-${s}-color`),
  }));
  const visible = sides.filter((x) => parseFloat(x.w) > 0 && x.st !== 'none');
  const same = visible.length === 4 && visible.every((x) => x.w === visible[0].w && x.st === visible[0].st && x.c === visible[0].c);
  for (const x of same ? [visible[0]] : visible) {
    const hex = toHex(x.c);
    const c = tok(hex, 'color', 'color');
    push(same ? 'border' : `border-${x.s}`, [{ v: `${px(x.w)} ${x.st}`, n: true, alt: [] }, c], [hex]);
  }
  box('border-radius', ['border-top-left-radius', 'border-top-right-radius', 'border-bottom-right-radius', 'border-bottom-left-radius'], 'radius');

  // Màu
  colorDecl('background', cs.backgroundColor);
  if (cs.backgroundImage !== 'none') out.push({ prop: 'background-image', value: cs.backgroundImage });
  colorDecl('color', cs.color);
  if (el.namespaceURI === 'http://www.w3.org/2000/svg') {
    if (cs.fill !== 'none') colorDecl('fill', cs.fill);
    if (cs.stroke !== 'none') colorDecl('stroke', cs.stroke);
  }

  // Chữ — chỉ thẻ có chữ trực tiếp
  if (ownText(el)) {
    const f = tok(cs.fontFamily, 'font', 'family', normFamily(cs.fontFamily));
    out.push({ prop: 'font-family', value: f.v, note: f.n ? undefined : 'chưa đặt tên' });
    push('font-size', [lengthTok(cs.fontSize, 'type')], [px(cs.fontSize)]);
    push('font-weight', [tok(cs.fontWeight, 'number', 'weight')], [cs.fontWeight]);
    if (cs.lineHeight.endsWith('px')) push('line-height', [lengthTok(cs.lineHeight, 'type')], [px(cs.lineHeight)]);
    if (cs.letterSpacing !== 'normal' && parseFloat(cs.letterSpacing) !== 0) push('letter-spacing', [lengthTok(cs.letterSpacing, 'type')], [px(cs.letterSpacing)]);
    if (['center', 'right', 'end', 'justify'].includes(cs.textAlign)) out.push({ prop: 'text-align', value: cs.textAlign });
    if (cs.textTransform !== 'none') out.push({ prop: 'text-transform', value: cs.textTransform });
  }

  // Khác
  if (Number(cs.opacity) < 1) out.push({ prop: 'opacity', value: cs.opacity });
  if (cs.boxShadow !== 'none') out.push({ prop: 'box-shadow', value: cs.boxShadow });
  if (cs.overflow !== 'visible') out.push({ prop: 'overflow', value: cs.overflow });

  const selector = el.id ? `#${el.id}` : el.classList.length ? `.${Array.from(el.classList).join('.')}` : el.tagName.toLowerCase();
  const head = [`/* ${label}${dataId ? ` [data-id="${dataId}"]` : ''} · ${size.w} × ${size.h}`, unnamed.length ? ` · ${unnamed.length} giá trị chưa đặt tên` : '', ' */'].join('');
  const body = out.map((d) => `  ${d.prop}: ${d.value};${d.note ? ` /* ${d.note.replace(/\*\//g, '* /')} */` : ''}`).join('\n');
  return `${head}\n${selector} {\n${body}\n}`;
}

export function inspect(el: Element, table: TokenTable): Inspection {
  const doc = el.ownerDocument;
  const rect = el.getBoundingClientRect();
  const size = { w: Math.round(rect.width), h: Math.round(rect.height) };
  const label = labelOf(el);
  const dataId = el.getAttribute('data-id');
  const ds = el.getAttribute('data-ds');

  const path: NodeRef[] = [];
  for (let n: Element | null = el; n && n !== doc.documentElement; n = n.parentElement) path.unshift({ el: n, label: labelOf(n) });
  const children = Array.from(el.children)
    .filter((c) => !isSkipped(c))
    .slice(0, CHILD_LIMIT)
    .map((c) => ({ el: c, label: labelOf(c) }));

  return { el, label, dataId, ds, selector: selectorOf(el), size, path, children, css: handoffCss(el, table, label, size, dataId), ...scan(el, table) };
}


/* ---------- Cấu trúc màn (v3): cây DOM + thống kê comp DS ---------- */

/** element = mọi element đang hiện · comp DS = có `data-ds` · ngoài DS = có `data-id`, không `data-ds`, không nằm trong 1 comp DS */
export type DomStats = { total: number; ds: number; outside: number };
export type DomNode = {
  key: string;
  el: Element;
  /** Nhãn: data-ds › data-id › .class › tag */
  label: string;
  tag: string;
  ds: string | null;
  dataId: string | null;
  children: DomNode[];
  /** Của cả cây con (gồm chính nó) */
  stats: DomStats;
};
export type ScreenScan = { root: DomNode | null; usages: Usage[]; tokens: TokenTable; scanned: number; truncated: boolean };

const TREE_LIMIT = 1500;

export function nodeLabel(el: Element) {
  const ds = el.getAttribute('data-ds');
  const id = el.getAttribute('data-id');
  const cls = el.classList[0];
  return ds ?? id ?? (cls ? `.${cls}` : el.tagName.toLowerCase());
}

/** Cây DOM của `root` (mặc định <body>) — bỏ thẻ không hiện / overlay, không đi vào trong <svg> */
export function domTree(root: Element): DomNode | null {
  let n = 0;
  const walk = (el: Element, key: string, inDs: boolean): DomNode | null => {
    if (n >= TREE_LIMIT || isSkipped(el) || el.getClientRects().length === 0) return null;
    n++;
    const ds = el.getAttribute('data-ds');
    const dataId = el.getAttribute('data-id');
    const node: DomNode = {
      key, el, label: nodeLabel(el), tag: el.tagName.toLowerCase(), ds, dataId, children: [],
      stats: { total: 1, ds: ds ? 1 : 0, outside: dataId && !ds && !inDs ? 1 : 0 },
    };
    if (el.namespaceURI !== 'http://www.w3.org/2000/svg') {
      Array.from(el.children).forEach((c, i) => {
        const child = walk(c, `${key}.${i}`, inDs || !!ds);
        if (!child) return;
        node.children.push(child);
        node.stats.total += child.stats.total;
        node.stats.ds += child.stats.ds;
        node.stats.outside += child.stats.outside;
      });
    }
    return node;
  };
  return walk(root, '0', !!root.parentElement?.closest('[data-ds]'));
}

/** Quét cả màn: cây + màu / chữ toàn màn + bảng token (Quét lại = gọi lại hàm này) */
export function scanScreen(doc: Document): ScreenScan {
  const tokens = readTokens(doc);
  if (!doc.body) return { root: null, usages: [], tokens, scanned: 0, truncated: false };
  return { root: domTree(doc.body), tokens, ...scan(doc.body, tokens) };
}

/** Nút trong cây ứng với element (để "Comp này" + mở nhánh tới element đang chọn) */
export function findNode(root: DomNode | null, el: Element | null): DomNode[] {
  if (!root || !el) return [];
  const path: DomNode[] = [];
  const visit = (n: DomNode): boolean => {
    path.push(n);
    if (n.el === el) return true;
    if (n.el.contains(el)) for (const c of n.children) if (visit(c)) return true;
    path.pop();
    return false;
  };
  visit(root);
  return path;
}

/* ---------- Chép context cho AI (v3 — thay "Handoff code" chỉ có CSS; dán thẳng vào prompt, nguyên tắc 5) ---------- */

export type AiContextInput = {
  /** "Thanh toán › 2. Xác nhận đơn hàng" · "ZEN Kaiz › Avatar" */
  title: string;
  /** Dòng nguồn (markdown) — Flow: flow / màn · file prototype · URL · khung · DS: thư viện · slug · comp · URL preview */
  source: string[];
  /** DS: dòng import của comp — in thành khối code */
  importCode?: string;
  screen: ScreenScan;
  /** Element đang chọn — null = cả màn */
  pick: Inspection | null;
};

const tokenName = (t: string, table: TokenTable) => (table.alias.has(t) ? `${t} (alias → ${table.alias.get(t)})` : t);
const tokenLine = (u: Usage, table: TokenTable) => {
  if (u.asset) return `- ${u.asset.kind}: ${u.asset.name}${u.asset.kind === 'svg' ? '' : ` — ${u.asset.src.startsWith('data:') ? 'data URL' : u.asset.src}`} ×${u.elements.length}`;
  if (u.group === 'effect') return `- Effect ${u.props.join(', ')}: ${u.value} (${u.tokens.length ? u.tokens.map((t) => tokenName(t, table)).join(' | ') : 'CHƯA ĐẶT TÊN'}) ×${u.elements.length}`;
  if (u.parts) return `- Chữ: ${u.parts.map((p) => `${p.label} ${p.value} (${p.tokens.length ? p.tokens.map((t) => tokenName(t, table)).join(' | ') : 'chưa đặt tên'})`).join(' · ')} ×${u.elements.length}`;
  const names = u.tokens.map((t) => tokenName(t, table));
  return `- ${names.length ? names.join(' | ') : 'CHƯA ĐẶT TÊN'}: ${u.value} — ${u.props.join(', ')} ×${u.elements.length}`;
};

function outline(node: DomNode, depth: number, max: number, out: string[]) {
  if (out.length > 120) return;
  const meta = [node.ds && `data-ds="${node.ds}"`, node.dataId && `data-id="${node.dataId}"`].filter(Boolean).join(' ');
  out.push(`${'  '.repeat(depth)}- ${node.tag}${meta ? ` [${meta}]` : node.label !== node.tag ? ` ${node.label}` : ''}${node.children.length ? ` (${node.children.length})` : ''}`);
  if (depth < max) node.children.forEach((c) => outline(c, depth + 1, max, out));
}

export function aiContext({ title, source, importCode, screen, pick }: AiContextInput): string {
  const scope = pick ? findNode(screen.root, pick.el).pop() ?? null : screen.root;
  const st = scope?.stats;
  const all = pick ? pick.usages : screen.usages;
  const usages = all.filter((u) => u.group !== 'asset');
  const assets = all.filter((u) => u.group === 'asset');
  const lines = [
    `# Context UI — ${title}${pick ? ` · element ${pick.label}` : ' · cả màn'}`,
    '',
    ...source,
    st ? `- Cấu trúc: ${st.total} element · ${st.ds} comp DS · ${st.outside} ngoài DS (data-ds = component DS · ngoài DS = có data-id, không data-ds)` : '',
  ];
  if (importCode) lines.push('', '## Import', '```tsx', importCode, '```');
  if (pick) {
    lines.push(
      '',
      '## Element đang chọn',
      `- Selector: \`${pick.selector}\``,
      `- data-id: ${pick.dataId ? `\`${pick.dataId}\`` : '(không có)'}`,
      `- data-ds: ${pick.ds ? `\`${pick.ds}\`` : '(không — ngoài DS)'}`,
      `- Cỡ: ${pick.size.w} × ${pick.size.h}`,
    );
  }
  lines.push('', `## Token đang dùng (${pick ? 'element + cây con' : 'cả màn'})`, ...usages.map((u) => tokenLine(u, screen.tokens)));
  if (assets.length) lines.push('', '## Asset (ảnh · icon · svg)', ...assets.map((u) => tokenLine(u, screen.tokens)));
  if (pick) lines.push('', '## CSS', '```css', pick.css, '```');
  if (scope) {
    const out: string[] = [];
    outline(scope, 0, pick ? 6 : 3, out);
    lines.push('', `## Cấu trúc${pick ? '' : ' (3 tầng đầu)'}`, ...out);
  }
  return lines.filter((l, i, a) => l !== '' || a[i - 1] !== '').join('\n').trim() + '\n';
}

/* ---------- Overlay + bắt chuột trong iframe ---------- */

export type DevInspector = {
  select: (el: Element | null) => void;
  hover: (el: Element | null) => void;
  /** Nháy khung các element (nút định vị ở panel Token, bấm nút trong cây) */
  flash: (els: Element[]) => void;
  /** Viền toàn bộ element (bơm CSS outline vào iframe) */
  outlineAll: (on: boolean) => void;
  /** Chấm số chỗ bấm (plan-flow-graph G3): mỗi chấm gắn góc trên-phải element `[data-id=hotspot]`, bấm chấm = `onSpot(n)`. [] = gỡ hết */
  setSpots: (spots: Spot[]) => void;
  /** Nháy element của chấm số n (rê dòng "Bước sau" ở thẻ Mô tả bước) · null = thôi */
  hoverSpot: (n: number | null) => void;
  destroy: () => void;
};

/** 1 chấm số: số hiện trên chấm (khớp số ở "Bước sau") · data-id chỗ bấm · chữ khi rê chuột */
export type Spot = { n: number; hotspot: string; title: string };

export type DevInspectorOptions = {
  onSelect: (el: Element) => void;
  /** Màu overlay lấy từ token workspace (truyền vào để file này không hardcode) */
  colors: { accent: string; onAccent: string; flash: string };
  /** true (mode Dev) = hover / click trong prototype để chọn, chặn bấm · false (mode Default) = chỉ vẽ khung, prototype bấm thử bình thường */
  pick: boolean;
  /** Bấm chấm số → đi bước sau số n */
  onSpot?: (n: number) => void;
  /** Data-id chỗ bấm KHÔNG tìm thấy trong màn (báo lại mỗi khi đổi) — thẻ ghi "chưa gắn chỗ bấm" */
  onSpotsMissing?: (hotspots: string[]) => void;
};

const BLOCKED = ['click', 'dblclick', 'auxclick', 'mousedown', 'mouseup', 'pointerdown', 'pointerup', 'contextmenu', 'submit'] as const;
const FLASH_MS = 1200;

export function attachDevInspector(frame: HTMLIFrameElement, opts: DevInspectorOptions): DevInspector | null {
  let win: Window | null = null;
  let doc: Document | null = null;
  try {
    win = frame.contentWindow;
    doc = frame.contentDocument;
  } catch {
    return null;
  }
  if (!win || !doc?.body) return null;
  const { accent, onAccent, flash } = opts.colors;

  const host = doc.createElement('div');
  host.setAttribute(OVERLAY_ATTR, '');
  host.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2147483647;';
  const shadow = host.attachShadow({ mode: 'open' });
  shadow.innerHTML = `<style>
    .b{position:fixed;box-sizing:border-box;pointer-events:none;display:none}
    .h{border:1px solid ${accent}}
    .s{border:2px solid ${accent}}
    .f{border:2px dashed ${flash}}
    .l{position:fixed;display:none;padding:1px 4px;border-radius:2px;background:${accent};color:${onAccent};
       font:500 11px/16px ui-monospace,SFMono-Regular,Menlo,monospace;white-space:nowrap;pointer-events:none}
    .d{position:fixed;display:none;box-sizing:border-box;width:22px;height:22px;margin:0;padding:0;border-radius:999px;
       border:2px solid ${onAccent};background:${accent};color:${onAccent};cursor:pointer;pointer-events:auto;
       font:700 12px/18px system-ui,-apple-system,sans-serif;text-align:center;box-shadow:0 1px 4px rgba(0,0,0,.3);
       transition:transform .12s ease-out}
    .d:hover,.d.on{transform:scale(1.2)}
    .d.on{box-shadow:0 0 0 4px color-mix(in srgb, ${accent} 35%, transparent)}
  </style><div class="b h"></div><div class="b s"></div><div class="l"></div>`;
  doc.documentElement.appendChild(host);
  const [hoverBox, selBox] = Array.from(shadow.querySelectorAll<HTMLElement>('.b'));
  const tag = shadow.querySelector<HTMLElement>('.l')!;

  let hovered: Element | null = null;
  let selected: Element | null = null;
  let flashed: HTMLElement[] = [];
  let flashTargets: Element[] = [];
  let flashTimer = 0;
  let raf = 0;
  /* Chấm số chỗ bấm (G3) */
  let spots: { spot: Spot; dot: HTMLButtonElement }[] = [];
  // null = chưa báo lần nào → lần vẽ đầu luôn báo (kể cả khi đủ hết) để FlowViewer biết chỗ bấm nào đã từng hiện (QC 2026-12-20 đợt 7 #2)
  let missingKey: string | null = null;

  const place = (box: HTMLElement, el: Element | null) => {
    if (!el || !el.isConnected) {
      box.style.display = 'none';
      return null;
    }
    const r = el.getBoundingClientRect();
    Object.assign(box.style, { display: 'block', left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
    return r;
  };
  const draw = () => {
    raf = 0;
    place(hoverBox, hovered && hovered !== selected ? hovered : null);
    const r = place(selBox, selected);
    const target = selected ?? hovered;
    const tr = target === selected ? r : target?.getBoundingClientRect();
    if (target && tr) {
      tag.textContent = `${labelOf(target)} · ${Math.round(tr.width)}×${Math.round(tr.height)}`;
      tag.style.display = 'block';
      tag.style.left = `${Math.max(0, tr.left)}px`;
      tag.style.top = tr.top >= 18 ? `${tr.top - 18}px` : `${tr.bottom + 2}px`;
    } else tag.style.display = 'none';
    flashed.forEach((b, i) => place(b, flashTargets[i] ?? null));
    drawSpots();
  };
  /** `a|b` = data-id khác nhau theo khổ màn; data-id trùng (danh mục 2 bản, thẻ trong carousel) → lấy bản đầu đang hiện trọn trong bề ngang khung, không có thì bản đầu */
  /** 1 chặng của chỗ bấm (`a|b` = bản theo khổ màn) → element đang hiện */
  const stepEl = (hotspot: string) => {
    const all = hotspot.split('|').flatMap((id) => Array.from(doc!.querySelectorAll(`[data-id="${id}"]`)));
    const vw = doc!.documentElement.clientWidth;
    const inView = (el: Element) => {
      if (!el.getClientRects().length) return false;
      const r = el.getBoundingClientRect();
      return r.left >= 0 && r.right <= vw;
    };
    return all.find(inView) ?? all.find((el) => el.getClientRects().length) ?? all[0] ?? null;
  };
  /** QC 2026-12-20 đợt 8: chỗ bấm nhiều chặng `a+b+c` (thứ tự thao tác) → mọi element tìm thấy; chấm số đặt ở chặng đầu */
  const spotEls = (s: Spot) => s.hotspot.split('+').map(stepEl).filter((el): el is Element => !!el);
  const spotEl = (s: Spot) => spotEls(s)[0] ?? null;
  /** Chấm nằm góc trên-phải element (lấn ra ngoài nửa chấm), không lọt khỏi mép trái / phải khung · element ẩn → ẩn chấm */
  const drawSpots = () => {
    const missing: string[] = [];
    const vw = doc!.documentElement.clientWidth;
    for (const { spot, dot } of spots) {
      const el = spotEl(spot);
      const r = el?.getClientRects().length ? el.getBoundingClientRect() : null;
      if (!el) missing.push(spot.hotspot);
      if (!r) {
        dot.style.display = 'none';
        continue;
      }
      Object.assign(dot.style, { display: 'block', left: `${Math.min(Math.max(0, r.right - 14), vw - 22)}px`, top: `${Math.max(0, r.top - 8)}px` });
    }
    const key = missing.join(' ');
    if (key !== missingKey) {
      missingKey = key;
      opts.onSpotsMissing?.(missing);
    }
  };
  const schedule = () => {
    if (!raf) raf = win!.requestAnimationFrame(draw);
  };

  const pick = (e: Event) => {
    const t = e.target;
    return t && (t as Element).nodeType === 1 && !(t as Element).closest(`[${OVERLAY_ATTR}]`) && t !== doc!.documentElement ? (t as Element) : null;
  };
  const onMove = (e: Event) => {
    const el = pick(e);
    if (el !== hovered) {
      hovered = el;
      schedule();
    }
  };
  const onOut = (e: MouseEvent) => {
    if (!e.relatedTarget) {
      hovered = null;
      schedule();
    }
  };
  const block = (e: Event) => {
    // Chấm số (trong overlay) vẫn bấm được ở mode Dev
    if ((e.target as Element | null)?.closest?.(`[${OVERLAY_ATTR}]`)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (e.type === 'click') {
      const el = pick(e);
      if (el) opts.onSelect(el);
    }
  };

  if (opts.pick) {
    win.addEventListener('pointermove', onMove, true);
    doc.addEventListener('mouseout', onOut, true);
    BLOCKED.forEach((t) => win!.addEventListener(t, block, true));
  }
  win.addEventListener('scroll', schedule, true);
  win.addEventListener('resize', schedule);
  /* Màn TSX dựng element sau khi nạp / đổi state → vẽ lại chấm khi DOM đổi (bỏ qua thay đổi của chính overlay) */
  const mo = new MutationObserver((list) => {
    if (spots.length && list.some((m) => m.target !== host && !host.contains(m.target))) schedule();
  });
  mo.observe(doc.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style', 'hidden', 'data-id'] });

  const clearFlash = () => {
    flashed.forEach((b) => b.remove());
    flashed = [];
    flashTargets = [];
  };

  return {
    select(el) {
      selected = el;
      schedule();
    },
    hover(el) {
      hovered = el;
      schedule();
    },
    flash(els) {
      clearFlash();
      win!.clearTimeout(flashTimer);
      // QC 2026-12-20 đợt 3 #3: cuộn ra giữa màn — 'nearest' để phần tử sát đáy, bị thanh dính (buybar, live) che mất khung nháy
      els[0]?.scrollIntoView({ block: 'center', inline: 'nearest' });
      flashTargets = els.slice(0, 100);
      flashed = flashTargets.map(() => {
        const b = doc!.createElement('div');
        b.className = 'b f';
        shadow.appendChild(b);
        return b;
      });
      schedule();
      flashTimer = win!.setTimeout(clearFlash, FLASH_MS);
    },
    outlineAll(on) {
      doc!.querySelector(`style[${OVERLAY_ATTR}]`)?.remove();
      if (!on) return;
      const st = doc!.createElement('style');
      st.setAttribute(OVERLAY_ATTR, '');
      st.textContent = `body *:not([${OVERLAY_ATTR}]){outline:1px solid color-mix(in srgb, ${accent} 60%, transparent) !important;outline-offset:-1px !important}`;
      (doc!.head ?? doc!.documentElement).appendChild(st);
    },
    setSpots(list) {
      spots.forEach((s) => s.dot.remove());
      spots = list.map((spot) => {
        const dot = doc!.createElement('button');
        dot.type = 'button';
        dot.className = 'd';
        dot.textContent = String(spot.n);
        dot.title = spot.title;
        dot.setAttribute('aria-label', `Bước sau ${spot.n}: ${spot.title}`);
        dot.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          opts.onSpot?.(spot.n);
        });
        shadow.appendChild(dot);
        return { spot, dot };
      });
      missingKey = null;
      schedule();
    },
    hoverSpot(n) {
      spots.forEach(({ spot, dot }) => dot.classList.toggle('on', spot.n === n));
      const hit = spots.find(({ spot }) => spot.n === n);
      const els = hit ? spotEls(hit.spot) : [];
      if (els.length) this.flash(els);
    },
    destroy() {
      mo.disconnect();
      doc!.querySelector(`style[${OVERLAY_ATTR}]`)?.remove();
      win!.removeEventListener('pointermove', onMove, true);
      doc!.removeEventListener('mouseout', onOut, true);
      BLOCKED.forEach((t) => win!.removeEventListener(t, block, true));
      win!.removeEventListener('scroll', schedule, true);
      win!.removeEventListener('resize', schedule);
      win!.clearTimeout(flashTimer);
      if (raf) win!.cancelAnimationFrame(raf);
      host.remove();
    },
  };
}
