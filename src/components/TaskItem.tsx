"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import type { Sphere, Task } from "@/lib/data";
import { completeTask, updateTask } from "@/lib/actions";
import { fromIsoDate, today as todayIso } from "@/lib/date";
import {
  daysBetween,
  swipeAway,
  toToday,
  wasPickedYesterday,
  type PlacePatch,
} from "@/lib/plan";
import { feedbackTaskComplete } from "@/lib/feedback";
import { useT, useLang, useMonths, useWeekdaysShort } from "@/lib/i18n/client";
import type { Lang } from "@/lib/i18n/dict";
import { Icons } from "@/components/Icons";
import { snack } from "@/components/Snackbar";
import { warmStrong, warmTint } from "@/lib/palette";

/* Swipe behaviour constants. */
const COMMIT_THRESHOLD = 80; // px past which release commits the action
const REVEAL_HINT = 56; // px at which the action label appears at full opacity
const AXIS_LOCK = 8; // px of movement that locks the gesture to one axis
const VERTICAL_GIVE = 14; // vertical movement allowed before we cancel the swipe

/** Date meta — only for a day that is still ahead. Today needs no
    label (the row is already on Today) and a past day is never shown:
    there is no "overdue" wording anywhere. */
function dueLabel(
  due: string | null,
  today: string,
  lang: Lang,
  weekdays: readonly string[],
  months: readonly string[],
  t: (k: string, vars?: Record<string, string | number>) => string,
): string | null {
  if (!due || due <= today) return null;
  const d = fromIsoDate(due);
  const diff = daysBetween(today, due);
  if (diff === 1) return t("common.tomorrow");
  if (diff <= 6) return weekdays[d.getDay()];
  const month = lang === "ru" ? months[d.getMonth()].slice(0, 3) : months[d.getMonth()];
  return lang === "en" ? `${month} ${d.getDate()}` : `${d.getDate()} ${month}`;
}

/** Task row per «Рассвет» A2: sphere-tinted card (white mixed with the
    sphere colour carries the sphere identity — no left colour bar),
    muted sphere-bordered checkbox left, sphere chip + due label below
    the title. Swipe-left commits "Готово"; swipe-right moves the task
    one step away from "now" (today → week → later, later → week), see
    swipeAway() in lib/plan.ts. `showPick` adds a visible «+ сегодня»
    button so the main action never depends on knowing a gesture. */
