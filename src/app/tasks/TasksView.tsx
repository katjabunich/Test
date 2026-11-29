"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { Sphere, Task } from "@/lib/data";
import TaskItem from "@/components/TaskItem";
import TaskEditModal from "@/components/TaskEditModal";
import { Card, ScreenBackdrop, ScreenHeader, SectionLabel } from "@/components/ui";
import { today } from "@/lib/date";
import { useT } from "@/lib/i18n/client";
import { warmStrong, warmTint } from "@/lib/palette";
import { placeOf, sortWeek } from "@/lib/plan";

type Tab = "week" | "later";

/** «Задачи» — everything there is, in two places:
    «На неделе» (the fresh pool, with today's picks on top) and «Потом»
    (tasks that sat for two weeks, or were sent there by hand). There is
    no overdue group and no dates to fall behind. */
export default function TasksView({
  tasks,
  spheres,
}: {
  tasks: Task[];
  spheres: Sphere[];
}) {
  const router = useRouter();
  const search = useSearchParams();
  const t = useT();
  const [filter, setFilter] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>(search.get("tab") === "later" ? "later" : "week");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);

  useEffect(() => {
    if (search.get("tab") === "later") setTab("later");
    if (search.get("new") === "1") {
      setEditing(null);
      setModalOpen(true);
      router.replace("/tasks", { scroll: false });
    }
  }, [search, router]);

  const todayIso = today();

  const { todays, week, later, counts } = useMemo(() => {
    const todays: Task[] = [];
    const week: Task[] = [];
    const later: Task[] = [];
    const counts = { week: 0, later: 0 };
    for (const task of tasks) {
      const place = placeOf(task, todayIso);
      // Tab counts ignore the sphere filter — they say what exists.
      if (place === "later") counts.later++;
      else counts.week++;
      if (filter && task.sphere_id !== filter) continue;
      if (place === "today") todays.push(task);
      else if (place === "week") week.push(task);
      else later.push(task);
    }
    // «Потом»: most recently arrived first.
    later.sort((a, b) => b.created_at.localeCompare(a.created_at));
    return { todays, week: sortWeek(week, todayIso), later, counts };
  }, [tasks, filter, todayIso]);

  const sphereById = useMemo(() => {
    const m = new Map<string, Sphere>();
    spheres.forEach((s) => m.set(s.id, s));
    return m;
  }, [spheres]);

  /* Chip counts follow the open tab so they match the list below. */
  const countBySphere = useMemo(() => {
    const m = new Map<string, number>();
    tasks.forEach((task) => {
      if (!task.sphere_id) return;
      const isLater = placeOf(task, todayIso) === "later";
      if ((tab === "later") !== isLater) return;
      m.set(task.sphere_id, (m.get(task.sphere_id) ?? 0) + 1);
    });
    return m;
  }, [tasks, tab, todayIso]);

  const sphereOf = (task: Task) =>
    task.sphere_id ? sphereById.get(task.sphere_id) ?? null : null;
  const openTask = (task: Task) => {
    setEditing(task);
    setModalOpen(true);
  };

  const groups: { key: string; label: string | null; items: Task[]; pick: boolean }[] =
    tab === "week"
      ? [
          { key: "today", label: t("tasks.h_today"), items: todays, pick: false },
          { key: "week", label: todays.length ? t("tasks.h_week") : null, items: week, pick: true },
        ]
      : [{ key: "later", label: null, items: later, pick: true }];
  const visibleGroups = groups.filter((g) => g.items.length > 0);

  return (
    <>
      {/* isolation: isolate — required stacking context for the z-index -1
         backdrop (see CLAUDE.md trap note / ScreenBackdrop docs). */}
      <div style={{ position: "relative", isolation: "isolate" }}>
      {/* Sand sky — calmer sibling of Today's dawn, from the physical
         top edge, melting into the cream ground with no seam. */}
      <ScreenBackdrop gradient="linear-gradient(180deg, #F4E6D2 0%, #F8F0E4 38%, #FBF7F1 80%)" />

      <ScreenHeader>{t("tasks.title")}</ScreenHeader>

      {/* На неделе | Потом */}
      <div style={{ padding: "0 20px 14px" }}>
        <div
          role="tablist"
          style={{
            display: "flex",
            background: "rgba(59,46,38,0.06)",
            borderRadius: 999,
            padding: 4,
            gap: 4,
          }}
        >
          {(["week", "later"] as Tab[]).map((id) => {
            const on = tab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setTab(id)}
                className="tap"
                style={{
                  flex: 1,
                  padding: "11px 0",
                  borderRadius: 999,
                  border: "none",
                  background: on ? "#FFFFFF" : "transparent",
                  boxShadow: on ? "0 1px 4px rgba(105,74,50,0.14)" : "none",
                  color: on ? "var(--ink-strong)" : "var(--ink-60)",
                  fontSize: 14.5,
                  fontWeight: on ? 800 : 700,
                  letterSpacing: "-0.01em",
                  cursor: "pointer",
                }}
              >
                {t(`tasks.tab_${id}`)}{" "}
                <span className="tnum" style={{ opacity: 0.5, fontWeight: 700 }}>
                  {counts[id]}
                </span>
              </button>
            );
          })}
        </div>
        {tab === "later" && (
          <div
            style={{
              padding: "12px 4px 0",
              fontSize: 13.5,
              fontWeight: 600,
              color: "var(--ink-60)",
              lineHeight: 1.45,
            }}
          >
            {t("tasks.later_hint")}
          </div>
        )}
      </div>

      {/* Sphere filter */}
      {spheres.length > 0 && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "0 0 16px 20px",
            overflowX: "auto",
            flexShrink: 0,
            scrollbarWidth: "none",
          }}
        >
          <FilterChip
            label={t("tasks.filter_all")}
            count={counts[tab]}
            active={filter === null}
            onClick={() => setFilter(null)}
          />
          {spheres.map((s) => (
            <FilterChip
              key={s.id}
              label={s.name}
              count={countBySphere.get(s.id) ?? 0}
              color={s.color}
              sphereName={s.name}
              active={filter === s.id}
              onClick={() => setFilter(s.id)}
            />
          ))}
          <div style={{ minWidth: 20 }} />
        </div>
      )}

      <div style={{ padding: "0 20px", display: "flex", flexDirection: "column", gap: 22 }}>
        {visibleGroups.length === 0 ? (
          <Card
            style={{
              padding: "28px 22px",
              textAlign: "center",
              color: "var(--ink-60)",
              fontSize: 14.5,
              fontWeight: 600,
              lineHeight: 1.5,
            }}
          >
            {filter ? (
              t("tasks.empty_filter")
            ) : tab === "later" ? (
              t("tasks.empty_later")
            ) : (
              <>
                {t("tasks.empty")}{" "}
                <span className="mark-butter">{t("tasks.empty_hint")}</span>
              </>
            )}
          </Card>
        ) : (
          visibleGroups.map((g) => (
            <div key={g.key}>
              {g.label && (
                <div style={{ display: "flex", alignItems: "baseline", gap: 8, padding: "0 4px 10px" }}>
                  <SectionLabel>{g.label}</SectionLabel>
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
                    {g.items.length}
                  </span>
                </div>
              )}
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {g.items.map((task) => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    sphere={sphereOf(task)}
                    onEdit={openTask}
                    showPick={g.pick}
                  />
                ))}
              </div>
            </div>
          ))
        )}
      </div>
      </div>

      <TaskEditModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        task={editing}
        spheres={spheres}
        defaultSphereId={filter}
        defaultPlace={tab}
      />
    </>
  );
}

