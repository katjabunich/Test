import {
  fetchHabits,
  fetchRecentHabitLogs,
  fetchSpheres,
  fetchTasks,
  fetchTodayCompletedCount,
} from "@/lib/db";
import { requireUser } from "@/lib/auth";
import TodayView from "./TodayView";

export const dynamic = "force-dynamic";

/* Today only: paint the iOS status-bar zone (which standalone PWA fills
   with themeColor) in the sky color so the dawn scene reaches the very
   top of the screen; other routes keep the cream default from layout. */
export const viewport = {
  themeColor: "#F6DFC2",
};

export default async function TodayPage() {
  const user = await requireUser();
  const [tasks, spheres, habits, logs, doneToday] =
    await Promise.all([
      fetchTasks(),
      fetchSpheres(),
      fetchHabits(),
      fetchRecentHabitLogs(60),
      fetchTodayCompletedCount(),
    ]);

  const meta = (user.user_metadata ?? {}) as { display_name?: string | null };
  const initialName =
    typeof meta.display_name === "string" && meta.display_name.trim()
      ? meta.display_name.trim()
      : null;

  return (
    <TodayView
      tasks={tasks}
      spheres={spheres}
      habits={habits}
      logs={logs}
      doneToday={doneToday}
      initialName={initialName}
    />
  );
}
