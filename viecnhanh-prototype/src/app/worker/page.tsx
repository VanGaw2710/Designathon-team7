import { redirect } from "next/navigation";

/** Vào app là vào trang chủ. Màn đăng nhập ở /worker/login, mở từ nút Đăng nhập trên header (QC 2026-12-24). */
export default function WorkerIndex() {
  redirect("/worker/jobs");
}