export default function TaskItem({
  task,
  sphere,
  onEdit,
  showPick,
}: {
  task: Task;
  sphere: Sphere | null;
  onEdit?: (task: Task) => void;
  /** Show the «+ на сегодня» button (rows in «На неделе» / «Потом»). */
  showPick?: boolean;
}) {
  const t = useT();
  const lang = useLang();
  const weekdaysShort = useWeekdaysShort();
  const months = useMonths();
  const [optimisticDone, setOptimisticDone] = useState(false);
  const [optimisticDeferred, setOptimisticDeferred] = useState(false);
  const [isPending, startTransition] = useTransition();
  const today = todayIso();
  const due =
    dueLabel(task.due_date, today, lang, weekdaysShort, months, t) ??
    (wasPickedYesterday(task, today) ? t("tasks.from_yesterday") : null);
  const away = swipeAway(task, today);
  const sphereColor = sphere?.color ?? "var(--ink-40)";

  /* Swipe state. dx is the live offset; isDragging tells us whether to
     suspend the snap-back transition while the finger is still down. */
  const [dx, setDx] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const startX = useRef(0);
  const startY = useRef(0);
  const lockedAxis = useRef<"horizontal" | "vertical" | null>(null);
  const moved = useRef(false);

  /* Undo from the snackbar: the task never leaves the server list before
     the refresh, so this component instance survives with its collapsed
     optimisticDone state — reset it or the row stays invisible and the
     undo button looks broken. */
  useEffect(() => {
    function handleUndone(e: Event) {
      const detail = (e as CustomEvent<{ taskId?: string }>).detail;
      if (detail?.taskId !== task.id) return;
      setOptimisticDone(false);
      setOptimisticDeferred(false);
      setDx(0);
    }
    window.addEventListener("doit:undone", handleUndone);
    return () => window.removeEventListener("doit:undone", handleUndone);
  }, [task.id]);

  /* The row may stay mounted in the same list after a move (or an undo)
     — un-collapse whenever the server copy's place fields change. */
  useEffect(() => {
    setOptimisticDeferred(false);
    setDx(0);
  }, [task.today_date, task.active_since, task.later, task.due_date]);

  function handleComplete(e?: React.MouseEvent) {
    e?.stopPropagation();
    setOptimisticDone(true);
    feedbackTaskComplete();
    /* Show the undo snackbar regardless of recurrence — even for a
       recurring task, "uncomplete" of the just-completed instance is
       a sensible single-step revert (it leaves the newly-spawned
       next-occurrence in place; user can delete that manually if
       they really meant nothing). */
    snack(`${t("tasks.completed_snack")} · ${task.title}`, { taskId: task.id });
    startTransition(async () => {
      try {
        await completeTask(task.id, today);
      } catch {
        setOptimisticDone(false);
      }
    });
  }

  /** Apply a place patch optimistically, with an undo that restores the
      exact previous place. */
  function move(patch: PlacePatch, snackText: string) {
    const before: PlacePatch = {
      due_date: task.due_date,
      today_date: task.today_date,
      active_since: task.active_since ?? undefined,
      later: task.later,
    };
    setOptimisticDeferred(true);
    feedbackTaskComplete();
    snack(`${snackText} · ${task.title}`, {
      taskId: task.id,
      undo: () => updateTask(task.id, before),
    });
    startTransition(async () => {
      try {
        await updateTask(task.id, patch);
      } catch {
        setOptimisticDeferred(false);
        setDx(0);
      }
    });
  }

  function handleDefer() {
    move(away.patch, t(away.to === "later" ? "tasks.moved_later" : "tasks.moved_week"));
  }

  function handlePick(e: React.MouseEvent) {
    e.stopPropagation();
    move(toToday(today), t("tasks.moved_today"));
  }

  /* Skip the swipe gesture when the pointer started on a button or other
     interactive descendant — quick-tap on the checkbox should still
     toggle complete without competing with the swipe. */
  function isInteractiveTarget(target: EventTarget | null): boolean {
    if (!(target instanceof HTMLElement)) return false;
    return !!target.closest("button, a, input, [role='button']:not([data-task-row])");
  }

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (isInteractiveTarget(e.target)) return;
    if (optimisticDone || optimisticDeferred) return;
    startX.current = e.clientX;
    startY.current = e.clientY;
    lockedAxis.current = null;
    moved.current = false;
    setIsDragging(true);
    /* Capture so move events keep arriving even if the finger leaves the
       row's box (taller swipes off-screen on iOS). */
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* unsupported on some older Safari builds */
    }
  }

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!isDragging) return;
    const deltaX = e.clientX - startX.current;
    const deltaY = e.clientY - startY.current;

    if (lockedAxis.current === null) {
      if (Math.abs(deltaX) > AXIS_LOCK || Math.abs(deltaY) > AXIS_LOCK) {
        lockedAxis.current =
          Math.abs(deltaX) > Math.abs(deltaY) ? "horizontal" : "vertical";
      }
    }

    if (lockedAxis.current === "vertical") return;
    if (lockedAxis.current === "horizontal") {
      if (Math.abs(deltaY) > VERTICAL_GIVE * 4) {
        // Big vertical drift mid-swipe — abort.
        setDx(0);
        setIsDragging(false);
        return;
      }
      moved.current = true;
      // Light resistance past commit threshold so the row doesn't run away.
      const sign = Math.sign(deltaX);
      const absMoved = Math.abs(deltaX);
      const dampened =
        absMoved > COMMIT_THRESHOLD
          ? COMMIT_THRESHOLD + (absMoved - COMMIT_THRESHOLD) * 0.5
          : absMoved;
      setDx(sign * dampened);
    }
  }

  function endSwipe(commit: boolean) {
    setIsDragging(false);
    lockedAxis.current = null;
    if (!commit) {
      setDx(0);
      return;
    }
    if (dx <= -COMMIT_THRESHOLD) {
      // Swipe left → complete. Animate the row out to the left.
      setDx(-window.innerWidth);
      handleComplete();
    } else if (dx >= COMMIT_THRESHOLD) {
      // Swipe right → defer. Animate to the right.
      setDx(window.innerWidth);
      handleDefer();
    } else {
      setDx(0);
    }
  }

  function onPointerUp() {
    endSwipe(true);
  }

  function onPointerCancel() {
    endSwipe(false);
  }

  function onClick() {
    /* If the pointer moved enough to register as a swipe, suppress the
       click — otherwise the edit modal would pop on every release. */
    if (moved.current) {
      moved.current = false;
      return;
    }
    onEdit?.(task);
  }

  /* Reset dx if completion or deferral fails and we revert. */
  useEffect(() => {
    if (!optimisticDone && !optimisticDeferred && dx !== 0 && !isDragging) {
      const t = setTimeout(() => setDx(0), 320);
      return () => clearTimeout(t);
    }
  }, [optimisticDone, optimisticDeferred, dx, isDragging]);

  /* Sphere-tinted card — the tint carries the sphere colour (the old
     left colour bar is gone); a task without a sphere sits on warm
     paper. Overdue gets no red anywhere (--alert is reserved for
     destructive actions). */
  const cardBg = sphere ? warmTint(sphere.color) : "var(--paper-warm)";
  /* Warmed, darkened version of the (often bright, DB-seeded) sphere
     colour for the check-circle border and chip — calmer on the tinted
     surface and inside the warm «Рассвет» family. */
  const sphereMuted = warmStrong(sphereColor);

  /* Reveal-action progress: 0 = idle, 1 = at COMMIT_THRESHOLD. Used to fade
     the action chip in as the row slides off it. */
  const revealProgress = Math.min(1, Math.abs(dx) / REVEAL_HINT);
  const swipeDir: "left" | "right" | null =
    dx < -2 ? "left" : dx > 2 ? "right" : null;
  const past = Math.abs(dx) >= COMMIT_THRESHOLD;

  const collapsing = optimisticDone || optimisticDeferred;

  return (
    <div
      /* .press = pure-CSS press physics (:active scale + spring release)
         so the pointer-event swipe logic below stays untouched. */
      className={collapsing ? "task-collapse" : "press"}
      style={{
        position: "relative",
        borderRadius: "var(--radius-lg)",
        overflow: "hidden",
        maxHeight: 180,
        transformOrigin: "top center",
      }}
    >
      {/* Action background — visible underneath the row when swiping. */}
      {swipeDir && (
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            background:
              swipeDir === "left" ? "var(--terra)" : "var(--butter)",
            borderRadius: "var(--radius-lg)",
            display: "flex",
            alignItems: "center",
            justifyContent: swipeDir === "left" ? "flex-end" : "flex-start",
            padding: "0 22px",
            color: swipeDir === "left" ? "var(--paper)" : "var(--ink)",
            opacity: revealProgress,
            transform: past ? "scale(1.01)" : "scale(1)",
            transition: isDragging
              ? "opacity 80ms linear"
              : "opacity 220ms var(--ease-out), transform 220ms var(--ease-out)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {swipeDir === "left" ? (
              <>
                <Icons.Check size={18} stroke="currentColor" strokeWidth={2.4} />
                <span
                  style={{
                    fontSize: 13,
                    fontWeight: 600,
                    letterSpacing: "-0.005em",
                  }}
                >
                  {t("tasks.swipe_done")}
                </span>
              </>
            ) : (
              <>
                <Icons.Calendar size={18} stroke="currentColor" strokeWidth={2} />
                <span
                  style={{
                    fontSize: 13,
                    fontWeight: 600,
                    letterSpacing: "-0.005em",
                  }}
                >
                  {t(away.to === "later" ? "tasks.swipe_later" : "tasks.swipe_week")}
                </span>
              </>
            )}
          </div>
        </div>
      )}

      {/* Foreground row — translates with the swipe. */}
      <div
        role="button"
        tabIndex={0}
        data-task-row
        onClick={onClick}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        style={{
          background: cardBg,
          border: "none",
          borderRadius: "var(--radius-lg)",
          /* Tinted surfaces need almost no lift — a whisper of warm
             shadow keeps the edge without the floating-card look. */
          boxShadow: "0 1px 3px rgba(105,74,50,0.05)",
          padding: "14px 16px",
          display: "flex",
          alignItems: "center",
          gap: 12,
          cursor: onEdit ? "pointer" : "default",
          opacity: optimisticDone || optimisticDeferred ? 0.4 : 1,
          transform: `translateX(${dx}px)`,
          transition: isDragging
            ? "none"
            : "transform 280ms cubic-bezier(0.34, 1.4, 0.64, 1), opacity 280ms var(--ease-out)",
          touchAction: "pan-y",
          userSelect: "none",
          WebkitUserSelect: "none",
        }}
      >
      <button
        type="button"
        onClick={handleComplete}
        disabled={isPending || optimisticDone || optimisticDeferred}
        aria-label="Отметить выполненной"
        /* 44pt hit area around a 26pt visual circle — the negative
           margin keeps the row's layout exactly as before. */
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
          className={optimisticDone ? "check-glow" : undefined}
          style={{
            width: 26,
            height: 26,
            borderRadius: 13,
            border: `2.5px solid ${optimisticDone ? "var(--terra)" : sphereMuted}`,
            background: optimisticDone ? "var(--terra)" : "transparent",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transition: "background 200ms var(--ease-out)",
          }}
        >
        {optimisticDone && (
          <svg
            width="13"
            height="13"
            viewBox="0 0 12 12"
            fill="none"
            className="check-pop"
          >
            <path
              d="M2 6.5 L5 9 L10 3.5"
              fill="none"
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
            opacity: optimisticDone ? 0.5 : 1,
            textDecoration: optimisticDone ? "line-through" : "none",
            /* Up to two lines — a task you can't read is a task you
               can't do. */
            display: "-webkit-box",
            WebkitLineClamp: 3,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
            overflowWrap: "anywhere",
            lineHeight: 1.3,
          }}
        >
          {task.title}
        </div>
        {(sphere || due || task.recurrence) && (
          <div style={{ display: "flex", gap: 8, marginTop: 6, alignItems: "center" }}>
            {sphere && (
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                  fontSize: 14,
                  fontWeight: 600,
                  color: sphereMuted,
                  letterSpacing: "-0.005em",
                }}
              >
                <span
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: 4,
                    background: sphereMuted,
                  }}
                />
                {sphere.name}
              </span>
            )}
            {sphere && due && (
              <span style={{ color: "var(--ink-20)", fontSize: 12 }}>·</span>
            )}
            {due && (
              <span
                className="tnum"
                style={{
                  fontSize: 14,
                  fontWeight: 600,
                  color: "var(--ink-60)",
                  letterSpacing: "-0.005em",
                }}
              >
                {due}
              </span>
            )}
            {task.recurrence && (
              <>
                <span style={{ color: "var(--ink-20)", fontSize: 12 }}>·</span>
                <span style={{ fontSize: 14, color: "var(--ink-60)" }}>↻</span>
              </>
            )}
            {task.remind_at && !task.reminded_at && (
              <>
                <span style={{ color: "var(--ink-20)", fontSize: 12 }}>·</span>
                <span
                  aria-label="Напоминание включено"
                  style={{ fontSize: 13, color: "var(--ink-60)" }}
                >
                  🔔
                </span>
              </>
            )}
          </div>
        )}
      </div>
      {showPick && (
        <button
          type="button"
          onClick={handlePick}
          disabled={isPending || collapsing}
          className="tap"
          aria-label={t("tasks.pick_today")}
          style={{
            flexShrink: 0,
            display: "inline-flex",
            alignItems: "center",
            gap: 2,
            minHeight: 44,
            padding: "0 12px 0 8px",
            borderRadius: 999,
            border: "1.5px solid rgba(196,103,63,0.35)",
            background: "#FFFFFF",
            color: "var(--terra)",
            fontSize: 14,
            fontWeight: 800,
            letterSpacing: "-0.005em",
            cursor: "pointer",
            whiteSpace: "nowrap",
          }}
        >
          <Icons.Plus size={15} stroke="currentColor" strokeWidth={2.6} />
          {t("tasks.pick_today")}
        </button>
      )}
      </div>
    </div>
  );
}
