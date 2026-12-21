/**
 * Việc AI chạy nền (Tạo mới · Research): tiến trình tách khỏi dev server — tắt trang, sửa code, dev khởi động lại vẫn chạy tiếp.
 * Trạng thái để ở .uxw-jobs/ (gitignore — nhật ký máy, không phải nội dung dự án); màn hình hỏi lại vài giây 1 lần.
 * Tiến trình nền vào bằng: node modules/ux-writing/scripts/uxw.ts job <việc> <id> [phần]
 */
import { spawn } from 'node:child_process';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { ROOT } from '../../lib/store/root.ts';
import { aiEnv } from './engine.ts';

export const JOB_DIR = path.join(ROOT, '.uxw-jobs');

export const readJson = <T>(file: string): Promise<T | null> => readFile(file, 'utf8').then((s) => JSON.parse(s) as T, () => null);

/** Ghi qua file tạm rồi đổi tên — màn hình đọc đúng lúc đang ghi không gặp JSON dở */
export async function writeJson(file: string, data: unknown) {
  await mkdir(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  await writeFile(tmp, JSON.stringify(data, null, 2), 'utf8');
  await rename(tmp, file);
}

export function alive(pid?: number) {
  if (!pid) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}
export const DEAD = 'Tiến trình nền dừng giữa chừng (tắt máy?) — chạy lại';

/** Chạy `node modules/ux-writing/scripts/uxw.ts job …` tách rời, trả pid */
export function startBackground(...args: string[]) {
  const child = spawn(process.execPath, [path.join(ROOT, 'modules/ux-writing/scripts/uxw.ts'), 'job', ...args], {
    cwd: ROOT, detached: true, stdio: 'ignore', env: { ...aiEnv(), WORKSPACE_ROOT: ROOT },
  });
  child.unref();
  return child.pid;
}
