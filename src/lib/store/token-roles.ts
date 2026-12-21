/**
 * Tên token theo luật (plan-token-naming N5) — dùng chung cho trang Token 2 bộ.
 *   - `lawToken(cssVar, ds)` : biến CSS → tên token `<loại>-<vai trò>[_mức][_trạng thái]` (ZEN có tiền tố `zen-`) + nhóm + class dùng được
 *   - `describeRole(token)`  : mô tả vai trò bằng lời, ghép từ từ vựng của luật (§2 · §7 plan)
 * Thuần (không đọc file) — `ds-dmx-tokens.ts` (sinh tokens.json) và `modules/design-system/scripts/gen-zen-tokens.mjs` (sinh token-list ZEN) gọi lúc sinh,
 * trang docs chỉ đọc bản sinh. Luật đầy đủ: `.claude/rules/token-naming.md`.
 */

export type TokenGroup = 'bg' | 'object' | 'border' | 'shadow' | 'text' | 'radius' | 'space' | 'size' | 'motion';

/** Thứ tự nhóm trên trang Token — đúng thứ tự ảnh luật: Background · Object · Border · Shadows rồi tới nhóm số đo */
export const TOKEN_GROUPS: Array<{ id: TokenGroup; title: string; lead: string }> = [
  { id: 'bg', title: 'Background — nền', lead: 'Màu nền khối, thẻ, nút. bg-<vai trò>[_mức][_trạng thái].' },
  { id: 'object', title: 'Object — chữ + icon', lead: 'Màu chữ, icon, hình trang trí. object-<vai trò>…' },
  { id: 'border', title: 'Border — viền', lead: 'Màu viền, đường chia, vòng focus. border-<vai trò>…' },
  { id: 'shadow', title: 'Shadow — bóng', lead: 'Bóng đổ, bóng trong, làm mờ nền. shadow-<vai trò>_<mức>.' },
  { id: 'text', title: 'Text — kiểu chữ', lead: 'Cỡ chữ kèm line-height, độ đậm, font. text-<vai trò>_<cỡ>.' },
  { id: 'radius', title: 'Radius — bo góc', lead: 'radius-<vai trò>[_cỡ] → class rounded-…' },
  { id: 'space', title: 'Space — khoảng cách', lead: 'Đệm trong, khoảng giữa, lề. space-<vai trò>_<cỡ> → class p-… / gap-…' },
  { id: 'size', title: 'Size — kích thước', lead: 'Chiều cao nút / ô, cỡ icon, độ rộng khung. size-<vai trò>_<cỡ>.' },
  { id: 'motion', title: 'Motion — chuyển động', lead: 'Thời lượng, đường cong, hiệu ứng. motion-<vai trò>_<mức>.' },
];

export type LawToken = { token: string; cls: string; group: TokenGroup };

/** Biến con của kiểu chữ (`--text-x--line-height`…) — đi kèm token chính, không phải token riêng */
export const isSubVar = (v: string) => /--(line-height|letter-spacing|font-weight)$/.test(v);

