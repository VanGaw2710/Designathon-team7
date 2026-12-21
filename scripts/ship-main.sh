#!/usr/bin/env bash
# Đưa nhánh đang đứng lên main rồi push — skill /ship-main (2026-11-25, back-port từ DMX-AI-UI). Push main = deploy production nếu repo
# nối Vercel — KHÔNG chờ deploy.
#   bash scripts/ship-main.sh
# Chạy được ở checkout main lẫn worktree (.claude/worktrees/*). KHÔNG commit hộ — còn file sửa thì dừng.
# Dừng (exit 1, dòng "DỪNG: …") khi: repo chưa có remote `origin` · còn file chưa commit · checkout main có file sửa dở (của phiên khác) ·
#   main local rẽ nhánh với origin/main · rebase nhánh lên main xung đột (đã abort, nhánh giữ nguyên).
set -euo pipefail
die() { echo "DỪNG: $*" >&2; exit 1; }

HERE=$(git rev-parse --show-toplevel)
MAIN_ROOT=$(cd "$(git rev-parse --path-format=absolute --git-common-dir)/.." && pwd)
BR=$(git branch --show-current)
# Repo chưa nối remote (template / repo mới) → dừng trước khi đụng gì
git -C "$MAIN_ROOT" remote get-url origin >/dev/null 2>&1 || die "repo chưa có remote — nối origin trước (git remote add origin <url>)"
[ -n "$BR" ] || die "đang ở detached HEAD — checkout 1 nhánh trước"
[ -z "$(git status --porcelain --untracked-files=no)" ] || die "còn file chưa commit ở $HERE — commit trước:
$(git status --short --untracked-files=no)"
[ "$(git -C "$MAIN_ROOT" branch --show-current)" = main ] || die "checkout gốc $MAIN_ROOT không đứng ở nhánh main"
DIRTY=$(git -C "$MAIN_ROOT" status --porcelain --untracked-files=no)
[ -z "$DIRTY" ] || die "checkout main có file sửa dở (việc của phiên khác — không đụng):
$DIRTY"

# main local theo kịp origin (có thể đã push từ máy khác)
git -C "$MAIN_ROOT" fetch -q origin main
if ! git -C "$MAIN_ROOT" merge-base --is-ancestor origin/main main; then
  git -C "$MAIN_ROOT" merge --ff-only -q origin/main 2>/dev/null || die "main local và origin/main rẽ nhánh — cần gộp tay"
fi

# Worktree: rebase nhánh lên main nếu main đã đi tiếp, rồi fast-forward main
if [ "$BR" != main ]; then
  if ! git merge-base --is-ancestor main HEAD; then
    git -c advice.mergeConflict=false rebase -q main >/dev/null 2>&1 || {
      CONF=$(git diff --name-only --diff-filter=U | tr '\n' ' '); git rebase --abort
      die "rebase $BR lên main xung đột ở: ${CONF:-?}— đã huỷ rebase, nhánh giữ nguyên. Gộp tay: git rebase main"; }
  fi
  git -C "$MAIN_ROOT" merge --ff-only -q "$BR"
fi

BEFORE=$(git -C "$MAIN_ROOT" rev-parse origin/main)
[ "$BEFORE" != "$(git -C "$MAIN_ROOT" rev-parse main)" ] || { echo "main đã trùng origin/main — không có gì để push"; exit 0; }
git -C "$MAIN_ROOT" push -q origin main
echo "ĐÃ PUSH main → $(git -C "$MAIN_ROOT" rev-parse --short main) · repo nối Vercel thì tự deploy production (không chờ)"
git -C "$MAIN_ROOT" log --format='  %h %s' "$BEFORE"..main | cut -c1-150
