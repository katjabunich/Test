"use client";

import { useEffect, useState, useTransition } from "react";
import type { Habit } from "@/lib/data";
import { toggleHabitLog } from "@/lib/actions";
import { today } from "@/lib/date";
import { feedbackHabitComplete } from "@/lib/feedback";
import { useT } from "@/lib/i18n/client";
import { warmStrong, warmTint } from "@/lib/palette";

/** «Каждый день» row on Today — a daily thing (piano, a walk) shown as
    an ordinary list row instead of a ring in a separate tab. Checked
    like a task, it resets by itself at midnight and never builds up
    debt: a missed day is simply gone. Backed by habits/habit_logs. */
export default function DailyRow({
  habit,
  done,
  streak,
  onEdit,
}: {
  habit: Habit;
  done: boolean;
  streak: number;
  onEdit?: (habit: Habit) => void;
}) {
  const t = useT();
  const [optimistic, setOptimistic] = useState(done);
  const [isPending, startTransition] = useTransition();
  useEffect(() => setOptimistic(done), [done]);

  const color = habit.color ?? "#D9A05B";
  const strong = warmStrong(color);

  function toggle(e: React.MouseEvent) {
    e.stopPropagation();
    const was = optimistic;
    setOptimistic(!was);
    if (!was) feedbackHabitComplete();
    startTransition(async () => {
      try {
        await toggleHabitLog(habit.id, today());
      } catch {
        setOptimistic(was);
      }
    });
  }

  const shownStreak = streak + (optimistic && !done ? 1 : 0);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onEdit?.(habit)}
      className="press"
      style={{
        background: warmTint(color),
        borderRadius: "var(--radius-lg)",
        boxShadow: "0 1px 3px rgba(105,74,50,0.05)",
        padding: "14px 16px",
        display: "flex",
        alignItems: "center",
        gap: 12,
        cursor: "pointer",
        opacity: optimistic ? 0.6 : 1,
        transition: "opacity 240ms var(--ease-out)",
      }}
    >
      <button
        type="button"
        onClick={toggle}
        disabled={isPending}
        aria-pressed={optimistic}
        aria-label={habit.name}
        style={{
          width: 44,
          height: 44,
          margin: -9,
          padding: 0,
          border: "none",
          background: "transparent",
          cursor: "pointer",
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <span
          style={{
            width: 26,
            height: 26,
            borderRadius: 13,
            border: `2.5px solid ${optimistic ? "var(--terra)" : strong}`,
            background: optimistic ? "var(--terra)" : "transparent",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transition: "background 200ms var(--ease-out)",
          }}
        >
        {optimistic && (
          <svg width="13" height="13" viewBox="0 0 12 12" fill="none" className="check-pop">
            <path
              d="M2 6.5 L5 9 L10 3.5"
              stroke="#fff"
              strokeWidth={2.2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
        </span>
      </button>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: 17,
            fontWeight: 700,
            color: "var(--ink-strong)",
            letterSpacing: "-0.01em",
            lineHeight: 1.3,
            textDecoration: optimistic ? "line-through" : "none",
          }}
        >
          {habit.name}
        </div>
        <div
          className="tnum"
          style={{ fontSize: 14, fontWeight: 600, color: "var(--ink-60)", marginTop: 6 }}
        >
          {t("today.daily_meta")}
          {shownStreak >= 2 && ` · ${t("today.daily_streak", { n: shownStreak })}`}
        </div>
      </div>
    </div>
  );
}