/** Biến CSS → tên token theo luật. null = không phải token semantic (primitive, theme, biến hạ tầng) */
export function lawToken(cssVar: string, ds: 'zen' | 'dmx'): LawToken | null {
  if (isSubVar(cssVar)) return null;
  const v = cssVar.slice(2);
  let m: RegExpMatchArray | null;
  if (ds === 'zen') {
    if ((m = v.match(/^zen-(bg|object|border)-color-(.+)$/))) return { token: `zen-${m[1]}-${m[2]}`, cls: `zen-${m[1]}-${m[2]}`, group: m[1] as TokenGroup };
    if ((m = v.match(/^zen-shadow-color-(.+)$/))) return { token: `zen-shadow-color-${m[1]}`, cls: `shadow-(color:${cssVar})`, group: 'shadow' };
    if ((m = v.match(/^shadow-zen-(.+)$/))) return { token: `zen-shadow-${m[1]}`, cls: `shadow-zen-${m[1]}`, group: 'shadow' };
    if ((m = v.match(/^blur-zen-(.+)$/))) return { token: `zen-blur-${m[1]}`, cls: `backdrop-blur-zen-${m[1]}`, group: 'shadow' };
    if ((m = v.match(/^text-zen-(.+)$/))) return { token: `zen-text-${m[1]}`, cls: `text-zen-${m[1]}`, group: 'text' };
    if ((m = v.match(/^font-weight-zen-(.+)$/))) return { token: `zen-font-weight-${m[1]}`, cls: `font-zen-${m[1]}`, group: 'text' };
    if ((m = v.match(/^font-(sans|mono)$/))) return { token: `zen-font-${m[1]}`, cls: `font-${m[1]}`, group: 'text' };
    if ((m = v.match(/^radius-zen-(.+)$/))) return { token: `zen-radius-${m[1]}`, cls: `rounded-zen-${m[1]}`, group: 'radius' };
    if ((m = v.match(/^zen-radius-(.+)$/))) return { token: `zen-radius-${m[1]}`, cls: `rounded-(${cssVar})`, group: 'radius' };
    if ((m = v.match(/^(?:spacing-zen|zen-space)-(.+)$/))) return { token: `zen-space-${m[1]}`, cls: `p-(${cssVar}) · gap-(${cssVar})`, group: 'space' };
    if ((m = v.match(/^(?:size-zen|zen-size)-(.+)$/))) return { token: `zen-size-${m[1]}`, cls: `h-(${cssVar})`, group: 'size' };
    if ((m = v.match(/^ease-zen-(.+)$/))) return { token: `zen-motion-ease_${m[1]}`, cls: `ease-zen-${m[1]}`, group: 'motion' };
    if ((m = v.match(/^animate-zen-(.+)$/))) return { token: `zen-motion-animate_${m[1]}`, cls: `animate-zen-${m[1]}`, group: 'motion' };
    if ((m = v.match(/^transition-duration-zen-(.+)$/))) return { token: `zen-motion-duration_${m[1]}`, cls: `duration-(${cssVar})`, group: 'motion' };
    return null;
  }
  if ((m = v.match(/^(background|object|border)-color-(.+)$/))) {
    const t = m[1] === 'background' ? 'bg' : m[1];
    return { token: `${t}-${m[2]}`, cls: `${t}-${m[2]}`, group: t as TokenGroup };
  }
  if ((m = v.match(/^(inset-shadow|drop-shadow)-(.+)$/))) return { token: `shadow-${m[1].split('-')[0]}-${m[2]}`, cls: `${m[1]}-${m[2]}`, group: 'shadow' };
  if ((m = v.match(/^shadow-(.+)$/))) return { token: `shadow-${m[1]}`, cls: m[1].startsWith('color-') ? `shadow-(color:${cssVar})` : `shadow-${m[1]}`, group: 'shadow' };
  if ((m = v.match(/^text-(.+)$/))) return { token: `text-${m[1]}`, cls: `text-${m[1]}`, group: 'text' };
  if ((m = v.match(/^font-(sans|mono)$/))) return { token: `font-${m[1]}`, cls: `font-${m[1]}`, group: 'text' };
  if ((m = v.match(/^radius-(.+)$/))) return { token: `radius-${m[1]}`, cls: `rounded-${m[1]}`, group: 'radius' };
  if ((m = v.match(/^spacing-(.+)$/))) return { token: `space-${m[1]}`, cls: `p-${m[1]} · gap-${m[1]}`, group: 'space' };
  if ((m = v.match(/^container-(.+)$/))) return { token: `size-container_${m[1]}`, cls: `max-w-${m[1]}`, group: 'size' };
  if ((m = v.match(/^height-(.+)$/))) return { token: `size-h_${m[1]}`, cls: `h-${m[1]}`, group: 'size' };
  if ((m = v.match(/^ease-(.+)$/))) return { token: `motion-ease_${m[1]}`, cls: `ease-${m[1]}`, group: 'motion' };
  if ((m = v.match(/^animate-(.+)$/))) return { token: `motion-animate_${m[1]}`, cls: `animate-${m[1]}`, group: 'motion' };
  return null;
}

// ── Từ vựng của luật (plan §2 · §7) ──

const TYPE: Record<string, string> = {
  bg: 'Nền', object: 'Chữ + icon', border: 'Viền', shadow: 'Bóng', text: 'Kiểu chữ', radius: 'Bo góc', space: 'Khoảng cách', size: 'Kích thước',
  motion: 'Chuyển động', blur: 'Làm mờ nền', font: 'Font', 'font-weight': 'Độ đậm chữ',
};

