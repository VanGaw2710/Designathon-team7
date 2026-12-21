/**
 * Luật tên token (plan-token-naming N4 · `.claude/rules/token-naming.md`) — chạy trong `ds-tiers-check` và `ws_check`.
 * Chia code thành 2 vùng theo DS được nạp ở đó:
 *   - ZEN  : zen-kaiz/** · src/** (trừ src/app/(ds-dmx) · src/components/ds-docs · src/lib)
 *   - ĐMX  : ds-dmx/** · modules/prototype/screens/** · src/app/(ds-dmx)/** · src/components/ds-docs/**
 * Soát mỗi file:
 *   - `--biến` nhắc tới phải có định nghĩa trong CSS của vùng mình (hoặc khai ngay trong file / biến hạ tầng `--tw-` `--ws-`…)
 *     → có ở vùng kia = `tron-ds` · không có ở đâu = `khong-co` (tên cũ / gõ sai)
 *   - class màu `zen-bg-*` · `zen-object-*` · `zen-border-*` và class nhóm `rounded-zen-*` · `shadow-zen-*`… phải có token ZEN
 *   - vùng ĐMX không dùng `zen-*` · vùng ZEN không dùng class vai trò ĐMX (`bg-layer-2`, `object-primary`…)
 *   - tên kiểu cũ (`bg-bg-*` · `text-content-*` · `border-border-*` · `--color-bg-*`…) = `ten-cu`
 * Báo `file:dòng`. Chỉ đọc.
 */
import { readdir, readFile } from 'node:fs/promises';
import { abs, DS_DMX_DIR, SCREENS_DIR, ZEN_DIR } from './root.ts';

type Violation = { level: 'error' | 'warn'; file: string; line?: number; rule: string; message: string };
type Zone = 'zen' | 'dmx';

const CODE = /\.(?:tsx?|jsx?)$/;
const DMX_APP = ['src/app/(ds-dmx)', 'src/components/ds-docs'];
/** biến hạ tầng, không phải token: Tailwind nội bộ · độ rộng panel khung app · font Next · biến engine annotate */
const INFRA = /^--(tw-|ws-|u-|font-inter|font-jetbrains|spacing$|radix-|next-)/;
/** tiện ích Tailwind → namespace biến của nhóm không phải màu (ZEN: `rounded-zen-md` ↔ `--radius-zen-md`) */
const NS: Record<string, string> = {
  rounded: 'radius', 'rounded-t': 'radius', 'rounded-b': 'radius', 'rounded-l': 'radius', 'rounded-r': 'radius', 'rounded-s': 'radius', 'rounded-e': 'radius',
  'rounded-tl': 'radius', 'rounded-tr': 'radius', 'rounded-bl': 'radius', 'rounded-br': 'radius',
  shadow: 'shadow', 'inset-shadow': 'inset-shadow', 'drop-shadow': 'drop-shadow', text: 'text', ease: 'ease', animate: 'animate',
  blur: 'blur', 'backdrop-blur': 'blur', font: 'font-weight', duration: 'transition-duration',
};
const OLD = /(?<![\w-])(?:[\w-]+:)*(bg-bg-[\w-]+|text-content-[\w-]+|text-text-[\w-]+|border-border-[\w-]+|(?:bg|text|border)-util-[\w-]+|--color-(?:bg|content|text|border|util|object)-[\w-]+)/g;

async function walk(rel: string, acc: string[] = []): Promise<string[]> {
  for (const e of await readdir(abs(rel), { withFileTypes: true }).catch(() => [])) {
    if (e.name.startsWith('.') || e.name === 'node_modules' || e.name === 'assets') continue;
    const p = `${rel}/${e.name}`;
    if (e.isDirectory()) await walk(p, acc);
    else if (CODE.test(e.name) && !e.name.endsWith('.generated.ts')) acc.push(p);
  }
  return acc;
}

