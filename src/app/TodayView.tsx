"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import type { Habit, HabitLog, Sphere, Task } from "@/lib/data";
import DailyRow from "@/components/DailyRow";
import HabitEditModal from "@/components/HabitEditModal";
import TaskItem from "@/components/TaskItem";
import TaskEditModal from "@/components/TaskEditModal";
import { Icons } from "@/components/Icons";
import { Card, SectionLabel, ScreenHeader } from "@/components/ui";
import { today, fromIsoDate } from "@/lib/date";
import { computeStreak, groupLogsByHabit, isScheduledOn } from "@/lib/habits";
import { agesOutOn, placeOf, sortWeek } from "@/lib/plan";
import { updateDisplayName } from "@/lib/profile";
import { useT, useLang, useMonths } from "@/lib/i18n/client";

/** How many «На неделе» rows Today shows before «ещё N». */
const WEEK_PREVIEW = 5;
const SEEN_KEY = "doit:later-notice";

function pickGreeting(t: (k: string) => string): string {
  const h = new Date().getHours();
  if (h < 5)  return t("today.night");
  if (h < 12) return t("today.morning");
  if (h < 18) return t("today.afternoon");
  return t("today.evening");
}

export default function TodayView({
  tasks,
  spheres,
  habits,
  logs,
  doneToday,
  initialName,
}: {
  /** Every open task; this screen decides what belongs to today using
      the phone's clock (see lib/plan.ts). */
  tasks: Task[];
  spheres: Sphere[];
  habits: Habit[];
  logs: HabitLog[];
  /** Tasks completed since start of today — counted server-side. */
  doneToday: number;
  initialName: string | null;
}) {
  const router = useRouter();
  const search = useSearchParams();
  const t = useT();
  const lang = useLang();
  const months = useMonths();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [name, setName] = useState<string | null>(initialName);
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState("");
  const nameInputRef = useRef<HTMLInputElement>(null);
  const [weekOpen, setWeekOpen] = useState(false);
  /** Ids of tasks that aged out to «Потом» since the last visit. */
  const [movedIds, setMovedIds] = useState<string[]>([]);

  useEffect(() => {
    if (editingName) nameInputRef.current?.focus();
  }, [editingName]);

  function startNameEdit() {
    setNameDraft(name ?? "");
    setEditingName(true);
  }
  function commitName() {
    const trimmed = nameDraft.trim().slice(0, 30);
    setName(trimmed || null);
    setEditingName(false);
    // Fire-and-forget: cloud-persist via Supabase auth user_metadata.
    void updateDisplayName(trimmed).catch((e) => {
      console.error("updateDisplayName:", e);
    });
  }

  // ?new=1 from BottomNav FAB → open task creation
  useEffect(() => {
    if (search.get("new") === "1") {
      setEditing(null);
      setModalOpen(true);
      router.replace(window.location.pathname, { scroll: false });
    }
  }, [search, router]);

  const sphereById = useMemo(() => {
    const m = new Map<string, Sphere>();
    spheres.forEach((s) => m.set(s.id, s));
    return m;
  }, [spheres]);

  /* Sun decor variant: Katja picked "c" (full visible disc + glow,
     «солнце не отрезай»). ?sun=a|b stay available for future tuning. */
  const sunParam = search.get("sun");
  const sunVariant = sunParam === "a" || sunParam === "b" ? sunParam : "c";

  const todayIso = today();
  const dateObj = fromIsoDate(todayIso);
  const habitsToday = habits.filter((h) => isScheduledOn(h, todayIso));
  const logsByHabit = useMemo(() => groupLogsByHabit(logs), [logs]);

  const doneTodaySet = useMemo(() => {
    const s = new Set<string>();
    logs.forEach((l) => {
      if (l.date === todayIso) s.add(l.habit_id);
    });
    return s;
  }, [logs, todayIso]);

  /* Today = picked for today + deadlines that fall today. Nothing from
     yesterday rolls in here, so the screen starts clean every morning. */
  const { todayTasks, weekTasks, laterCount } = useMemo(() => {
    const now: Task[] = [];
    const week: Task[] = [];
    let later = 0;
    for (const task of tasks) {
      const place = placeOf(task, todayIso);
      if (place === "today") now.push(task);
      else if (place === "week") week.push(task);
      else later++;
    }
    const rank = (task: Task) => (task.due_date === todayIso ? 0 : 1);
    now.sort((a, b) => rank(a) - rank(b));
    return { todayTasks: now, weekTasks: sortWeek(week, todayIso), laterCount: later };
  }, [tasks, todayIso]);

  /* «N задач уехали в Потом» — tasks leave the week pool by themselves
     after two weeks, but never silently: the first visit after it
     happens says so, once, until dismissed. Remembered per device. */
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(SEEN_KEY);
      const seen = raw ? (JSON.parse(raw) as { day: string; ids: string[] }) : null;
      const stillLater = (id: string) => {
        const task = tasks.find((x) => x.id === id);
        return !!task && placeOf(task, todayIso) === "later";
      };
      let ids: string[];
      if (seen && seen.day === todayIso) {
        ids = seen.ids.filter(stillLater);
      } else {
        const since = seen?.day ?? todayIso;
        ids = tasks
          .filter((task) => {
            if (task.later || placeOf(task, todayIso) !== "later") return false;
            const on = agesOutOn(task);
            return on > since && on <= todayIso;
          })
          .map((task) => task.id);
      }
      window.localStorage.setItem(SEEN_KEY, JSON.stringify({ day: todayIso, ids }));
      setMovedIds(ids);
    } catch {
      /* private mode / blocked storage — the notice is a nicety */
    }
  }, [tasks, todayIso]);

  function dismissMoved() {
    setMovedIds([]);
    try {
      window.localStorage.setItem(SEEN_KEY, JSON.stringify({ day: todayIso, ids: [] }));
    } catch { /* see above */ }
  }

  /* The counter counts what is on screen: tasks and daily rows alike. */
  const dailiesDone = habitsToday.filter((h) => doneTodaySet.has(h.id)).length;
  const doneCount = doneToday + dailiesDone;
  const totalToday = todayTasks.length + doneToday + habitsToday.length;
  const weekShown = weekOpen ? weekTasks : weekTasks.slice(0, WEEK_PREVIEW);
  const weekHidden = weekTasks.length - weekShown.length;
  const nothingToday = todayTasks.length === 0 && habitsToday.length === 0;

  const sphereOf = (task: Task) =>
    task.sphere_id ? sphereById.get(task.sphere_id) ?? null : null;
  const openTask = (task: Task) => {
    setEditing(task);
    setModalOpen(true);
  };

  return (
    <>
      {/* isolation: isolate gives this container its own stacking context —
         without it the z-index:-1 decor paints BEHIND body's background
         and the sun is simply invisible (the original "куда делось солнце"
         bug). */}
      <div style={{ padding: "8px 0 0", position: "relative", isolation: "isolate" }}>
        {/* Dawn decor — soft gradient zone behind the header plus a large
           warm radial glow bleeding off the top-right edge. Purely
           decorative, only on this screen; the clipping wrapper keeps the
           glow from widening the page, and z-index -1 keeps it behind all
           in-flow content while staying above the cream page ground. */}
        <div
          aria-hidden
          style={{
            /* Extend up past the container padding AND the iOS safe-area
               (status bar) so the sky truly starts at the physical top of
               the screen in standalone PWA mode. */
            position: "absolute",
            top: "calc(-8px - env(safe-area-inset-top, 0px))",
            left: 0,
            right: 0,
            height: "calc(100dvh + env(safe-area-inset-top, 0px))",
            overflow: "hidden",
            pointerEvents: "none",
            zIndex: -1,
          }}
        >
          {/* Sky — fills the whole first screen and melts seamlessly into
             the cream ground (Katja: «продлить градиент на весь экран»). */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: "calc(100dvh + env(safe-area-inset-top, 0px))",
              background:
                "linear-gradient(180deg, #F6DFC2 0%, #F9EDDC 36%, #FBF7F1 82%)",
            }}
          />
          {sunVariant === "a" && (
            <div
              style={{
                position: "absolute",
                top: "calc(-120px + env(safe-area-inset-top, 0px))",
                right: -90,
                width: 420,
                height: 420,
                borderRadius: "50%",
                background:
                  "radial-gradient(circle, rgba(238,178,116,0.68) 0%, rgba(238,178,116,0) 70%)",
              }}
            />
          )}
          {sunVariant === "b" && (
            <>
              <div
                style={{
                  position: "absolute",
                  top: "calc(-230px + env(safe-area-inset-top, 0px))",
                  right: -180,
                  width: 640,
                  height: 640,
                  borderRadius: "50%",
                  background:
                    "radial-gradient(circle, rgba(240,178,110,0.55) 0%, rgba(240,178,110,0) 72%)",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  top: "calc(-60px + env(safe-area-inset-top, 0px))",
                  right: -30,
                  width: 260,
                  height: 260,
                  borderRadius: "50%",
                  background:
                    "radial-gradient(circle, rgba(244,166,92,0.5) 0%, rgba(244,166,92,0) 65%)",
                }}
              />
            </>
          )}
          {sunVariant === "c" && (
            <>
              {/* Glow centred on the disc; the disc itself sits FULLY
                 inside the viewport («солнце не отрезай»). */}
              <div
                style={{
                  position: "absolute",
                  top: "calc(-155px + env(safe-area-inset-top, 0px))",
                  right: -151,
                  width: 460,
                  height: 460,
                  borderRadius: "50%",
                  background:
                    "radial-gradient(circle, rgba(240,178,110,0.5) 0%, rgba(240,178,110,0) 70%)",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  top: "calc(14px + env(safe-area-inset-top, 0px))",
                  right: 18,
                  width: 122,
                  height: 122,
                  borderRadius: "50%",
                  background:
                    "radial-gradient(circle at 46% 44%, #F7C88E 0%, #F0AE6C 58%, rgba(240,174,108,0) 76%)",
                }}
              />
            </>
          )}
        </div>

        {/* Header: tiny date + big plump greeting. paddingRight keeps the
           greeting from running under the sun disc (right ~140px zone). */}
        <ScreenHeader
          style={{ paddingRight: 120 }}
          label={
            lang === "en" ? (
              <>
                {months[dateObj.getMonth()]}{" "}
                <span className="tnum">{dateObj.getDate()}</span>
              </>
            ) : (
              <>
                <span className="tnum">{dateObj.getDate()}</span>{" "}
                {months[dateObj.getMonth()]}
              </>
            )
          }
        >
          {pickGreeting(t)},{" "}
          {editingName ? (
            <input
              ref={nameInputRef}
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              onBlur={commitName}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  commitName();
                } else if (e.key === "Escape") {
                  setEditingName(false);
                }
              }}
              placeholder={t("today.name_ph")}
              maxLength={30}
              style={{
                background: "transparent",
                border: "none",
                outline: "none",
                font: "inherit",
                color: "var(--terra)",
                width: `${Math.max(4, nameDraft.length || 5)}ch`,
                padding: 0,
                letterSpacing: "inherit",
              }}
            />
          ) : (
            <button
              type="button"
              onClick={startNameEdit}
              className="tap"
              style={{
                border: "none",
                padding: 0,
                font: "inherit",
                letterSpacing: "inherit",
                cursor: "pointer",
                /* Gradient text needs the background clipped to the
                   glyphs; the empty-name placeholder keeps flat terra so
                   its dotted underline (drawn in `color`) stays visible. */
                ...(name
                  ? {
                      background: "linear-gradient(90deg, #C4673F, #D9A05B)",
                      WebkitBackgroundClip: "text",
                      backgroundClip: "text",
                      color: "transparent",
                    }
                  : {
                      background: "transparent",
                      color: "var(--terra)",
                      textDecoration: "underline",
                      textDecorationStyle: "dotted" as const,
                      textDecorationThickness: "1.5px",
                      textUnderlineOffset: "5px",
                    }),
              }}
            >
              {name ?? t("today.name_ph")}
            </button>
          )}
          !
        </ScreenHeader>

        {/* Progress bar — done/total includes tasks already completed today */}
        {totalToday > 0 && (
          <div style={{ padding: "0 20px 6px" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                fontSize: 15,
                fontWeight: 700,
                color: "var(--ink-60)",
              }}
            >
              <div
                style={{
                  flex: 1,
                  height: 6,
                  borderRadius: 999,
                  background: "var(--ink-05)",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    height: "100%",
                    borderRadius: 999,
                    background: "linear-gradient(90deg, #C4673F, #D9A05B)",
                    width: `${Math.round((doneCount / totalToday) * 100)}%`,
                    transition: "width 600ms var(--ease-out)",
                  }}
                />
              </div>
              <span className="tnum" style={{ flexShrink: 0 }}>
                {doneCount} {t("today.progress_of")} {totalToday}
              </span>
            </div>
          </div>
        )}

        {/* Said once, never silently: tasks that aged out of the week. */}
        {movedIds.length > 0 && (
          <div style={{ padding: "8px 20px 4px" }}>
            <Card
              style={{
                padding: "12px 12px 12px 16px",
                display: "flex",
                alignItems: "center",
                gap: 10,
              }}
            >
              <Link
                href="/tasks?tab=later"
                onClick={dismissMoved}
                style={{
                  flex: 1,
                  fontSize: 15.5,
                  fontWeight: 700,
                  color: "var(--ink-strong)",
                  textDecoration: "none",
                  lineHeight: 1.35,
                }}
              >
                <span className="tnum">
                  {t(pluralKey("today.moved_later", movedIds.length), { n: movedIds.length })}
                </span>{" "}
                <span style={{ color: "var(--terra)" }}>{t("today.moved_later_see")}</span>
              </Link>
              <button
                type="button"
                onClick={dismissMoved}
                aria-label={t("common.done")}
                className="tap"
                style={{
                  border: "none",
                  background: "transparent",
                  color: "var(--ink-40)",
                  fontSize: 22,
                  lineHeight: 1,
                  width: 44,
                  height: 44,
                  cursor: "pointer",
                }}
              >
                ×
              </button>
            </Card>
          </div>
        )}

        {/* Today — only what was picked for today, today's deadlines and
           the daily rows. */}
        <div style={{ padding: "8px 20px 0", display: "flex", flexDirection: "column", gap: 10 }}>
          {nothingToday && (
            <Card
              style={{
                padding: "26px 22px",
                textAlign: "center",
                color: "var(--ink-60)",
                fontSize: 16,
                fontWeight: 600,
                lineHeight: 1.5,
              }}
            >
              {weekTasks.length > 0
                ? t("today.empty_pick")
                : doneToday > 0
                ? t("today.empty_all_done")
                : t("today.empty_fresh")}
            </Card>
          )}

          {todayTasks.map((task) => (
            <TaskItem key={task.id} task={task} sphere={sphereOf(task)} onEdit={openTask} />
          ))}

          {habitsToday.map((h) => (
            <DailyRow
              key={h.id}
              habit={h}
              done={doneTodaySet.has(h.id)}
              streak={computeStreak(h, logsByHabit.get(h.id) ?? new Set())}
              onEdit={setEditingHabit}
            />
          ))}
        </div>

        {/* «На неделе» — the pool. Each row has a visible «+ сегодня». */}
        {weekTasks.length > 0 && (
          <div style={{ padding: "26px 20px 0" }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 8, padding: "0 4px 10px" }}>
              <SectionLabel>{t("today.h_week_short")}</SectionLabel>
              <span
                className="tnum"
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: 13,
                  fontWeight: 800,
                  color: "var(--ink-40)",
                  opacity: 0.7,
                }}
              >
                {weekTasks.length}
              </span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {weekShown.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  sphere={sphereOf(task)}
                  onEdit={openTask}
                  showPick
                />
              ))}
            </div>
            {weekHidden > 0 && (
              <button
                type="button"
                className="tap"
                onClick={() => setWeekOpen(true)}
                style={quietRowStyle}
              >
                <span className="tnum">{t("today.week_more", { n: weekHidden })}</span>
                <Icons.ChevronDown size={18} stroke="currentColor" strokeWidth={2.2} />
              </button>
            )}
          </div>
        )}

        {/* «Потом» — always one visible line, so nothing is ever "gone". */}
        {laterCount > 0 && (
          <div style={{ padding: "6px 20px 0" }}>
            <Link href="/tasks?tab=later" className="tap" style={{ ...quietRowStyle, textDecoration: "none" }}>
              <span className="tnum">{t("today.later_line", { n: laterCount })}</span>
              <Icons.Chevron size={18} stroke="currentColor" strokeWidth={2.2} />
            </Link>
          </div>
        )}
      </div>

      <TaskEditModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        task={editing}
        spheres={spheres}
      />
      <HabitEditModal
        open={!!editingHabit}
        onClose={() => setEditingHabit(null)}
        habit={editingHabit}
      />
    </>
  );
}

const quietRowStyle: React.CSSProperties = {
  /* A plain text link, not a box — it must not read as an empty slot. */
  marginTop: 6,
  minHeight: 44,
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
  padding: "0 4px",
  border: "none",
  background: "transparent",
  color: "var(--ink-60)",
  fontSize: 15.5,
  fontWeight: 700,
  letterSpacing: "-0.005em",
  cursor: "pointer",
};

/** Russian plural form suffix: _one (1, 21…), _few (2–4, 22–24…), _many. */
export function pluralKey(base: string, n: number): string {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return `${base}_one`;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return `${base}_few`;
  return `${base}_many`;
}
