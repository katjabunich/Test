/* Where a task lives — the whole model in one place.

   Three places, no concept of "overdue" anywhere:
   - "today": the user picked it for today (today_date === today) or its
     date (due_date) is today. Yesterday's unfinished picks do NOT carry
     over — Today starts clean every morning.
   - "week" («На неделе»): fresh tasks, the pool the user picks from.
   - "later" («Потом»): a task that sat in the pool for LATER_AFTER_DAYS
     moves here by itself; the user can also send it here by hand. No
     dates, no guilt, one tap to bring it back.

   Nothing is written when a task ages out — the place is computed from
   `active_since` against today, so there is no nightly job to go wrong.
   `today` always comes from the phone's clock, never the server's. */

import type { Task } from "@/lib/data";
import { addDays, fromIsoDate } from "@/lib/date";

/** Days a task may sit «На неделе» before it moves to «Потом». */
export const LATER_AFTER_DAYS = 14;

export type Place = "today" | "week" | "later";

type Placeable = Pick<
  Task,
  "due_date" | "today_date" | "active_since" | "later" | "created_at"
>;

export function daysBetween(from: string, to: string): number {
  const a = fromIsoDate(from).getTime();
  const b = fromIsoDate(to).getTime();
  return Math.round((b - a) / 86_400_000);
}

/** The day the task's «На неделе» clock started. A task with a deadline
    that has passed counts from the deadline, so it gets its full two
    weeks in the pool after the day itself. */
export function activeSince(task: Placeable): string {
  const base = task.active_since ?? task.created_at.slice(0, 10);
  return task.due_date && task.due_date > base ? task.due_date : base;
}

/** The date on which the task moves (or moved) to «Потом» by age. */
export function agesOutOn(task: Placeable): string {
  return addDays(activeSince(task), LATER_AFTER_DAYS);
}

export function placeOf(task: Placeable, today: string): Place {
  if (task.today_date === today || task.due_date === today) return "today";
  if (task.later) return "later";
  // An upcoming deadline never ages out before its day.
  if (task.due_date && task.due_date > today) return "week";
  return agesOutOn(task) <= today ? "later" : "week";
}

/** Picked yesterday, not done — floats to the top of «На неделе» so it
    is the first thing offered again. Deliberately unlabelled. */
export function wasPickedYesterday(task: Placeable, today: string): boolean {
  return task.today_date === addDays(today, -1);
}

/* ──────────────── Moves ────────────────
   Every way a task changes place is one of these patches, applied with
   updateTask(). The swipe, the buttons and the edit sheet all go through
   them, so they can never disagree about what «Потом» means. */

export type PlacePatch = {
  due_date?: string | null;
  today_date?: string | null;
  active_since?: string;
  later?: boolean;
};

/** «На сегодня». Also restarts the two-week clock: she touched it. */
export function toToday(today: string): PlacePatch {
  return { today_date: today, active_since: today, later: false };
}

/** «На неделю» — from Today (not today after all) or back from «Потом». */
export function toWeek(today: string): PlacePatch {
  return { today_date: null, active_since: today, later: false };
}

export function toLater(): PlacePatch {
  return { today_date: null, later: true };
}

/* ──────────────── «Когда» ────────────────
   The one question the task sheet asks. A date is not a separate
   "deadline" concept — it is just another answer to "when": the task
   waits in the week pool and shows up on Today on its day. */

export type When = "today" | "tomorrow" | "week" | "later" | "date";

export function whenOf(
  task: Placeable,
  today: string,
): { when: When; date: string | null } {
  const place = placeOf(task, today);
  if (place === "today") return { when: "today", date: null };
  if (task.due_date && task.due_date > today && !task.later) {
    return task.due_date === addDays(today, 1)
      ? { when: "tomorrow", date: task.due_date }
      : { when: "date", date: task.due_date };
  }
  return { when: place === "later" ? "later" : "week", date: null };
}

export function whenPatch(when: When, date: string | null, today: string): PlacePatch {
  if (when === "tomorrow") date = addDays(today, 1);
  if ((when === "tomorrow" || when === "date") && date && date > today) {
    return { due_date: date, today_date: null, active_since: today, later: false };
  }
  if (when === "week") return { due_date: null, ...toWeek(today) };
  if (when === "later") return { due_date: null, ...toLater() };
  return { due_date: null, ...toToday(today) };
}

/** What swiping a row right does: one step away from "now".
    today → week, week → later, later → back to week. */
export function swipeAway(
  task: Placeable,
  today: string,
): { to: Place; patch: PlacePatch } {
  const place = placeOf(task, today);
  if (place === "today") {
    // Not today after all: drop today's date too, or it would stay put.
    return task.due_date === today
      ? { to: "week", patch: { due_date: null, ...toWeek(today) } }
      : { to: "week", patch: toWeek(today) };
  }
  if (place === "week") return { to: "later", patch: toLater() };
  return { to: "week", patch: toWeek(today) };
}

/** Default reminder for a dated task: the evening before, or the
    morning of the day itself when the evening has already gone.
    Returns a local Date; null if that moment has already passed. */
export function defaultDeadlineReminder(due: string, now: Date): Date | null {
  const d = fromIsoDate(due);
  const eve = new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1, 19, 0);
  if (eve > now) return eve;
  const morning = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 9, 0);
  return morning > now ? morning : null;
}

/** Order for «На неделе»: yesterday's picks first, then upcoming
    deadlines by date, then newest first — new never sinks under old. */
export function sortWeek<T extends Placeable>(tasks: T[], today: string): T[] {
  const rank = (t: T) =>
    wasPickedYesterday(t, today) ? 0 : t.due_date && t.due_date > today ? 1 : 2;
  return [...tasks].sort((a, b) => {
    const r = rank(a) - rank(b);
    if (r !== 0) return r;
    if (rank(a) === 1) return a.due_date!.localeCompare(b.due_date!);
    return b.created_at.localeCompare(a.created_at);
  });
}