/** Sphere chips wear their sphere colour only when active (muted tint);
    inactive chips are quiet white pills with a coloured marker dot, so the
    colour "fires" once — in the active filter and the task cards below. */
function FilterChip({
  label,
  count,
  color,
  active,
  onClick,
}: {
  label: string;
  count: number;
  color?: string;
  sphereName?: string;
  active: boolean;
  onClick: () => void;
}) {
  /* Active chip: sphere colour warmed and muted to an adult tint (bright
     DB seed colours pass through the warm caramel blend, then washed
     white), ink text; «Все» wears a quiet terra tint. Inactive chip:
     white pill with a hairline border. Text always ink. */
  const activeBg = color ? warmTint(color) : "rgba(196,103,63,0.12)";
  const activeBorder = color ? warmTint(color) : "rgba(196,103,63,0.35)";
  const bg = active ? activeBg : "#FFFFFF";
  const border = active ? activeBorder : "var(--ink-10)";

  return (
    <button
      type="button"
      onClick={onClick}
      className="tap"
      style={{
        padding: "8px 14px",
        borderRadius: 999,
        flexShrink: 0,
        background: bg,
        display: "flex",
        alignItems: "center",
        gap: 6,
        border: `1.5px solid ${border}`,
        cursor: "pointer",
      }}
    >
      {color && !active && (
        <span
          aria-hidden
          style={{
            width: 7,
            height: 7,
            borderRadius: 4,
            background: warmStrong(color),
          }}
        />
      )}
      <span
        style={{
          fontSize: 13,
          fontWeight: 700,
          color: "var(--ink-strong)",
          letterSpacing: "-0.01em",
        }}
      >
        {label}
      </span>
      <span
        className="tnum"
        style={{
          fontSize: 12.5,
          fontWeight: 700,
          color: active ? "var(--ink)" : "var(--ink-40)",
          opacity: active ? 0.55 : 0.8,
        }}
      >
        {count}
      </span>
    </button>
  );
}
