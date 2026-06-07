import type { Metadata } from "next";
import { Black_Han_Sans, Gaegu } from "next/font/google";
import { CurrentUserProvider } from "@/components/current-user-provider";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

const blackHanSans = Black_Han_Sans({
  variable: "--font-display",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

const gaegu = Gaegu({
  variable: "--font-hand",
  weight: ["400", "700"],
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "언제바 · Eonjeba",
  description: "다 같이 만날 시간, 한 방에 찾기.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ko"
      className={`${blackHanSans.variable} ${gaegu.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-cream text-ink relative overflow-x-hidden selection:bg-mustard selection:text-ink">
        {/* Background ambient blobs */}
        <div className="absolute top-[-12%] left-[-10%] w-[42%] h-[42%] bg-mustard/40 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[42%] h-[42%] bg-tomato/30 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute top-[30%] right-[20%] w-[18%] h-[18%] bg-mint/30 rounded-full blur-[100px] pointer-events-none" />

        <CurrentUserProvider>
          <SiteHeader />
          <main className="max-w-5xl mx-auto w-full px-4 pt-32 pb-24 relative z-10 flex-1">
            {children}
          </main>
          <footer className="relative z-10 py-8 text-center text-xs font-medium text-ink-mute">
            <span className="inline-block px-3 py-1 bg-paper rounded-full border-2 border-dashed border-ink-soft/30">
              ✦ made with love · 언제바 ✦
            </span>
          </footer>
        </CurrentUserProvider>
      </body>
    </html>
  );
}
