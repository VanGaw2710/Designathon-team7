/** Tiến trình nền của "Tạo mới" — vào bằng: node modules/ux-writing/scripts/uxw.ts job create <id nháp> [phần]. Dựng khung → viết các phần song song, xong phần nào hiện phần đó. */
import { writeFile } from 'node:fs/promises';
import { readJson, writeJson } from '../ai/background.ts';
import { draftFile, pageFile, partFile, readPageText, type CreateInput, type Outline, type PartState } from './draft.ts';
import { readPage, type Page } from './page.ts';
import { existingOutline, suggestOutline, suggestPart } from './suggest.ts';

/** Số phần hỏi AI cùng lúc */
const PARALLEL = 4;

export async function runCreate(id: string) {
  const started = new Date().toISOString();
  await writeJson(draftFile(id, 'run'), { pid: process.pid, started });
  const { input } = (await readJson<{ input: CreateInput }>(draftFile(id, 'input')))!;
  try {
    let page: Page | null = null;
    let pageError = '';
    if (input.url)
      try {
        page = await readPage(input.url);
        await writeFile(pageFile(id), page.text, 'utf8');
      } catch (e) {
        pageError = (e as Error).message;
      }
    const frame = input.kind === 'rules' ? await existingOutline(input) : await suggestOutline(input, page);
    const outline: Outline = { ...frame, page: page && { title: page.title, url: page.url }, pageError };
    await writeJson(draftFile(id, 'outline'), outline);
    const queue = outline.parts.map((p) => p.key);
    await Promise.all(Array.from({ length: PARALLEL }, async () => {
      for (let key = queue.shift(); key; key = queue.shift()) await runPart(id, key);
    }));
  } catch (e) {
    await writeJson(draftFile(id, 'run'), { pid: process.pid, started, error: (e as Error).message });
  }
}

/** Viết 1 phần. Hỏng thì giữ gợi ý cũ (nếu có) và ghi lý do */
export async function runPart(id: string, key: string) {
  const file = partFile(id, key);
  const before = await readJson<PartState>(file);
  const base = { pid: process.pid, started: new Date().toISOString(), round: before?.round ?? 0, feedback: before?.feedback, suggestion: before?.suggestion };
  await writeJson(file, { ...base, status: 'running' } satisfies PartState);
  try {
    const { input } = (await readJson<{ input: CreateInput }>(draftFile(id, 'input')))!;
    const outline = (await readJson<Outline>(draftFile(id, 'outline')))!;
    const text = outline.page ? await readPageText(id) : '';
    const suggestion = await suggestPart(input, outline, key, { page: outline.page && text ? { ...outline.page, text } : null, feedback: base.feedback, previous: base.suggestion });
    await writeJson(file, { ...base, status: 'done', round: base.round + 1, feedback: undefined, suggestion } satisfies PartState);
  } catch (e) {
    await writeJson(file, { ...base, status: 'failed', error: (e as Error).message } satisfies PartState);
  }
}
