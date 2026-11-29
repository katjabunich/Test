import TodayView from "../TodayView";
import BottomNav from "@/components/BottomNav";
import Snackbar from "@/components/Snackbar";
import type { Habit, HabitLog } from "@/lib/data";
import { iso, previewSpheres as spheres, previewTasks as tasks } from "./mock";

const todayIso = iso(0);

export const dynamic = "force-dynamic";

const habits: Habit[] = [
  { id: "h1", user_id: "u1", name: "Пианино", emoji: null, color: "#b5a3df", schedule_type: "daily", schedule_value: null, position: 0, archived: false, created_at: "2025-01-01" },
];

const logs: HabitLog[] = [
  { habit_id: "h1", date: iso(-1), done_at: "2025-05-27T07:30:00Z" },
  { habit_id: "h1", date: iso(-2), done_at: "2025-05-27T07:30:00Z" },
  { habit_id: "h1", date: iso(-3), done_at: "2025-05-27T07:30:00Z" },
];

export default function PreviewPage() {
  return (
    <>
      <TodayView
        tasks={tasks}
        spheres={spheres}
        habits={habits}
        logs={logs}
        doneToday={2}
        initialName="Катя"
      />
      <BottomNav />
      <Snackbar />
    </>
  );
}
