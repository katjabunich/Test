import TasksView from "../../tasks/TasksView";
import BottomNav from "@/components/BottomNav";
import Snackbar from "@/components/Snackbar";
import { previewSpheres, previewTasks } from "../mock";

/* Dev-only visual preview of /tasks with mock data (no Supabase).
   Not linked from anywhere — harmless in prod, mirrors /preview. */

export const dynamic = "force-dynamic";

export default function PreviewTasksPage() {
  return (
    <>
      <TasksView tasks={previewTasks} spheres={previewSpheres} />
      <BottomNav />
      <Snackbar />
    </>
  );
}
