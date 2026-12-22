import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@vn/components/Providers";
import { Preloader } from "@vn/components/brand/Preloader";
import { MotionLayer } from "@vn/components/brand/MotionLayer";

const bevn = Be_Vietnam_Pro({ variable: "--font-bevn", subsets: ["latin", "vietnamese"], weight: ["400", "500", "600", "700", "800"], display: "swap" });
const mono = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin", "vietnamese"], display: "swap" });

export const metadata: Metadata = {
  title: "KINTRA — Your skills. Your next move.",
  description: "AI chấm điểm phù hợp JD ↔ hồ sơ: việc đúng visa, đúng tay nghề, HR trả lời trong 24 giờ. Team 7 · Designathon 2026.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#fafafa",
};

// Luôn giao diện sáng (bỏ dark mode 2026-12-21). Sets motion before first paint from the persisted demo config (no flash).
const boot = `try{var s=JSON.parse(localStorage.getItem("viecnhanh-demo-v2")||"{}").state||{};var c=s.config||{};document.documentElement.dataset.theme="light";document.documentElement.dataset.motion=c.motion||"normal";}catch(e){}try{if(self!==top||/[?&](demo|scenario)=/.test(location.search)||sessionStorage.getItem("kintra-intro"))document.documentElement.dataset.intro="seen";}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi" data-emphasis="brand" className={`${bevn.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
      </head>
      <body>
        <Providers>{children}</Providers>
        <Preloader />
        <MotionLayer />
      </body>
    </html>
  );
}
