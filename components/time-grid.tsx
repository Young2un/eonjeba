"use client";

import { useEffect, useRef, useState } from "react";
import type { Room } from "@/lib/types";
import { formatDate, generateTimeSlots } from "@/lib/utils";

interface TimeGridProps {
  room: Room;
  selectedTimes: Set<string>;
  onUpdate: (newTimes: Set<string>) => void;
  interactive: boolean;
  heatmapData?: Record<string, number>;
  maxParticipants?: number;
}

export function TimeGrid({
  room,
  selectedTimes,
  onUpdate,
  interactive,
  heatmapData,
  maxParticipants,
}: TimeGridProps) {
  const timeSlots = generateTimeSlots(room.startTime, room.endTime);
  const [isDragging, setIsDragging] = useState(false);
  const [dragMode, setDragMode] = useState<"add" | "remove" | null>(null);
  const currentSelectionRef = useRef<Set<string>>(selectedTimes);

  useEffect(() => {
    currentSelectionRef.current = selectedTimes;
  }, [selectedTimes]);

  const toggleTimeCell = (timeKey: string, mode: "add" | "remove") => {
    const newSet = new Set(currentSelectionRef.current);
    let changed = false;
    if (mode === "add" && !newSet.has(timeKey)) {
      newSet.add(timeKey);
      changed = true;
    } else if (mode === "remove" && newSet.has(timeKey)) {
      newSet.delete(timeKey);
      changed = true;
    }
    if (changed) {
      currentSelectionRef.current = newSet;
      onUpdate(newSet);
    }
  };

  const handleMouseDown = (timeKey: string) => {
    if (!interactive) return;
    setIsDragging(true);
    const isCurrentlySelected = currentSelectionRef.current.has(timeKey);
    const newMode = isCurrentlySelected ? "remove" : "add";
    setDragMode(newMode);
    toggleTimeCell(timeKey, newMode);
  };

  const handleMouseEnter = (timeKey: string) => {
    if (!interactive || !isDragging || !dragMode) return;
    toggleTimeCell(timeKey, dragMode);
  };

  const handleMouseUpOrLeave = () => {
    setIsDragging(false);
    setDragMode(null);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!interactive || !isDragging || !dragMode) return;
    if (e.cancelable) e.preventDefault();
    const touch = e.touches[0];
    const element = document.elementFromPoint(
      touch.clientX,
      touch.clientY,
    ) as HTMLElement;
    if (element && element.dataset.timekey) {
      const timeKey = element.dataset.timekey;
      toggleTimeCell(timeKey, dragMode);
    }
  };

  const getCellClasses = (timeKey: string) => {
    const base =
      "w-full h-9 mb-1 rounded-lg transition-all duration-150 select-none flex items-center justify-center text-xs font-black relative";

    if (interactive) {
      return `${base} cursor-pointer ${
        selectedTimes.has(timeKey)
          ? "bg-tomato text-paper border-2 border-ink shadow-[1px_1px_0_var(--color-ink)] scale-[1.02]"
          : "bg-cream-deep/70 hover:bg-mustard-soft border-2 border-transparent hover:border-ink"
      }`;
    }
    // Heatmap (warm gradient: empty → mustard tint → mustard → tomato glow)
    const count = heatmapData?.[timeKey] || 0;
    if (count === 0)
      return `${base} bg-paper/5 border border-paper/10`;

    const ratio = count / (maxParticipants || 1);
    if (ratio > 0.75)
      return `${base} bg-tomato text-paper shadow-[0_0_14px_rgba(232,70,47,0.6)] border-2 border-ink scale-[1.05] z-10`;
    if (ratio > 0.4)
      return `${base} bg-mustard text-ink shadow-[0_0_10px_rgba(244,184,41,0.4)] border-2 border-ink/60`;
    return `${base} bg-mustard/30 text-ink border border-mustard/40`;
  };

  const getHeatmapContent = (timeKey: string) => {
    if (interactive) return null;
    const count = heatmapData?.[timeKey] || 0;
    if (count === 0) return null;
    return count;
  };

  return (
    <div
      className="flex min-w-max touch-none"
      onMouseUp={handleMouseUpOrLeave}
      onMouseLeave={handleMouseUpOrLeave}
      onTouchEnd={handleMouseUpOrLeave}
      onTouchMove={handleTouchMove}
    >
      {/* Y-Axis: Times */}
      <div className="flex flex-col mt-[52px] pr-3">
        {timeSlots.map((time) => {
          const isHour = time.endsWith(":00");
          return (
            <div
              key={time}
              className={`h-9 flex items-center justify-end w-12 ${isHour ? "mb-1" : "mb-3"} -translate-y-4`}
            >
              <span
                className={`text-[11px] font-bold tracking-wider ${interactive ? "text-ink-mute" : "text-cream-deep/60"}`}
              >
                {isHour ? time : ""}
              </span>
            </div>
          );
        })}
      </div>

      {/* Grid Columns */}
      <div
        className={`flex gap-2 pl-3 border-l-2 border-dashed ${interactive ? "border-ink-soft/30" : "border-paper/20"}`}
      >
        {room.dates.map((dateStr) => (
          <div key={dateStr} className="flex flex-col w-[72px]">
            {/* Column Header */}
            <div
              className={`h-12 mb-4 flex flex-col items-center justify-center rounded-2xl border-2 ${
                interactive
                  ? "bg-cream border-ink/80"
                  : "bg-paper/5 border-paper/20"
              }`}
            >
              <span
                className={`font-display text-base leading-none ${interactive ? "text-ink" : "text-paper"}`}
              >
                {formatDate(dateStr).split(" ")[0]}
              </span>
            </div>

            {/* Cells */}
            {timeSlots.map((time) => {
              const timeKey = `${dateStr}-${time}`;
              const isHalfHour = time.endsWith(":30");

              return (
                <div
                  key={timeKey}
                  data-timekey={timeKey}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleMouseDown(timeKey);
                  }}
                  onMouseEnter={() => handleMouseEnter(timeKey)}
                  onTouchStart={() => {
                    handleMouseDown(timeKey);
                  }}
                  className={`${getCellClasses(timeKey)} ${isHalfHour ? "mb-3" : ""}`}
                >
                  {getHeatmapContent(timeKey)}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
