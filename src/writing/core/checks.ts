/**
 * Ngôn ngữ `- Soát:` trong khối luật — thứ làm cho máy bắt được lỗi. Cú pháp: .claude/rules/writing.md › Soát.
 *   cấm "cụm 1" "cụm 2" · cấm /regex/ · bắt buộc /regex/ · tối đa N ký tự · tối đa N từ
 * Thuần (không chạm đĩa). Muốn máy bắt thêm kiểu lỗi mới → thêm 1 kind ở đây.
 */
export type Check = { raw: string } & (
  | { kind: 'ban'; phrases: string[] }
  | { kind: 'ban-re' | 'need-re'; re: RegExp }
  | { kind: 'max-chars' | 'max-words'; n: number }
);

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Khớp nguyên cụm từ, ranh giới chữ theo Unicode (\b của JS hỏng với chữ có dấu) */
export const phraseRe = (phrase: string, flags = 'iu') =>
  new RegExp(`(?<![\\p{L}\\p{N}])${escapeRe(phrase.trim()).replace(/\s+/g, '\\s+')}(?![\\p{L}\\p{N}])`, flags);

export function parseCheck(raw: string): Check {
  const v = raw.trim().replace(/^`(.*)`$/, '$1');
  let m = v.match(/^cấm\s+(["“].*["”])$/);
  if (m) {
    const phrases = [...m[1].matchAll(/["“]([^"“”]+)["”]/g)].map((x) => x[1].trim()).filter(Boolean);
    if (phrases.length) return { raw: v, kind: 'ban', phrases };
  }
  m = v.match(/^(cấm|bắt buộc)\s+\/(.+)\/([a-z]*)$/);
  if (m) {
    const flags = [...new Set(`${m[3]}u`.replace(/[gy]/g, ''))].join('');
    try {
      return { raw: v, kind: m[1] === 'cấm' ? 'ban-re' : 'need-re', re: new RegExp(m[2], flags) };
    } catch (e) {
      throw new Error(`Soát: regex lỗi (${(e as Error).message})`);
    }
  }
  m = v.match(/^tối đa\s+(\d+)\s+(ký tự|từ)$/);
  if (m) return { raw: v, kind: m[2] === 'từ' ? 'max-words' : 'max-chars', n: Number(m[1]) };
  throw new Error(`Soát sai cú pháp "${v}" — dùng: cấm "…" · cấm /…/ · bắt buộc /…/ · tối đa N ký tự · tối đa N từ`);
}

/** Chạy 1 lệnh soát trên 1 câu chữ → mô tả vi phạm, null = qua */
export function runCheck(c: Check, text: string): string | null {
  switch (c.kind) {
    case 'ban':
      for (const p of c.phrases) {
        const m = text.match(phraseRe(p));
        if (m) return `có "${m[0]}"`;
      }
      return null;
    case 'ban-re': {
      const m = text.match(c.re);
      return m ? `khớp "${m[0]}"` : null;
    }
    case 'need-re':
      return c.re.test(text) ? null : `thiếu mẫu ${c.raw.replace(/^bắt buộc\s+/, '')}`;
    case 'max-chars': {
      const n = [...text].length;
      return n > c.n ? `dài ${n} ký tự (tối đa ${c.n})` : null;
    }
    case 'max-words': {
      const n = text.trim().split(/\s+/).filter(Boolean).length;
      return n > c.n ? `dài ${n} từ (tối đa ${c.n})` : null;
    }
  }
}