/** Biến khai trong các file CSS (`--x:`) */
async function defs(files: string[]): Promise<Set<string>> {
  const s = new Set<string>();
  for (const f of files) for (const m of (await readFile(abs(f), 'utf8').catch(() => '')).matchAll(/(--[\w-]+)\s*:/g)) s.add(m[1]);
  return s;
}

const zoneOf = (f: string): Zone | null =>
  f.startsWith(`${DS_DMX_DIR}/`) || f.startsWith(`${SCREENS_DIR}/`) || DMX_APP.some((d) => f.startsWith(`${d}/`)) ? 'dmx'
    : f.startsWith(`${ZEN_DIR}/`) || (f.startsWith('src/') && !f.startsWith('src/lib/')) ? 'zen' : null;

/** Bỏ chú thích, giữ số dòng */
const stripComments = (s: string) =>
  s.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' ')).replace(/(^|[^:'"`\w])\/\/[^\n]*/g, (m, p) => p + ' '.repeat(m.length - p.length));

export async function checkTokenNaming(): Promise<Violation[]> {
  const zenCss = [`${ZEN_DIR}/tokens/tokens.css`, `${ZEN_DIR}/tokens/utility.css`, `${ZEN_DIR}/tokens/zen-base.css`, 'src/app/globals.css'];
  const dmxDir = `${DS_DMX_DIR}/tokens`;
  const dmxCss = [...['primitive', 'theme-dmx', 'semantic', 'utility', 'base'].map((n) => `${dmxDir}/${n}.css`), 'src/app/(ds-dmx)/ds-dmx.css'];
  const D: Record<Zone, Set<string>> = { zen: await defs(zenCss), dmx: await defs(dmxCss) };
  const role = (z: Zone, kind: string) => {
    const pre = z === 'zen' ? `--zen-${kind}-color-` : `--${kind === 'bg' ? 'background' : kind}-color-`;
    return new Set([...D[z]].filter((v) => v.startsWith(pre)).map((v) => v.slice(pre.length)));
  };
  const ZROLE = { bg: role('zen', 'bg'), object: role('zen', 'object'), border: role('zen', 'border') };
  const DROLE = { bg: role('dmx', 'background'), object: role('dmx', 'object'), border: role('dmx', 'border') };

  const out: Violation[] = [];
  const files = [...(await walk(ZEN_DIR)), ...(await walk(DS_DMX_DIR)), ...(await walk(SCREENS_DIR)), ...(await walk('src'))];
  for (const file of files) {
    const zone = zoneOf(file);
    if (!zone) continue;
    const other: Zone = zone === 'zen' ? 'dmx' : 'zen';
    const src = stripComments(await readFile(abs(file), 'utf8').catch(() => ''));
    const local = new Set([...src.matchAll(/['"`](--[\w-]+)['"`]\s*[:,)]|(--[\w-]+)\s*:/g)].map((m) => m[1] ?? m[2]));
    const lines = src.split('\n');
    const seen = new Set<string>();
    const v = (line: number, rule: string, key: string, message: string) => {
      if (seen.has(rule + key)) return; // 1 tên báo 1 lần / file
      seen.add(rule + key);
      out.push({ level: 'error', file, line, rule, message });
    };
    const raw = (await readFile(abs(file), 'utf8').catch(() => '')).split('\n');
    lines.forEach((text, i) => {
      const n = i + 1;
      if (raw[i]?.includes('token-naming: bỏ qua')) return; // dòng cố ý nhắc tên khác vùng (bảng tên cũ…) — ghi lý do cạnh đó
      for (const m of text.matchAll(OLD)) v(n, 'ten-cu', m[1], `"${m[1]}" là tên token kiểu cũ — tra bảng plan/archive/plan-token-naming/01-bang-doi.md (repo dự án: ở template ~/Workspace setup)`);
      for (const m of text.matchAll(/(?<![\w}-])(--[a-z][\w-]*)/g)) {
        let name = m[1];
        // tiền tố ghép chuỗi (`--ease-${e}` · replace('--radius-', '')): phải có ít nhất 1 token bắt đầu bằng nó
        if (name.endsWith('-')) {
          if ([...D[zone]].some((d) => d.startsWith(name)) || INFRA.test(name)) continue;
          name = name.slice(0, -1);
          if ([...D[other]].some((d) => d.startsWith(name + '-'))) v(n, 'tron-ds', name, `"${name}-…" là tiền tố token ${other === 'zen' ? 'ZEN' : 'ĐMX'} — vùng ${zone === 'zen' ? 'ZEN' : 'ĐMX'} không dùng`);
          else v(n, 'khong-co', name, `"${name}-…" — không token ${zone === 'zen' ? 'ZEN' : 'ĐMX'} nào bắt đầu bằng tiền tố này (tên cũ?)`);
          continue;
        }
        if (!name.slice(2).includes('-') && !D.zen.has(name) && !D.dmx.has(name)) continue; // cờ CLI trong chữ mẫu (--id, --out)
        if (INFRA.test(name) || local.has(name) || D[zone].has(name) || /^--color-(?:bg|content|text|border|util|object)-/.test(name)) continue;
        if (D[other].has(name)) v(n, 'tron-ds', name, `"${name}" là token ${other === 'zen' ? 'ZEN' : 'ĐMX'} — vùng ${zone === 'zen' ? 'ZEN' : 'ĐMX'} không dùng`);
        else v(n, 'khong-co', name, `"${name}" không có trong token ${zone === 'zen' ? 'ZEN' : 'ĐMX'} (gõ sai / tên cũ / chưa khai)`);
      }
      // class: bỏ tiền tố biến thể (hover:, md:, group-hover/x:…) và `!`
      for (const m of text.matchAll(/(?<![\w-])((?:[\w-]+(?:\/[\w-]+)?:)*)!?([a-z][\w-]*[\w])!?(?:\/\d+)?(?=[\s'"`)\]},]|$)/g)) {
        const cls = m[2];
        const zm = cls.match(/^zen-(bg|object|border)-(.+)$/);
        if (zm) {
          if (zone === 'dmx') v(n, 'tron-ds', cls, `"${cls}" là class ZEN — vùng ĐMX dùng token ĐMX`);
          else if (!ZROLE[zm[1] as 'bg'].has(zm[2])) v(n, 'khong-co', cls, `"${cls}" — không có token --zen-${zm[1]}-color-${zm[2]}`);
          continue;
        }
        const nm = cls.match(/^([a-z-]+?)-zen-(.+)$/);
        if (nm && NS[nm[1]]) {
          if (zone === 'dmx') v(n, 'tron-ds', cls, `"${cls}" là class ZEN — vùng ĐMX dùng token ĐMX`);
          else if (!D.zen.has(`--${NS[nm[1]]}-zen-${nm[2]}`)) v(n, 'khong-co', cls, `"${cls}" — không có token --${NS[nm[1]]}-zen-${nm[2]}`);
          continue;
        }
        if (zone === 'dmx') {
          const om = cls.match(/^object-(.+)$/);
          if (om && !/^(cover|contain|fill|none|scale-down|(?:left|right|center|top|bottom)(?:-(?:top|bottom))?)$/.test(om[1]) && !om[1].startsWith('(') && !DROLE.object.has(om[1]))
            v(n, 'khong-co', cls, `"${cls}" — không có token --object-color-${om[1]}`);
          continue;
        }
        if (zone === 'zen') {
          const dm = cls.match(/^(bg|object|border)-(.+)$/);
          if (dm && DROLE[dm[1] as 'bg'].has(dm[2]) && !/^(transparent|current|inherit|white|black|none)$/.test(dm[2]))
            v(n, 'tron-ds', cls, `"${cls}" là class ĐMX — vùng ZEN dùng zen-${dm[1]}-${dm[2]}`);
        }
      }
    });
  }
  return out;
}
