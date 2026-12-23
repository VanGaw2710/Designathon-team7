// Kiểm token: npx tsx scripts/check-contrast.ts
// 1) mọi cặp chữ/nền trong tokens.json đạt 4.5:1 · 2) mã màu gốc trong tokens.json có mặt trong CSS app đang chạy
import { readFileSync } from "node:fs";

const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");
const t = JSON.parse(read("../src/styles/tokens.json"));
const css = read("../src/styles/kintra-tokens.css").toLowerCase();

const hex = (v: string): string => {
  const m = v.match(/^\{(primitive|semantic)\.(.+)\}$/);
  return m ? hex(t[m[1]][m[2]]) : v;
};
const lum = (h: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: string, b: string) => {
  const [x, y] = [lum(hex(a)), lum(hex(b))].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

const S = (n: string) => `{semantic.color.${n}}`;
const pairs: [string, string, string][] = [];
for (const text of ["text.default", "text.secondary", "text.muted"])
  for (const bg of ["bg.canvas", "bg.soft", "bg.tint", "bg.highlight"]) pairs.push([`${text} / ${bg}`, S(text), S(bg)]);
for (const [name, c] of Object.entries<Record<string, string>>(t.component))
  for (const k of ["text", "sub", "number", "placeholder"]) if (c[k]) pairs.push([`${name}.${k}`, c[k], c.bg]);

let bad = 0;
for (const [name, fg, bg] of pairs) {
  const r = ratio(fg, bg);
  if (r < 4.5) bad++;
  console.log(`${r < 4.5 ? "FAIL" : "PASS"}  ${r.toFixed(2).padStart(5)}  ${name}  ${hex(fg)} / ${hex(bg)}`);
}
for (const [name, v] of Object.entries<string>(t.primitive))
  if (v !== "#FFFFFF" && !css.includes(v === "#111111" ? "#111;" : v.toLowerCase())) { bad++; console.log(`FAIL  ${name} ${v} không có trong kintra-tokens.css`); }
console.log(bad ? `${bad} lỗi` : `${pairs.length} cặp đạt, màu gốc khớp CSS`);
process.exit(bad ? 1 : 0);
