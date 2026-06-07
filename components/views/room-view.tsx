"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useCurrentUser } from "@/components/current-user-provider";
import { TimeGrid } from "@/components/time-grid";
import { createClient } from "@/lib/supabase/client";
import type { Room, User } from "@/lib/types";
import { formatDate, generateTimeSlots } from "@/lib/utils";

interface RoomViewProps {
  room: Room;
  initialAvailabilities: Record<string, string[]>;
  initialParticipants: User[];
}

const SAVE_DEBOUNCE_MS = 500;

export function RoomView({
  room,
  initialAvailabilities,
  initialParticipants,
}: RoomViewProps) {
  const { user: currentUser, setUser: setCurrentUser } = useCurrentUser();

  const [participants, setParticipants] =
    useState<User[]>(initialParticipants);
  const [availabilities, setAvailabilities] = useState<
    Record<string, string[]>
  >(initialAvailabilities);

  const [loginName, setLoginName] = useState("");
  const [loginPending, setLoginPending] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const [copied, setCopied] = useState(false);
  const [isDateSelectionDone, setIsDateSelectionDone] = useState(false);
  const [selectedFullDates, setSelectedFullDates] = useState<string[]>([]);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved">(
    "idle",
  );

  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const myInitialTimes = currentUser
    ? (availabilities[currentUser.id] ?? [])
    : [];
  const hasExistingAvailability = myInitialTimes.length > 0;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = loginName.trim();
    if (!trimmed || loginPending) return;
    setLoginError(null);
    setLoginPending(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("users")
        .insert({ name: trimmed })
        .select("id, name")
        .single();
      if (error || !data) throw error ?? new Error("로그인 실패");
      setCurrentUser({ id: data.id, name: data.name });
    } catch (err) {
      setLoginError(
        err instanceof Error ? err.message : "입장에 실패했어요 ☹",
      );
    } finally {
      setLoginPending(false);
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const scheduleSave = (userId: string, slots: string[]) => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    setSaveStatus("saving");
    saveTimerRef.current = setTimeout(async () => {
      try {
        const supabase = createClient();
        const { error } = await supabase.from("availabilities").upsert(
          {
            room_id: room.id,
            user_id: userId,
            time_slots: slots,
            is_ai_filled: false,
          },
          { onConflict: "room_id,user_id" },
        );
        if (error) throw error;
        setSaveStatus("saved");
        setTimeout(() => setSaveStatus("idle"), 1500);
      } catch (err) {
        console.error(err);
        setSaveStatus("idle");
      }
    }, SAVE_DEBOUNCE_MS);
  };

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, []);

  const handleTimesUpdate = (newSet: Set<string>) => {
    if (!currentUser) return;
    const next = Array.from(newSet);
    setAvailabilities((prev) => ({ ...prev, [currentUser.id]: next }));
    setParticipants((prev) =>
      prev.some((p) => p.id === currentUser.id) ? prev : [...prev, currentUser],
    );
    scheduleSave(currentUser.id, next);
  };

  const heatmapData = useMemo(() => {
    const data: Record<string, number> = {};
    participants.forEach((p) => {
      const slots = availabilities[p.id] ?? [];
      slots.forEach((t) => {
        data[t] = (data[t] || 0) + 1;
      });
    });
    return data;
  }, [participants, availabilities]);

  const participantCount = participants.length;
  const maxParticipants = participantCount || 1;

  let viewMode: "login" | "date-select" | "time-select" = "login";
  if (currentUser) {
    if (hasExistingAvailability || isDateSelectionDone) viewMode = "time-select";
    else viewMode = "date-select";
  }

  // ═══════════════════ LOGIN ═══════════════════
  if (viewMode === "login") {
    return (
      <div className="max-w-md mx-auto bg-paper p-10 rounded-[2.5rem] border-2 border-ink shadow-[5px_5px_0_var(--color-ink)] mt-12 text-center animate-in zoom-in-95 duration-500 relative">
        <span className="absolute -top-4 left-1/2 -translate-x-1/2 inline-block bg-mustard text-ink text-xs font-bold tracking-widest px-4 py-1.5 rounded-full border-2 border-ink uppercase">
          ✦ 입장 ✦
        </span>

        <div className="text-5xl mb-4 mt-2">👋</div>
        <h2 className="font-display text-3xl text-ink mb-1">
          {room.title}
        </h2>
        <p className="font-hand text-xl text-ink-soft mb-8">
          어떻게 불러드릴까요?
        </p>

        <form onSubmit={handleLogin} className="space-y-4">
          <input
            type="text"
            value={loginName}
            onChange={(e) => setLoginName(e.target.value)}
            placeholder="홍길동"
            className="w-full px-6 py-4 text-center rounded-2xl bg-cream border-2 border-ink focus:bg-paper focus:border-tomato outline-none font-display text-2xl text-ink transition-all"
            required
            disabled={loginPending}
          />
          {loginError && (
            <p className="font-hand text-base text-tomato">{loginError}</p>
          )}
          <button
            type="submit"
            disabled={loginPending}
            className="w-full px-6 py-4 rounded-full font-bold text-paper bg-ink border-2 border-ink shadow-[3px_3px_0_var(--color-tomato)] hover:shadow-[5px_5px_0_var(--color-tomato)] hover:-translate-y-0.5 transition-all active:translate-y-0 active:shadow-[2px_2px_0_var(--color-tomato)] disabled:opacity-50"
          >
            {loginPending ? "입장 중…" : "들어가기 →"}
          </button>
        </form>
      </div>
    );
  }

  // ═══════════════════ DATE SELECT ═══════════════════
  if (viewMode === "date-select") {
    const toggleFullDate = (dateStr: string) => {
      setSelectedFullDates((prev) =>
        prev.includes(dateStr)
          ? prev.filter((d) => d !== dateStr)
          : [...prev, dateStr],
      );
    };

    const handleDateSelectComplete = () => {
      if (selectedFullDates.length > 0 && currentUser) {
        const timeSlots = generateTimeSlots(room.startTime, room.endTime);
        const initialTimes: string[] = [];
        selectedFullDates.forEach((dateStr) => {
          timeSlots.forEach((timeStr) => {
            initialTimes.push(`${dateStr}-${timeStr}`);
          });
        });
        setAvailabilities((prev) => ({
          ...prev,
          [currentUser.id]: initialTimes,
        }));
        setParticipants((prev) =>
          prev.some((p) => p.id === currentUser.id)
            ? prev
            : [...prev, currentUser],
        );
        scheduleSave(currentUser.id, initialTimes);
      }
      setIsDateSelectionDone(true);
    };

    return (
      <div className="max-w-3xl mx-auto bg-paper p-10 md:p-12 rounded-[2.5rem] border-2 border-ink shadow-[5px_5px_0_var(--color-ink)] mt-12 animate-in slide-in-from-bottom-8 duration-500 relative">
        <span className="absolute -top-4 left-8 inline-block bg-mint text-paper text-xs font-bold tracking-widest px-4 py-1.5 rounded-full border-2 border-ink uppercase -rotate-2">
          ① 가능한 날
        </span>

        <h2 className="font-display text-4xl text-ink mb-2 leading-tight">
          어느 날 시간 돼요?
        </h2>
        <p className="font-hand text-xl text-ink-soft mb-8">
          되는 날만 골라요. 다음 단계에서 안 되는 시간만 쏙쏙 빼면 끝 ✿
        </p>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-10">
          {room.dates.map((dateStr, idx) => {
            const isSelected = selectedFullDates.includes(dateStr);
            const tilt =
              ["rotate-1", "-rotate-1", "rotate-2", "-rotate-2"][idx % 4];
            return (
              <button
                key={dateStr}
                onClick={() => toggleFullDate(dateStr)}
                className={`relative p-5 rounded-3xl border-2 text-left transition-all duration-200 ${
                  isSelected
                    ? `border-ink bg-tomato text-paper ${tilt} shadow-[4px_4px_0_var(--color-ink)] scale-[1.04]`
                    : "border-ink bg-cream hover:bg-mustard-soft hover:-translate-y-0.5"
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <div
                    className={`font-display text-3xl ${isSelected ? "text-paper" : "text-ink"}`}
                  >
                    {formatDate(dateStr).split(" ")[0]}
                  </div>
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold border-2 border-ink ${
                      isSelected
                        ? "bg-paper text-ink"
                        : "bg-paper text-transparent"
                    }`}
                  >
                    ✓
                  </div>
                </div>
                <div
                  className={`font-hand text-base ${isSelected ? "text-paper/90" : "text-ink-mute"}`}
                >
                  {formatDate(dateStr).split(" ")[1].replace(/[()]/g, "")}요일
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => setIsDateSelectionDone(true)}
            className="flex-1 px-6 py-4 rounded-full font-bold text-ink-soft bg-paper border-2 border-ink hover:bg-cream transition-colors"
          >
            건너뛰기
          </button>
          <button
            onClick={handleDateSelectComplete}
            disabled={selectedFullDates.length === 0}
            className="flex-1 px-6 py-4 rounded-full font-bold text-paper bg-ink border-2 border-ink shadow-[3px_3px_0_var(--color-mint)] hover:shadow-[5px_5px_0_var(--color-mint)] hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:shadow-[3px_3px_0_var(--color-ink-mute)] disabled:cursor-not-allowed"
          >
            다음 ✦
          </button>
        </div>
      </div>
    );
  }

  // ═══════════════════ TIME SELECT (Room main) ═══════════════════
  const currentUserTimes = new Set(
    currentUser ? (availabilities[currentUser.id] ?? []) : [],
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* Header Info Banner */}
      <div className="bg-ink text-paper p-7 rounded-4xl border-2 border-ink shadow-[5px_5px_0_var(--color-tomato)] flex flex-col md:flex-row justify-between items-start md:items-center gap-5 relative">
        <div className="absolute -top-3 left-7 inline-block bg-mustard text-ink text-xs font-bold tracking-widest px-4 py-1.5 rounded-full border-2 border-ink uppercase">
          ✦ Event ✦
        </div>

        <div className="pt-2">
          <h1 className="font-display text-4xl md:text-5xl mb-2 leading-tight">
            {room.title}
          </h1>
          <div className="flex items-center gap-3 text-sm font-medium">
            <span className="bg-paper/10 px-3 py-1 rounded-full border border-paper/20">
              👥 {participantCount}명
            </span>
            <span className="font-hand text-base text-cream-deep">
              · 한 명 더 오면 좋을 것 같아요
            </span>
          </div>
        </div>

        <button
          onClick={handleCopyLink}
          className="flex items-center gap-2 px-5 py-3 bg-mustard text-ink border-2 border-paper rounded-full text-sm font-bold transition-all active:translate-y-0.5 hover:bg-paper"
        >
          {copied ? "✓ 복사됨!" : "🔗 링크 공유"}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-7 items-start">
        {/* Left: Interactive */}
        <div className="bg-paper p-7 rounded-4xl border-2 border-ink shadow-[4px_4px_0_var(--color-ink)] relative">
          <span className="absolute -top-3 left-7 inline-block bg-tomato text-paper text-xs font-bold tracking-widest px-3 py-1 rounded-full border-2 border-ink uppercase -rotate-2">
            내 시간
          </span>

          <div className="mb-6 mt-2 flex items-center justify-between">
            <div>
              <h2 className="font-display text-2xl text-ink leading-tight">
                되는 시간 칠하기
              </h2>
              <p className="font-hand text-base text-ink-soft mt-1">
                드래그로 쓱쓱 ✿
              </p>
            </div>
            <div className="flex items-center gap-2">
              {saveStatus !== "idle" && (
                <span className="font-hand text-sm text-mint font-bold">
                  {saveStatus === "saving" ? "저장 중…" : "저장됨 ✓"}
                </span>
              )}
            </div>
          </div>
          <div className="overflow-x-auto select-none touch-none pb-3 custom-scrollbar">
            <TimeGrid
              room={room}
              selectedTimes={currentUserTimes}
              onUpdate={handleTimesUpdate}
              interactive={true}
            />
          </div>
        </div>

        {/* Right: Heatmap */}
        <div className="bg-ink text-paper p-7 rounded-4xl border-2 border-ink shadow-[4px_4px_0_var(--color-mustard)] relative overflow-hidden">
          <span className="absolute -top-3 left-7 inline-block bg-mustard text-ink text-xs font-bold tracking-widest px-3 py-1 rounded-full border-2 border-paper uppercase">
            다 같이
          </span>

          <div className="mb-6 mt-2 flex items-center justify-between">
            <div>
              <h2 className="font-display text-2xl leading-tight">
                모두 모인 시간
              </h2>
              <p className="font-hand text-base text-cream-deep mt-1">
                노릇한 칸이 답이에요 ✦
              </p>
            </div>
            <span className="px-3 py-1.5 bg-paper/10 border border-paper/30 rounded-full text-xs font-bold tracking-wider uppercase">
              실시간
            </span>
          </div>

          <div className="overflow-x-auto pb-3 custom-scrollbar-dark">
            <TimeGrid
              room={room}
              selectedTimes={new Set()}
              onUpdate={() => {}}
              interactive={false}
              heatmapData={heatmapData}
              maxParticipants={maxParticipants}
            />
          </div>

          <div className="mt-6 pt-5 border-t border-dashed border-paper/30 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider">
            <span className="text-cream-deep/70">아무도</span>
            <div className="flex gap-1.5 p-1 bg-paper/5 rounded-full border border-paper/20">
              <div className="w-5 h-5 rounded-full bg-paper/5 border border-paper/20"></div>
              <div className="w-5 h-5 rounded-full bg-mustard/30"></div>
              <div className="w-5 h-5 rounded-full bg-mustard/70 shadow-[0_0_8px_rgba(244,184,41,0.5)]"></div>
              <div className="w-5 h-5 rounded-full bg-tomato shadow-[0_0_12px_rgba(232,70,47,0.7)]"></div>
            </div>
            <span className="text-tomato drop-shadow-md">전원 가능</span>
          </div>
        </div>
      </div>
    </div>
  );
}
