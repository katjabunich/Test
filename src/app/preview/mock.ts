/* Shared mock data for the /preview pages (no Supabase). */

import type { Sphere, Task } from "@/lib/data";

export const previewSpheres: Sphere[] = [
  { id: "s1", user_id: "u1", name: "Работа", color: "#6ba4c2", emoji: "💼", position: 0, created_at: "2025-01-01" },
  { id: "s2", user_id: "u1", name: "Здоровье", color: "#86c79a", emoji: "🏃", position: 1, created_at: "2025-01-01" },
  { id: "s3", user_id: "u1", name: "Дом", color: "#f4936e", emoji: "🏠", position: 2, created_at: "2025-01-01" },
];

export function iso(shift: number): string {
  const d = new Date();
  d.setDate(d.getDate() + shift);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
const todayIso = iso(0);

const base = {
  user_id: "u1",
  due_date: null,
  do_today: false,
  today_date: null,
  later: false,
  note: null,
  recurrence: null,
  recurrence_anchor: null,
  remind_at: null,
  reminded_at: null,
  completed_at: null,
};
const mk = (
  id: string,
  title: string,
  sphere_id: string | null,
  age: number,
  extra: Partial<Task> = {},
): Task => ({
  ...base,
  id,
  title,
  sphere_id,
  active_since: iso(-age),
  created_at: `${iso(-age)}T08:00:00Z`,
  ...extra,
});

export const previewTasks: Task[] = [
  // today: a deadline that falls today + two picks
  mk("t1", "Оплатить страховку", "s3", 5, { due_date: todayIso }),
  mk("t2", "Написать пост для канала", "s1", 0, { today_date: todayIso }),
  mk("t3", "Купить продукты: молоко, хлеб, яйца, что-нибудь к чаю", "s3", 0, { today_date: todayIso }),
  // week pool
  mk("t4", "Позвонить в банк", null, 1, { today_date: iso(-1) }),
  mk("t5", "Подать налоговую декларацию", "s1", 3, { due_date: iso(3) }),
  mk("t6", "Разобрать балкон", "s3", 2),
  mk("t7", "Записаться к стоматологу", "s2", 4),
  mk("t8", "Обновить резюме", "s1", 6),
  mk("t9", "Заменить лампу в ванной", "s3", 9),
  mk("t10", "Купить подарок маме", null, 11),
  // later: aged out (two of them just now) + one sent by hand
  mk("t11", "Разобрать фотоархив", null, 14),
  mk("t12", "Перебрать зимние вещи", "s3", 14),
  mk("t13", "Выучить аккорды новой песни", null, 40),
  mk("t14", "Продать старый велосипед", "s3", 3, { later: true }),
];

