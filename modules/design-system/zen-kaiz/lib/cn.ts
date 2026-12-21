/** Ghép className, bỏ giá trị falsy. Không dùng thư viện ngoài. */
export function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(' ');
}
