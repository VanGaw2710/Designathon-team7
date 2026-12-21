/** Thuần (không chạm đĩa) — dùng được cả client: tài liệu xem được trong drawer = đường dẫn trong repo, đuôi .md */
export const isRepoMarkdown = (href: string) => !!href && !/^https?:\/\//.test(href) && !href.startsWith('/') && /\.md$/i.test(href);