/** Vai trò — so khớp nguyên cụm trước, rồi từng mảnh */
const ROLE: Record<string, string> = {
  // màu (ảnh luật + §7)
  'layer-1': 'lớp 1 — nền trang', 'layer-2': 'lớp 2 — thẻ', 'layer-3': 'lớp 3 — khối trong thẻ', 'layer-4': 'lớp 4 — menu / lớp nổi',
  'brand-primary': 'thương hiệu chính', 'brand-secondary': 'thương hiệu phụ', brand: 'thương hiệu',
  selected: 'đang chọn', 'selected-neutral': 'đang chọn (xám)', disabled: 'bị tắt', 'disabled-inverse': 'bị tắt trên nền tối',
  inverse: 'đảo màu — trên nền tối', hover: 'khi rê chuột', focus: 'vòng focus bàn phím', skeleton: 'khung chờ tải',
  onbrand: 'đặt trên nền thương hiệu', oncolor: 'đặt trên nền màu', onbright: 'đặt trên nền sáng', 'onoverlay-dark': 'đặt trên lớp phủ tối',
  placeholder: 'chữ gợi ý trong ô nhập', error: 'lỗi', warning: 'cảnh báo', success: 'thành công', information: 'thông tin', info: 'thông tin',
  primary: 'chính', secondary: 'phụ', tertiary: 'mờ — thứ ba', default: 'mặc định', heading: 'tiêu đề', neutral: 'xám hệ thống',
  overlay: 'lớp phủ mờ dưới popup', 'overlay-light': 'lớp phủ trắng mờ', 'overlay-black': 'lớp phủ đen', 'overlay-white': 'lớp phủ trắng',
  link: 'liên kết', black: 'đen', white: 'trắng', color: 'màu bóng',
  // số đo
  control: 'nút / ô điều khiển', 'control-focus': 'vòng focus của nút', input: 'ô nhập', card: 'thẻ', pill: 'bo tròn hẳn', page: 'trang',
  inset: 'đệm trong', gap: 'khoảng giữa', grid: 'lưới', element: 'phần tử (icon, avatar…)', image: 'ảnh', border: 'độ dày viền',
  h: 'chiều cao', container: 'độ rộng khung', site: 'lề trang',
  body: 'chữ thân', caption: 'chú thích', label: 'nhãn', display: 'tiêu đề cực lớn', 'display-extra': 'tiêu đề cực lớn', caps: 'chữ in hoa nhỏ',
  subheading: 'tiêu đề phụ', sans: 'font chính', mono: 'font mã',
  bottom: 'đổ xuống', top: 'hắt lên', drop: 'bóng theo hình (drop-shadow)', container_: 'khối nổi', popover: 'popover', neo: 'kiểu neo-brutalism',
  duration: 'thời lượng', ease: 'đường cong', animate: 'hiệu ứng', bold: 'đậm', semibold: 'nửa đậm', medium: 'vừa', regular: 'thường',
  // component ZEN (N-G: vai trò = tên component)
  button: 'component Button', chip: 'component Chip', checkbox: 'component Checkbox', radio: 'component Radio', 'radio-button': 'component Radio',
  switch: 'component Switch', toggle: 'component Toggle', segmented: 'component Segmented', tab: 'component Tab', tag: 'component Tag',
  badge: 'component Badge', avatar: 'component Avatar', tooltip: 'component Tooltip', slider: 'component Slider', progress: 'component Progress',
  table: 'component Table', sidebar: 'component Sidebar', navigation: 'component Navigation', nav: 'component Navigation', menu: 'component Menu',
  'text-area': 'component Text area', textarea: 'component Text area', select: 'component Select', dialog: 'component Dialog', modal: 'component Modal',
  toast: 'component Toast', alert: 'component Alert', calendar: 'component Calendar', 'metric-card': 'component Metric card', dashboard: 'khung Dashboard',
  global: 'khung app', 'toggle-item': 'component Toggle', 'date-picker-item': 'component Date picker · ô ngày', 'bubble-chat-you': 'bong bóng chat của mình',
  'bubble-chat-others-business': 'bong bóng chat doanh nghiệp', chart: 'biểu đồ', board: 'bảng',
  // mảnh phụ hay gặp
  x: 'ngang', y: 'dọc', item: 'mục', bar: 'thanh', dot: 'chấm', cell: 'ô', indicator: 'chỉ báo', margin: 'lề', gutter: 'rãnh cột',
  accent: 'nhấn', check: 'dấu tick', fill: 'phần đã điền', active: 'đang bật', action: 'nút', inner: 'bên trong',
  'onoverlay-white': 'đặt trên lớp phủ trắng', background: 'nền', thin: 'mỏng', stronger: 'đậm hơn',
};
// màu hỗ trợ ZEN (Support/<sắc>) — dùng cho nhãn, biểu đồ, minh hoạ
for (const h of ['orange', 'red', 'crimson', 'pink', 'plum', 'purple', 'violet', 'indigo', 'cyan', 'blue', 'teal', 'green', 'brown', 'yellow', 'golden', 'bronze', 'brand', 'neutral'])
  ROLE[`support-${h}`] = `màu hỗ trợ ${h} (nhãn, minh hoạ)`;

