// ฟอนต์ชุดเดียวกับเว็บเดิม แต่ฝังในโปรเจกต์ ไม่โหลดจากเว็บภายนอก
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/noto-sans-thai/400.css";
import "@fontsource/noto-sans-thai/500.css";
import "@fontsource/noto-sans-thai/600.css";
import "@fontsource/geist-mono/400.css";
import "@fontsource/geist-mono/500.css";
import "./globals.css";
import type { Metadata } from "next";

// ชื่อแท็บอยู่ใน SiteHeader เพราะเปลี่ยนตามภาษาที่เลือก
export const metadata: Metadata = {
  description:
    "ค้นหาว่าบอสใน Night Camp เกิดที่แมพไหน · Find where Night Camp bosses spawn (เว็บแฟนเมด / unofficial fan site)",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="th" className="dark">
      <body>
        <div className="bg" aria-hidden="true" />
        {children}
      </body>
    </html>
  );
}
