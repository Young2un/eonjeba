"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { createRoomAction } from "@/app/create/actions";
import { getLocalYYYYMMDD } from "@/lib/utils";

export function CreateRoomView() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [startTime, setStartTime] = useState(9);
  const [endTime, setEndTime] = useState(22);

  const today = new Date();
  const localTodayStr = getLocalYYYYMMDD(today);

  const [currentMonth, setCurrentMonth] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1),
  );
  const [selectedDates, setSelectedDates] = useState<string[]>([]);

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const handlePrevMonth = () => setCurrentMonth(new Date(year, month - 1, 1));
  const handleNextMonth = () => setCurrentMonth(new Date(year, month + 1, 1));

  const handleQuickOption = (
    option: "weekday" | "weekend" | "all" | "clear",
  ) => {
    const y = currentMonth.getFullYear();
    const m = currentMonth.getMonth();
    const daysInCurrentMonth = new Date(y, m + 1, 0).getDate();

    const otherMonthsDates = selectedDates.filter((d) => {
      const [dy, dm] = d.split("-");
      return parseInt(dy) !== y || parseInt(dm) !== m + 1;
    });

    if (option === "clear") {
      setSelectedDates(otherMonthsDates.sort());
      return;
    }

    const newDatesForMonth: string[] = [];
    for (let i = 1; i <= daysInCurrentMonth; i++) {
      const d = new Date(y, m, i);
      const dateStr = `${y}-${String(m + 1).padStart(2, "0")}-${String(i).padStart(2, "0")}`;
      if (dateStr < localTodayStr) continue;
      const dayOfWeek = d.getDay();
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
      if (option === "all") newDatesForMonth.push(dateStr);
      else if (option === "weekday" && !isWeekend)
        newDatesForMonth.push(dateStr);
      else if (option === "weekend" && isWeekend)
        newDatesForMonth.push(dateStr);
    }

    setSelectedDates([...otherMonthsDates, ...newDatesForMonth].sort());
  };

  const toggleDate = (dateStr: string) => {
    setSelectedDates((prev) =>
      prev.includes(dateStr)
        ? prev.filter((d) => d !== dateStr)
        : [...prev, dateStr].sort(),
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || selectedDates.length === 0 || isPending) return;
    setError(null);
    startTransition(async () => {
      try {
        await createRoomAction({
          title,
          dates: selectedDates,
          startTime,
          endTime,
        });
      } catch (err) {
        if (err instanceof Error && err.message.includes("NEXT_REDIRECT")) {
          return;
        }
        setError(
          err instanceof Error ? err.message : "방 만들기에 실패했어요 ☹",
        );
      }
    });
  };

  return (
    <div className="max-w-2xl mx-auto bg-paper p-10 md:p-12 rounded-[2.5rem] border-2 border-ink shadow-[6px_6px_0_var(--color-ink)] relative">
      <span className="absolute -top-4 left-8 inline-block bg-mustard text-ink text-xs font-bold tracking-widest px-4 py-1.5 rounded-full border-2 border-ink uppercase -rotate-3">
        ✦ 새 모임 ✦
      </span>

      <h2 className="font-display text-4xl text-ink mb-2">
        어떤 모임이에요?
      </h2>
      <p className="font-hand text-xl text-ink-soft mb-10">
        제목이랑, 날짜, 시간 범위만 정하면 끝이에요 ✿
      </p>

      <form onSubmit={handleSubmit} className="space-y-10">
        {/* Title */}
        <div className="space-y-3">
          <label className="font-display text-xl text-ink flex items-center gap-2">
            <span className="text-tomato">①</span> 모임 이름
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="예: 4월 독서 모임"
            className="w-full px-5 py-4 bg-cream rounded-2xl border-2 border-ink focus:bg-paper focus:border-tomato outline-none text-xl font-bold text-ink placeholder:font-normal placeholder:text-ink-mute transition-all"
            required
          />
        </div>

        {/* Dates */}
        <div className="space-y-3">
          <label className="font-display text-xl text-ink flex items-center gap-2">
            <span className="text-tomato">②</span> 가능한 날짜
          </label>

          <div className="border-2 border-ink rounded-3xl p-6 bg-cream space-y-5">
            {/* Month navigator */}
            <div className="flex justify-between items-center">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="w-9 h-9 bg-paper rounded-full border-2 border-ink hover:bg-mustard transition-colors font-bold text-ink"
              >
                ←
              </button>
              <span className="font-display text-2xl text-ink">
                {year}년 {month + 1}월
              </span>
              <button
                type="button"
                onClick={handleNextMonth}
                className="w-9 h-9 bg-paper rounded-full border-2 border-ink hover:bg-mustard transition-colors font-bold text-ink"
              >
                →
              </button>
            </div>

            {/* Quick options */}
            <div className="grid grid-cols-4 gap-2">
              {(
                [
                  { key: "weekday", label: "🏢 평일", bg: "bg-paper" },
                  { key: "weekend", label: "🏖 주말", bg: "bg-paper" },
                  { key: "all", label: "🗓 전체", bg: "bg-paper" },
                  { key: "clear", label: "✕ 지우기", bg: "bg-tomato-soft" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => handleQuickOption(opt.key)}
                  className={`py-2.5 rounded-xl font-bold text-xs sm:text-sm border-2 border-ink ${opt.bg} text-ink hover:bg-mustard-soft active:translate-y-0.5 transition-all shadow-[2px_2px_0_var(--color-ink)] hover:shadow-[3px_3px_0_var(--color-ink)]`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="dashed-receipt" />

            {/* Weekdays */}
            <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold text-ink-soft">
              {["일", "월", "화", "수", "목", "금", "토"].map((d, i) => (
                <div
                  key={d}
                  className={
                    i === 0 ? "text-tomato" : i === 6 ? "text-sky" : ""
                  }
                >
                  {d}
                </div>
              ))}
            </div>

            {/* Days grid */}
            <div className="grid grid-cols-7 gap-2">
              {Array.from({ length: firstDayOfWeek }).map((_, i) => (
                <div key={`empty-${i}`} />
              ))}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const date = i + 1;
                const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(date).padStart(2, "0")}`;
                const isSelected = selectedDates.includes(dateStr);
                const isPast = dateStr < localTodayStr;

                return (
                  <button
                    key={dateStr}
                    type="button"
                    disabled={isPast}
                    onClick={() => toggleDate(dateStr)}
                    className={`h-11 rounded-xl flex items-center justify-center font-bold text-sm border-2 transition-all duration-150 ${
                      isSelected
                        ? "bg-tomato text-paper border-ink shadow-[2px_2px_0_var(--color-ink)] -rotate-3 scale-[1.05]"
                        : isPast
                          ? "text-ink-mute/40 border-transparent cursor-not-allowed"
                          : "bg-paper text-ink border-ink hover:bg-mustard hover:-rotate-2"
                    }`}
                  >
                    {date}
                  </button>
                );
              })}
            </div>
          </div>

          {selectedDates.length > 0 && (
            <div className="flex items-center justify-end gap-2 font-hand text-lg text-tomato animate-in fade-in">
              <span>총 {selectedDates.length}일</span>
              <span className="text-ink-mute">·</span>
              <span className="text-ink-soft">
                {Array.from(
                  new Set(
                    selectedDates.map((d) => `${parseInt(d.split("-")[1])}월`),
                  ),
                ).join(", ")}
              </span>
            </div>
          )}
        </div>

        {/* Time range */}
        <div className="space-y-3">
          <label className="font-display text-xl text-ink flex items-center gap-2">
            <span className="text-tomato">③</span> 시간 범위
          </label>
          <div className="flex items-center gap-3 bg-cream p-2 rounded-2xl border-2 border-ink">
            <select
              value={startTime}
              onChange={(e) => setStartTime(Number(e.target.value))}
              className="flex-1 px-4 py-3 bg-transparent font-display text-2xl text-ink focus:outline-none cursor-pointer appearance-none text-center"
            >
              {Array.from({ length: 24 }, (_, i) => (
                <option key={`start-${i}`} value={i}>
                  {i.toString().padStart(2, "0")}:00
                </option>
              ))}
            </select>
            <span className="font-display text-2xl text-tomato">~</span>
            <select
              value={endTime}
              onChange={(e) => setEndTime(Number(e.target.value))}
              className="flex-1 px-4 py-3 bg-transparent font-display text-2xl text-ink focus:outline-none cursor-pointer appearance-none text-center"
            >
              {Array.from({ length: 24 }, (_, i) => (
                <option key={`end-${i}`} value={i} disabled={i <= startTime}>
                  {i.toString().padStart(2, "0")}:00
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && (
          <p className="font-hand text-lg text-tomato bg-tomato-soft px-4 py-3 rounded-2xl border-2 border-tomato">
            {error}
          </p>
        )}

        <div className="pt-4 flex gap-3">
          <button
            type="button"
            onClick={() => router.push("/")}
            disabled={isPending}
            className="flex-1 px-6 py-4 rounded-full font-bold text-ink-soft bg-paper border-2 border-ink hover:bg-cream transition-colors disabled:opacity-50"
          >
            돌아가기
          </button>
          <button
            type="submit"
            disabled={!title || selectedDates.length === 0 || isPending}
            className="flex-2 px-6 py-4 rounded-full font-bold text-paper bg-ink border-2 border-ink shadow-[3px_3px_0_var(--color-tomato)] hover:shadow-[5px_5px_0_var(--color-tomato)] hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed active:translate-y-0 active:shadow-[2px_2px_0_var(--color-tomato)]"
          >
            {isPending ? "만드는 중…" : "모임 만들기 ✦"}
          </button>
        </div>
      </form>
    </div>
  );
}