const LEVEL: Record<string, string> = {
  subtle: 'nhạt', strong: 'đậm', ghost: 'rất nhạt', flat: 'phẳng', pale: 'nhạt nhất', soft: 'dịu', alt: 'biến thể', glass: 'kính mờ',
  base: 'cơ bản', light: 'nhẹ', strongest: 'đậm nhất',
};
const STATE: Record<string, string> = {
  selected: 'đang chọn', disabled: 'bị tắt', focused: 'đang focus', 'in-range': 'trong khoảng chọn', today: 'hôm nay', visited: 'đã xem',
  hover: 'khi rê chuột', pressed: 'khi bấm',
};
const SIZE = /^(?:\dx?s|xs|sm|md|lg|xl|\dxl|base|giant|xgiant|\dxgiant|comfortable)$/;
const SPEED: Record<string, string> = { instant: 'tức thì', fast: 'nhanh', slow: 'chậm', slower: 'rất chậm' };

/** Dịch 1 cụm vai trò (có thể nhiều mảnh nối `-`) */
function role(r: string, ds: 'zen' | 'dmx'): string {
  // tên component chỉ là vai trò bên ZEN (N-G) — ĐMX trùng chữ (tag, badge…) là vai trò sản phẩm
  if (ROLE[r] && !(ds === 'dmx' && ROLE[r].startsWith('component '))) return ROLE[r];
  if (ds === 'dmx' && ROLE[r]) return `vai trò sản phẩm "${r}"`;
  const parts = r.split('-');
  for (let i = parts.length - 1; i > 0; i--) {
    const head = parts.slice(0, i).join('-');
    const ok = (x: string) => ROLE[x] && !(ds === 'dmx' && ROLE[x].startsWith('component '));
    if (ok(head)) return `${ROLE[head]} · ${parts.slice(i).map((p) => (ok(p) ? ROLE[p] : LEVEL[p] ?? p)).join(' ')}`;
  }
  return ds === 'dmx' ? `vai trò sản phẩm "${r}"` : `"${r}"`;
}

/** Mô tả vai trò bằng lời: `zen-bg-brand-primary_subtle_hover` → "Nền · thương hiệu chính · nhạt · khi rê chuột" */
export function describeRole(token: string): string {
  const ds = token.startsWith('zen-') ? 'zen' : 'dmx';
  const t = token.replace(/^zen-/, '');
  const type = ['font-weight', ...Object.keys(TYPE)].find((k) => t.startsWith(`${k}-`)) ?? '';
  const rest = t.slice(type.length + 1);
  const [head, ...mods] = rest.split('_');
  const out = [TYPE[type] ?? type];
  if (type === 'motion') {
    // motion-<duration|ease|animate>_<tên>
    out.push(ROLE[head] ?? head);
    for (const m of mods) out.push(SPEED[m] ?? (m === 'base' ? 'vừa' : m));
    return out.join(' · ');
  }
  if (type === 'font-weight') return `${out[0]} · ${ROLE[head] ?? head}`;
  // thang chung không vai trò (§7 Q7): radius-md · space-sm · text-2xs
  out.push(SIZE.test(head) ? `thang chung · cỡ ${head}` : type === 'shadow' && head === 'container' ? ROLE.container_ : role(head, ds));
  for (const m of mods) {
    if (STATE[m]) out.push(STATE[m]);
    else if (LEVEL[m]) out.push(LEVEL[m]);
    else if (SIZE.test(m)) out.push(`cỡ ${m}`);
    else if (/^\d+$/.test(m)) out.push(type === 'shadow' ? `mức ${Number(m)}` : `số ${m}`);
    else out.push(ROLE[m] ?? m);
  }
  return out.join(' · ');
}
