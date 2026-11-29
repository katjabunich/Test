-- Places model: today / week / later (see src/lib/plan.ts).
-- Additive columns first; safe to run while the old app is still live.

alter table public.tasks
  add column if not exists today_date      date,
  add column if not exists active_since    date not null default current_date,
  add column if not exists later           boolean not null default false,
  add column if not exists legacy_due_date date;

-- Data step. Run at deploy time of the new UI, once.
-- 1. Every open task's two-week clock starts at the day it was planned
--    for (its old date) or, undated, the day it was created.
update public.tasks
   set active_since = coalesce(due_date, created_at::date)
 where completed_at is null;

-- 2. A past date on a one-off task was an intention, not a deadline:
--    keep it for reference, stop treating it as a due date. Tasks whose
--    date is today or later keep it as a real deadline. Recurring tasks
--    keep their dates.
update public.tasks
   set legacy_due_date = due_date,
       due_date = null
 where completed_at is null
   and recurrence is null
   and due_date < current_date;
