/**
 * Ghi NHIỀU file trong project/ như 1 lần: bước nào hỏng thì mọi file về như cũ (write.ts lo từng file, file này lo cả gói).
 * Module ux-writing — bộ luật UX writing dùng (src/writing/edit/modules.ts).
 */
import { mkdir, readFile, rm, rmdir } from 'node:fs/promises';
import path from 'node:path';
import { ROOT } from './root.ts';
import { createFile, editText } from './write.ts';

export type Tx = {
  /** tạo file mới — đã có thì ném lỗi */
  create: (file: string, content: string) => Promise<void>;
  edit: (file: string, fn: (src: string) => string) => Promise<void>;
};
const keep = async () => undefined;

/** `check` chạy sau khi ghi hết: ném lỗi = trả mọi file cũ · không lỗi = trả kết quả của nó */
export async function transaction<T>(write: (tx: Tx) => Promise<void>, check: () => Promise<T>): Promise<T> {
  const undo: (() => Promise<unknown>)[] = [];
  const tx: Tx = {
    async create(file, content) {
      const abs = path.join(ROOT, file);
      // mkdir trả thư mục ngoài cùng nó VỪA tạo → hoàn tác chỉ dọn đúng các thư mục đó
      const made = await mkdir(path.dirname(abs), { recursive: true });
      undo.push(async () => {
        if (made) for (let d = path.dirname(abs); d.startsWith(made); d = path.dirname(d)) await rmdir(d).catch(keep);
      });
      if (!(await createFile(file, content))) throw new Error(`${file} đã có`);
      undo.push(() => rm(abs, { force: true }));
    },
    async edit(file, edit) {
      const before = await readFile(path.join(ROOT, file), 'utf8');
      const after = edit(before.normalize('NFC'));
      if (after === before) return;
      await editText(file, () => after, keep);
      undo.push(() => editText(file, () => before, keep));
    },
  };
  try {
    await write(tx);
    return await check();
  } catch (e) {
    for (const u of undo.reverse()) await u();
    throw e;
  }
}
