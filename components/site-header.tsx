"use client";

import Link from "next/link";
import { useCurrentUser } from "@/components/current-user-provider";

export function SiteHeader() {
  const { user, setUser } = useCurrentUser();

  return (
    <header className="fixed top-4 left-0 right-0 z-50 px-4 pointer-events-none">
      <div className="max-w-5xl mx-auto h-16 bg-paper/95 backdrop-blur-sm border-2 border-ink rounded-full flex items-center justify-between px-5 pointer-events-auto shadow-[3px_3px_0_var(--color-ink)]">
        <Link href="/" className="flex items-center gap-2 group">
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-tomato text-paper text-lg font-display group-hover:rotate-12 transition-transform">
            언
          </span>
          <span className="text-xl font-display tracking-tight text-ink">
            언제바
          </span>
          <span className="text-mustard text-base">✦</span>
        </Link>
        {user && (
          <div className="flex items-center gap-2 bg-cream-deep px-2 py-1.5 rounded-full border-2 border-ink">
            <div className="w-7 h-7 bg-mustard text-ink rounded-full flex items-center justify-center font-bold text-sm border-2 border-ink">
              {user.name.charAt(0)}
            </div>
            <span className="text-sm font-bold pr-1 hidden sm:block text-ink">
              {user.name}
            </span>
            <button
              onClick={() => setUser(null)}
              className="text-[11px] font-bold text-ink-soft hover:text-tomato uppercase tracking-wider pr-2 transition-colors"
            >
              나가기
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
