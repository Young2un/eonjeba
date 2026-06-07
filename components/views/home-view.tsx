import Link from "next/link";
import type { Room } from "@/lib/types";
import { formatDate } from "@/lib/utils";

const STICKER_ROTATIONS = ["-rotate-1", "rotate-1", "-rotate-2", "rotate-2"];
const STICKER_ACCENTS = [
  { bg: "bg-tomato", text: "text-paper", label: "📌 NEW" },
  { bg: "bg-mustard", text: "text-ink", label: "✦ HOT" },
  { bg: "bg-mint", text: "text-paper", label: "♡ 모임" },
  { bg: "bg-peach", text: "text-ink", label: "★ 일정" },
];

export function HomeView({ rooms }: { rooms: Room[] }) {
  return (
    <div className="space-y-20 animate-in fade-in slide-in-from-bottom-8 duration-700">
      {/* HERO */}
      <section className="text-center pt-12 pb-8 relative">
        <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-paper border-2 border-ink rounded-full text-xs font-bold text-ink mb-8 shadow-[2px_2px_0_var(--color-ink)] -rotate-1">
          ✿ 다같이 만나는 시간, 한방에 ✿
        </span>

        <h1 className="font-display text-6xl md:text-8xl leading-[0.95] text-ink mb-2">
          다 같이 만날 시간,
          <br />
          <span className="inline-block wavy-underline px-2">한 방에</span>
          <span className="text-tomato"> 찾기!</span>
        </h1>

        <p className="font-hand text-2xl md:text-3xl text-ink-soft mt-8 mb-10 leading-snug">
          이리저리 톡 보내지 말고요,
          <br />
          드래그 한 방이면 끝이에요 ✦
        </p>

        <Link
          href="/create"
          className="group inline-flex items-center justify-center gap-3 bg-ink text-paper px-9 py-5 rounded-full text-lg font-bold border-2 border-ink shadow-[4px_4px_0_var(--color-tomato)] hover:shadow-[6px_6px_0_var(--color-tomato)] hover:-translate-y-0.5 transition-all active:translate-x-0.5 active:translate-y-0.5 active:shadow-[2px_2px_0_var(--color-tomato)]"
        >
          <span>모임 만들러 가기</span>
          <span className="inline-block group-hover:translate-x-1 transition-transform text-mustard">
            →
          </span>
        </Link>

        {/* Decorative scattered stickers */}
        <span className="absolute top-20 left-4 text-4xl rotate-12 hidden md:block opacity-70 select-none">
          ★
        </span>
        <span className="absolute top-32 right-10 text-3xl -rotate-12 hidden md:block opacity-70 select-none">
          ✿
        </span>
        <span className="absolute bottom-4 left-20 text-3xl hidden md:block opacity-60 select-none">
          ♬
        </span>
      </section>

      {/* RECENT ROOMS */}
      <section className="max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-10">
          <h2 className="font-display text-3xl text-ink">
            요즘 모임들 <span className="text-tomato">✦</span>
          </h2>
          <div className="flex-1 dashed-receipt" />
          <span className="font-hand text-base text-ink-mute">
            {rooms.length}개
          </span>
        </div>

        {rooms.length === 0 ? (
          <div className="text-center py-16 bg-paper rounded-3xl border-2 border-dashed border-ink-soft/40">
            <p className="font-display text-3xl text-ink-soft mb-2">
              아직 텅 비었어요
            </p>
            <p className="font-hand text-xl text-ink-mute">
              첫 모임을 직접 만들어볼까요? ✿
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
            {rooms.map((room, idx) => {
              const tilt = STICKER_ROTATIONS[idx % STICKER_ROTATIONS.length];
              const accent = STICKER_ACCENTS[idx % STICKER_ACCENTS.length];
              return (
                <Link
                  key={room.id}
                  href={`/room/${room.id}`}
                  className={`relative block bg-paper p-7 pt-9 rounded-3xl border-2 border-ink ${tilt} shadow-[4px_4px_0_var(--color-ink)] hover:shadow-[7px_7px_0_var(--color-ink)] hover:-translate-y-1 hover:rotate-0 transition-all duration-300`}
                >
                  {/* Sticker tab */}
                  <span
                    className={`absolute -top-3 left-5 inline-block ${accent.bg} ${accent.text} text-[10px] font-bold tracking-widest px-3 py-1 rounded-full border-2 border-ink uppercase rotate-[-4deg]`}
                  >
                    {accent.label}
                  </span>

                  <h3 className="font-display text-3xl text-ink mb-4 leading-tight pr-8">
                    {room.title}
                  </h3>

                  <div className="space-y-2 text-sm text-ink-soft">
                    <p className="flex items-center gap-2">
                      <span className="text-tomato">●</span>
                      <span className="font-bold">
                        {formatDate(room.dates[0])} ~{" "}
                        {formatDate(room.dates[room.dates.length - 1])}
                      </span>
                    </p>
                    <p className="flex items-center gap-2">
                      <span className="text-mint">●</span>
                      <span className="font-bold">
                        {room.startTime}:00 ~ {room.endTime}:00
                      </span>
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t-2 border-dashed border-ink-soft/30 flex items-center justify-between">
                    <span className="font-hand text-base text-ink-mute">
                      들어가서 시간 칠하기
                    </span>
                    <span className="font-display text-2xl text-tomato">→</span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
