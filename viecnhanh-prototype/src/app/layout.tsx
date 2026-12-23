import type { Metadata, Viewport } from "next";
import { Noto_Sans_JP, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Providers } from "@vn/components/Providers";
import { Preloader } from "@vn/components/brand/Preloader";
import { MotionLayer } from "@vn/components/brand/MotionLayer";

const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin", "vietnamese"], style: ["normal", "italic"], display: "swap" });
const notoJp = Noto_Sans_JP({ variable: "--font-noto-jp", preload: false, display: "swap" });

export const metadata: Metadata = {
  title: "HitoGo — Your skills. Your next move.",
  description: "AI chấm điểm phù hợp JD ↔ hồ sơ: việc đúng visa, đúng tay nghề, HR trả lời trong 24 giờ. Team 7 · Designathon 2026.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#ffffff", // = --color-bg-canvas; thẻ meta không đọc được biến CSS
};

// Sets motion before first paint from the persisted demo config (no flash).
const boot = `try{var s=JSON.parse(localStorage.getItem("viecnhanh-demo-v2")||"{}").state||{};var c=s.config||{};document.documentElement.dataset.motion=c.motion||"normal";}catch(e){}try{if(self!==top||/[?&](demo|scenario)=/.test(location.search)||sessionStorage.getItem("kintra-intro"))document.documentElement.dataset.intro="seen";}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi" data-theme="light" data-emphasis="brand" className={`${jakarta.variable} ${notoJp.variable}`} suppressHydrationWarning>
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
