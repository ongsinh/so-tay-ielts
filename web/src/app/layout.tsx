import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Nunito, Patrick_Hand } from "next/font/google";
import "./tokens.css";
import "./components.css";
import "./app.css";

const display = Bricolage_Grotesque({ subsets: ["latin", "vietnamese"], variable: "--f-display" });
const body = Nunito({ subsets: ["latin", "vietnamese"], variable: "--f-body" });
const hand = Patrick_Hand({ subsets: ["latin", "vietnamese"], weight: "400", variable: "--f-hand" });

export const metadata: Metadata = {
  title: { default: "Sổ Tay IELTS – Luyện nghe nói bằng video thật", template: "%s · Sổ Tay IELTS" },
  description: "Một video, bốn cách học: chép chính tả, nói đuổi, trắc nghiệm và phụ đề song ngữ Anh – Việt.",
};
export const viewport: Viewport = { themeColor: "#f6f6f2" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={`${display.variable} ${body.variable} ${hand.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: `try{if(localStorage.theme==="dark")document.documentElement.dataset.theme="dark"}catch{}` }} /></head>
      <body>{children}</body>
    </html>
  );
}
