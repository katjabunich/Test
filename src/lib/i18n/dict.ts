/* Translations for DoIt. Add a key here in both `ru` and `en`, then use
   it via `useT()` in client components or `getT()` in server components.
   When a key is missing in the active language, falls back to ru.

   Structure: nested by surface area. Inside each area, every key has the
   same { ru, en } shape so look-ups are uniform. */

export type Lang = "ru" | "en";
export const LANGS: Lang[] = ["ru", "en"];
export const DEFAULT_LANG: Lang = "ru";

type S = { ru: string; en: string };

export const DICT = {
  common: {
    back:    { ru: "Назад",        en: "Back" },
    next:    { ru: "Дальше",       en: "Next" },
    save:    { ru: "Сохранить",    en: "Save" },
    cancel:  { ru: "Отмена",       en: "Cancel" },
    delete:  { ru: "Удалить",      en: "Delete" },
    skip:    { ru: "Пропустить",   en: "Skip" },
    done:    { ru: "Готово",       en: "Done" },
    add:     { ru: "Добавить",     en: "Add" },
    waiting: { ru: "Минутку…",     en: "Just a sec…" },
    today:   { ru: "Сегодня",      en: "Today" },
    yesterday: { ru: "вчера",      en: "yesterday" },
    tomorrow:  { ru: "завтра",     en: "tomorrow" },
    err_title: { ru: "Что-то пошло не так", en: "Something went wrong" },
    err_unknown:{ ru: "Неизвестная ошибка",  en: "Unknown error" },
    retry:     { ru: "Повторить",  en: "Retry" },
  },

  /* ──────────── Onboarding ──────────── */
  onb: {
    chip:        { ru: "{n} / {total}",     en: "{n} / {total}" },
    skip:        { ru: "Пропустить",        en: "Skip" },
    back:        { ru: "Назад",             en: "Back" },

    s1_title:    { ru: "Утро без хаоса",    en: "Calm mornings" },
    s1_pre:      { ru: "На ",               en: "Everything you need to do today, " },
    s1_mark:     { ru: "одном экране",      en: "on one screen" },
    s1_post:     { ru: " всё, что нужно сделать сегодня.", en: "." },
    s1_cta:      { ru: "Дальше",            en: "Next" },

    s2_title:    { ru: "Сферы жизни",       en: "Spheres of life" },
    s2_pre:      { ru: "Работа, дом, отдых — у каждой ", en: "Work, home, rest — each one gets " },
    s2_mark:     { ru: "свой цвет",         en: "its own colour" },
    s2_post:     { ru: ".",                 en: "." },
    s2_cta:      { ru: "Дальше",            en: "Next" },

    s3_title:    { ru: "День за днём",      en: "Day by day" },
    s3_pre:      { ru: "Бегать утром, читать вечером — повторяй каждый день, и ", en: "Run in the morning, read in the evening — repeat each day, and " },
    s3_mark:     { ru: "привычка приживётся", en: "the habit takes root" },
    s3_post:     { ru: ".",                 en: "." },
    s3_cta:      { ru: "Готова, поехали",   en: "I'm ready, let's go" },
  },

  /* ──────────── Login ──────────── */
  login: {
    signin_title:    { ru: "С возвращением",       en: "Welcome back" },
    signup_title:    { ru: "Заведи аккаунт",       en: "Create your account" },

    signin_sub_pre:  { ru: "Задачи и привычки на ",       en: "Tasks and habits on " },
    signin_sub_mark: { ru: "всех твоих устройствах",      en: "every device you use" },
    signin_sub_post: { ru: ".",                            en: "." },

    signup_sub_pre:  { ru: "Сферы, задачи, привычки — ",   en: "Spheres, tasks, habits — " },
    signup_sub_mark: { ru: "синхронизация",                en: "cloud-synced" },
    signup_sub_post: { ru: " в облаке.",                   en: "everywhere." },

    tab_signin:    { ru: "Войти",         en: "Sign in" },
    tab_signup:    { ru: "Регистрация",   en: "Sign up" },

    email:         { ru: "Email",                         en: "Email" },
    password:      { ru: "Пароль",                        en: "Password" },
    pw_hint:       { ru: "От 8 символов",                 en: "8 characters or more" },
    invite:        { ru: "Код приглашения",               en: "Invite code" },
    invite_hint:   { ru: "Спроси у Кати",                 en: "Ask Katja" },

    cta_signin:    { ru: "Войти",                         en: "Sign in" },
    cta_signup:    { ru: "Зарегистрироваться",            en: "Sign up" },

    err_required:  { ru: "Введи email и пароль.",         en: "Enter email and password." },
    err_pw_short:  { ru: "Пароль должен быть от 8 символов.", en: "Password must be 8+ characters." },
    err_pw_match:  { ru: "Пароли не совпадают.",          en: "Passwords don't match." },
    err_pw_same:   { ru: "Новый пароль должен отличаться от старого.", en: "New password must differ from the old one." },
    err_invalid:   { ru: "Неверный email или пароль.",    en: "Wrong email or password." },
    err_exists:    { ru: "Такой аккаунт уже существует — войди.", en: "An account already exists — sign in instead." },
    err_rate:      { ru: "Слишком много попыток. Подожди минуту.", en: "Too many attempts. Wait a minute." },
    err_confirm_email: { ru: "Подтверди email — мы отправили письмо со ссылкой. После подтверждения вернись и войди.", en: "Check your inbox — we sent a confirmation link. Come back to sign in once it's confirmed." },
    err_bad_invite:{ ru: "Неверный код приглашения.",     en: "Invalid invite code." },
    err_invite_no_env:{ ru: "Переменная INVITE_CODES не задана в окружении Vercel (Production). Добавь её и сделай Redeploy.", en: "INVITE_CODES env var is not set on Vercel (Production). Add it and redeploy." },

    forgot:        { ru: "Забыл пароль?",                  en: "Forgot password?" },
    reset_title:   { ru: "Сброс пароля",                   en: "Reset password" },
    reset_sub:     { ru: "Введи email — отправим ссылку для нового пароля.", en: "Enter your email — we'll send a link to set a new password." },
    reset_send:    { ru: "Прислать ссылку",                en: "Send the link" },
    reset_back:    { ru: "← Вернуться ко входу",           en: "← Back to sign in" },
    reset_sent_pre:{ ru: "Письмо отправлено на ",          en: "Email sent to " },
    reset_sent_post:{ ru: ". Открой ссылку из письма, чтобы задать новый пароль.", en: ". Open the link from the email to set a new password." },
    reset_pw_title:{ ru: "Новый пароль",                   en: "New password" },
    reset_pw_sub:  { ru: "Задай новый пароль для входа.",  en: "Set a new password for signing in." },
    reset_pw_save: { ru: "Сохранить и войти",              en: "Save and sign in" },

    footer:        { ru: "v2 · вход и облачная синхронизация", en: "v2 · auth and cloud sync" },
  },

  /* ──────────── Today ──────────── */
  today: {
    morning:   { ru: "Доброе утро",        en: "Good morning" },
    afternoon: { ru: "Добрый день",        en: "Good afternoon" },
    evening:   { ru: "Добрый вечер",       en: "Good evening" },
    night:     { ru: "Доброй ночи",        en: "Good night" },
    name_ph:   { ru: "представься",        en: "your name" },

    next_task:    { ru: "Следующая задача", en: "Next task" },
    do_it:        { ru: "Сделать",          en: "Do it" },
    h_today:    { ru: "Сегодня",            en: "Today" },
    h_overdue:  { ru: "Просрочено",         en: "Overdue" },
    h_week:     { ru: "На этой неделе",     en: "This week" },
    h_next:     { ru: "Дальше",             en: "Next up" },
    h_week_short:{ ru: "На неделе",         en: "This week" },
    overdue_count:{ ru: "просрочено",       en: "overdue" },
    empty_fresh: { ru: "Чисто. Добавь дело — кнопкой плюса внизу.", en: "Clean slate. Tap the + button below to add your first task." },
    empty_done_pre:{ ru: "Свободно на сегодня. На неделе ещё ",  en: "All clear today. " },
    empty_done_post:{ ru: " — найдёшь во вкладке «Задачи».",     en: " more this week — see the Tasks tab." },

    /* Return card — shown when overdue tasks exist */
    return_title:     { ru: "С возвращением!",          en: "Welcome back!" },
    return_sub_one:   { ru: "Накопилась одна задача. Что делаем?",  en: "One task piled up. What shall we do?" },
    return_sub_few:   { ru: "Накопилось {n} задачи. Что делаем?",   en: "{n} tasks piled up. What shall we do?" },
    return_sub_many:  { ru: "Накопилось {n} задач. Что делаем?",    en: "{n} tasks piled up. What shall we do?" },
    return_today:     { ru: "Всё на сегодня",            en: "Move all to today" },
    return_week:      { ru: "Раскидать на неделю",       en: "Spread across the week" },
    return_clean:     { ru: "Начать с чистого листа",    en: "Start fresh" },

    /* Progress bar */
    progress_tasks:   { ru: "задач",                     en: "tasks" },
    progress_habits:  { ru: "привычек",                  en: "habits" },
    progress_of:      { ru: "из",                        en: "of" },

    /* Waiting-for-later section — calm home for overdue tasks */
    waiting_title:    { ru: "Ждут своего часа",          en: "Waiting for later" },
    move_to_today:    { ru: "На сегодня",                en: "Do today" },
    moved_snack:      { ru: "Перенесено на сегодня ✓",   en: "Moved to today ✓" },

    /* Places model (lib/plan.ts): today / week / later */
    empty_pick:       { ru: "На сегодня пока пусто. Возьми что-нибудь из недели — кнопкой «+ сегодня».", en: "Nothing for today yet. Pick something from the week below." },
    empty_all_done:   { ru: "На сегодня всё. Можно выдохнуть.", en: "All done for today. Breathe out." },
    week_more:        { ru: "Показать ещё {n}",                   en: "{n} more" },
    later_line:       { ru: "Потом · {n}",               en: "Later · {n}" },
    moved_later_one:  { ru: "{n} задача уехала в «Потом».", en: "{n} task moved to Later." },
    moved_later_few:  { ru: "{n} задачи уехали в «Потом».", en: "{n} tasks moved to Later." },
    moved_later_many: { ru: "{n} задач уехали в «Потом».",  en: "{n} tasks moved to Later." },
    moved_later_see:  { ru: "Посмотреть",                en: "Have a look" },
    daily_meta:       { ru: "каждый день",               en: "every day" },
    daily_streak:     { ru: "{n} дн. подряд",            en: "{n} days in a row" },
  },

  /* ──────────── Tasks ──────────── */
  tasks: {
    title:     { ru: "Задачи",          en: "Tasks" },
    sub:       { ru: "По срокам и сферам", en: "By date and sphere" },
    h_overdue: { ru: "Просрочено",      en: "Overdue" },
    h_today:   { ru: "Сегодня",         en: "Today" },
    h_week:    { ru: "На неделе",       en: "This week" },
    h_later:   { ru: "Позже",           en: "Later" },
    h_nodate:  { ru: "Без даты",        en: "No date" },
    filter_all:  { ru: "Все",           en: "All" },
    empty:       { ru: "Пока нет задач", en: "No tasks yet" },
    empty_hint:  { ru: "Тапни +, чтобы добавить первую.", en: "Tap + to add the first one." },
    empty_filter:{ ru: "В этой сфере пусто", en: "Nothing in this sphere yet" },
    swipe_done:  { ru: "Готово",         en: "Done" },
    swipe_defer: { ru: "Отложить",       en: "Defer" },
    day_clear:   { ru: "Сбросить день",   en: "Clear day" },
    completed_snack: { ru: "Готово ✓",   en: "Done ✓" },
    deferred_snack:  { ru: "Отложено",   en: "Deferred" },
    undo:        { ru: "Отменить",        en: "Undo" },
    /* Neutral overdue meta on task rows, e.g. «с 12 авг» / "since Aug 12" */
    overdue_since: { ru: "с {date}",      en: "since {date}" },
    /* Calm header summary of the «Ждут своего часа» group (no red).
       Two forms for the Russian verb: 1/21/31… ждёт, otherwise ждут. */
    sub_waiting_one:  { ru: "{n} ждёт своего часа", en: "{n} waiting for later" },
    sub_waiting_many: { ru: "{n} ждут своего часа", en: "{n} waiting for later" },

    tab_week:     { ru: "На неделе",      en: "This week" },
    tab_later:    { ru: "Потом",          en: "Later" },
    later_hint:   { ru: "Сюда сами переезжают задачи, которые пролежали две недели. Без дат и без спешки.", en: "Tasks that sat for two weeks move here by themselves. No dates, no rush — one tap brings them back." },
    empty_later:  { ru: "В «Потом» пусто.", en: "Nothing in Later." },
    pick_today:   { ru: "сегодня",        en: "today" },
    from_yesterday: { ru: "со вчера",     en: "from yesterday" },
    swipe_week:   { ru: "На неделю",      en: "To week" },
    swipe_later:  { ru: "Потом",          en: "Later" },
    moved_today:  { ru: "На сегодня",     en: "For today" },
    moved_week:   { ru: "На неделю",      en: "To this week" },
    moved_later:  { ru: "В «Потом»",      en: "To Later" },
    due_today:    { ru: "срок сегодня",   en: "due today" },
    due_tomorrow: { ru: "срок завтра",    en: "due tomorrow" },
    due_by:       { ru: "срок {date}",    en: "due {date}" },
  },

  /* ──────────── Habits ──────────── */
  habits: {
    title:        { ru: "Привычки",         en: "Habits" },
    sub:          { ru: "День за днём",     en: "Day by day" },
    best_streak:  { ru: "Лучший страйк",    en: "Best streak" },
    /* day-form keys for Russian pluralization (1, 2-4, 5+); en stays
       same for "day"/"days". Used via daysWord() helper. */
    day_one:      { ru: "день",             en: "day" },
    day_few:      { ru: "дня",              en: "days" },
    day_many:     { ru: "дней",             en: "days" },
    in_a_row:     { ru: "подряд",           en: "in a row" },
    add:          { ru: "+ Добавить привычку", en: "+ Add a habit" },
    empty_title:  { ru: "Создай первую привычку", en: "Add your first habit" },
    empty_body:   { ru: "Что хочешь делать день за днём?", en: "What do you want to do day after day?" },

    sched_daily:  { ru: "Каждый день",       en: "Every day" },
    sched_weekdays:{ ru: "По будням",         en: "Weekdays" },
    sched_n_per_week:{ ru: "{n} раз в неделю", en: "{n} times a week" },
    week_progress:{ ru: "на неделе",          en: "this week" },
  },

  /* ──────────── Bottom nav labels ──────────── */
  nav: {
    today:    { ru: "Сегодня",   en: "Today" },
    tasks:    { ru: "Задачи",    en: "Tasks" },
    habits:   { ru: "Привычки",  en: "Habits" },
    stats:    { ru: "Статистика", en: "Stats" },
    settings: { ru: "Настройки", en: "Settings" },
  },

  /* ──────────── Time picker ──────────── */
  time: {
    title:          { ru: "Когда?",                en: "When?" },
    current_custom: { ru: "Сейчас задано: {v}",    en: "Currently set: {v}" },
  },

  /* ──────────── Date picker ──────────── */
  datepick: {
    title:    { ru: "Когда",            en: "When" },
    today:    { ru: "Сегодня",          en: "Today" },
    tomorrow: { ru: "Завтра",           en: "Tomorrow" },
    weekend:  { ru: "В выходные",       en: "Weekend" },
    none:     { ru: "Без даты",         en: "No date" },
    prev:     { ru: "Предыдущий месяц", en: "Previous month" },
    next:     { ru: "Следующий месяц",  en: "Next month" },
    jump_today: { ru: "К сегодня",      en: "To today" },
  },

  /* ──────────── Stats ──────────── */
  stats: {
    title:           { ru: "Статистика",          en: "Statistics" },
    tab_today:       { ru: "Сегодня",             en: "Today" },
    tab_week:        { ru: "Неделя",              en: "Week" },
    tab_month:       { ru: "Месяц",               en: "Month" },

    /* Hero subtitle — different per tab */
    completed_today: { ru: "завершено сегодня",   en: "completed today" },
    completed_week:  { ru: "завершено за неделю", en: "completed this week" },
    completed_month: { ru: "завершено за месяц",  en: "completed this month" },

    /* Comparison line — direction + reference period */
    cmp_more_today:  { ru: "на {n} больше, чем вчера",          en: "{n} more than yesterday" },
    cmp_less_today:  { ru: "на {n} меньше, чем вчера",          en: "{n} fewer than yesterday" },
    cmp_same_today:  { ru: "как вчера",                          en: "same as yesterday" },
    cmp_more_week:   { ru: "на {n} больше, чем неделей раньше", en: "{n} more than last week" },
    cmp_less_week:   { ru: "на {n} меньше, чем неделей раньше", en: "{n} fewer than last week" },
    cmp_same_week:   { ru: "как неделей раньше",                 en: "same as last week" },
    cmp_more_month:  { ru: "на {n} больше, чем месяцем раньше", en: "{n} more than last month" },
    cmp_less_month:  { ru: "на {n} меньше, чем месяцем раньше", en: "{n} fewer than last month" },
    cmp_same_month:  { ru: "как месяцем раньше",                 en: "same as last month" },

    no_sphere:       { ru: "Без сферы",           en: "No sphere" },

    /* Empty-state copy per tab */
    empty_today:     { ru: "Сегодня пока ничего завершено. Не страшно — иногда нужен отдых.", en: "Nothing wrapped up today yet. That's fine — rest counts too." },
    empty_week:      { ru: "На этой неделе тихо. Скоро будет о чём вспомнить.",                en: "Quiet week so far. Soon there will be something to look back on." },
    empty_month:     { ru: "Месяц только начинается. Самое интересное впереди.",               en: "The month is just starting. The interesting part is ahead." },

    /* Editorial italic line for empty days inside day cards (5 variants,
       picked deterministically from the date hash) */
    day_empty1:      { ru: "Тишина. Хороший день для отдыха.",         en: "Quiet day. A good one for rest." },
    day_empty2:      { ru: "День без задач. Тоже бывает.",             en: "A day with no tasks. It happens." },
    day_empty3:      { ru: "Пусто. Иногда так нужно.",                 en: "Empty. Sometimes that's the point." },
    day_empty4:      { ru: "Без галочек. Надеюсь, прожила хорошо.",    en: "No check marks. Hope it was a good one anyway." },
    day_empty5:      { ru: "Тихий день. Тоже часть жизни.",            en: "A still day. That counts too." },

    show_more:       { ru: "Показать ещё",        en: "Show more" },
  },

  /* ──────────── Settings ──────────── */
  settings: {
    title:       { ru: "Настройки",      en: "Settings" },
    sub:         { ru: "Сферы и аккаунт", en: "Spheres and account" },

    h_spheres:   { ru: "Сферы жизни",    en: "Spheres of life" },
    add_sphere:  { ru: "+ Добавить сферу", en: "+ Add a sphere" },
    no_spheres:  { ru: "Пока пусто. Создай первую сферу.", en: "Empty for now. Create your first sphere." },

    h_account:   { ru: "Аккаунт",        en: "Account" },
    change_pw:   { ru: "Сменить пароль", en: "Change password" },
    sign_out:    { ru: "Выйти",          en: "Sign out" },

    h_app:       { ru: "Приложение",     en: "App" },
    sound:       { ru: "Звуки",          en: "Sound" },
    haptic:      { ru: "Вибрация",       en: "Haptic" },
    notify:      { ru: "Уведомления",    en: "Notifications" },
    language:    { ru: "Язык",           en: "Language" },

    digest:           { ru: "Утренний дайджест",   en: "Morning digest" },
    digest_clear:     { ru: "Выключить дайджест",   en: "Clear digest" },
    push_test:        { ru: "Прислать тестовое",   en: "Send a test notification" },
    push_test_sent:   { ru: "Отправлено. Должно прийти через секунду.", en: "Sent. Should arrive in a second." },
    push_test_failed: { ru: "Не удалось отправить. Проверь, разрешены ли уведомления.", en: "Couldn't send. Check that notifications are allowed." },
    push_err_unsupported: { ru: "Этот браузер не умеет push-уведомления.", en: "This browser doesn't support push notifications." },
    push_err_no_notification_api: { ru: "Уведомления недоступны (нужен iOS 16.4+ и установка на экран Домой).", en: "Notifications API not available (needs iOS 16.4+ and add-to-home-screen)." },
    push_err_denied:      { ru: "Разрешение не выдано — открой настройки браузера и разреши уведомления для DoIt.", en: "Permission denied — go to browser settings and allow notifications for DoIt." },
    push_err_no_vapid:    { ru: "Сервер не настроен (VAPID-ключ).", en: "Server isn't configured (VAPID key missing)." },
    push_err_server:      { ru: "Сервер не сохранил подписку.", en: "The server failed to store the subscription." },
    push_err_unknown:     { ru: "Что-то пошло не так. Попробуй ещё раз.", en: "Something went wrong. Try again." },
  },

  /* ──────────── Password modal ──────────── */
  pw: {
    title:        { ru: "Сменить пароль",       en: "Change password" },
    new_label:    { ru: "Новый пароль",         en: "New password" },
    confirm_label:{ ru: "Повтори новый пароль", en: "Repeat new password" },
    pw_hint:      { ru: "От 8 символов",        en: "8 characters or more" },
    success:      { ru: "Пароль обновлён ✓",    en: "Password updated ✓" },
  },

  /* ──────────── Sphere modal ──────────── */
  sphere: {
    title_new:    { ru: "Новая сфера",       en: "New sphere" },
    title_edit:   { ru: "Сфера",             en: "Sphere" },
    name_ph:      { ru: "Название",          en: "Name" },
    icon_label:   { ru: "Иконка",            en: "Icon" },
    icon_custom:  { ru: "или свой:",         en: "or custom:" },
    color_label:  { ru: "Цвет",              en: "Colour" },
    delete_confirm: { ru: "Удалить сферу? Задачи в ней останутся, но без сферы.", en: "Delete sphere? Tasks in it will stay but lose the sphere." },
  },

  /* ──────────── Habit modal ──────────── */
  habit: {
    title_new:    { ru: "Новая привычка",    en: "New habit" },
    title_edit:   { ru: "Привычка",          en: "Habit" },
    name_ph:      { ru: "Название",          en: "Name" },
    icon_label:   { ru: "Иконка",            en: "Icon" },
    color_label:  { ru: "Цвет",              en: "Colour" },
    schedule_label:{ ru: "Когда",            en: "When" },
    sched_daily:  { ru: "Каждый день",       en: "Every day" },
    sched_weekdays:{ ru: "По будням",         en: "Weekdays" },
    sched_n:      { ru: "{n} раз в неделю",  en: "{n} times a week" },
    delete_confirm: { ru: "Удалить привычку и всю историю?", en: "Delete this habit and all its history?" },
    or_emoji:     { ru: "или эмодзи:",         en: "or emoji:" },
  },

  /* ──────────── Task modal ──────────── */
  task: {
    title_new:     { ru: "Новая задача",     en: "New task" },
    title_edit:    { ru: "Задача",           en: "Task" },
    name_ph:       { ru: "Что нужно сделать?", en: "What needs doing?" },
    sphere_label:  { ru: "Сфера",            en: "Sphere" },
    sphere_none:   { ru: "Без сферы",        en: "No sphere" },
    date_label:    { ru: "Есть срок",        en: "Has a deadline" },
    date_none:     { ru: "нет",              en: "none" },
    do_today:      { ru: "Сделать сегодня",  en: "Do today" },
    note_label:    { ru: "Заметка",          en: "Note" },
    note_ph:       { ru: "Подробности",      en: "Details" },
    remind_label:  { ru: "Напомнить",        en: "Remind me" },
    remind_clear:  { ru: "Убрать напоминание", en: "Clear reminder" },
    repeat_label:  { ru: "Повтор",           en: "Repeat" },
    repeat_none:   { ru: "Однократно",       en: "Never" },
    repeat_daily:  { ru: "Каждый день",      en: "Daily" },
    repeat_weekly: { ru: "Каждую неделю",    en: "Weekly" },
    repeat_biweekly:{ ru: "Раз в 2 недели",  en: "Every 2 weeks" },
    repeat_monthly:{ ru: "Каждый месяц",     en: "Monthly" },
    delete_confirm: { ru: "Удалить задачу?", en: "Delete this task?" },
    save_failed:    { ru: "Не удалось сохранить. Попробуй ещё раз.", en: "Couldn't save. Try again." },
    place_label:   { ru: "Когда",            en: "When" },
    when_today:    { ru: "Сегодня",          en: "Today" },
    when_tomorrow: { ru: "Завтра",           en: "Tomorrow" },
    when_week:     { ru: "На неделе",        en: "This week" },
    when_later:    { ru: "Потом",            en: "Later" },
    when_date:     { ru: "Дата…",            en: "Date…" },
    more:          { ru: "Сфера, повтор, напоминание", en: "Sphere, repeat, reminder" },
    daily_hint:    { ru: "Будет строкой в «Сегодня» каждый день. Отметила — готово, в полночь сбрасывается. Пропущенные дни не копятся.", en: "Shows as a row on Today every day. Check it off; it resets at midnight. Missed days never pile up." },
  },

  /* ──────────── Date helpers ──────────── */
  date: {
    months: {
      ru: ["января","февраля","марта","апреля","мая","июня","июля","августа","сентября","октября","ноября","декабря"] as const,
      en: ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"] as const,
    },
    weekdays_short: {
      ru: ["вс","пн","вт","ср","чт","пт","сб"] as const,
      en: ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"] as const,
    },
  },
} as const;

/** Resolve a translation by 2-segment key path, e.g. t("login.email"). */
type Leaf = S;
type AnyDict = Record<string, Record<string, unknown>>;

function lookup(area: string, key: string): Leaf | undefined {
  const a = (DICT as unknown as AnyDict)[area];
  if (!a) return undefined;
  const v = a[key];
  if (v && typeof v === "object" && "ru" in v && "en" in v) return v as Leaf;
  return undefined;
}

export function tFor(lang: Lang) {
  return (path: string, vars?: Record<string, string | number>): string => {
    const [area, key] = path.split(".");
    if (!area || !key) return path;
    const leaf = lookup(area, key);
    if (!leaf) return path;
    let v = leaf[lang] ?? leaf.ru;
    if (vars) {
      for (const [k, val] of Object.entries(vars)) {
        v = v.replace(`{${k}}`, String(val));
      }
    }
    return v;
  };
}

/** Direct array accessor for things like months/weekdays where index matters. */
export function months(lang: Lang): readonly string[] {
  return DICT.date.months[lang] ?? DICT.date.months.ru;
}
export function weekdaysShort(lang: Lang): readonly string[] {
  return DICT.date.weekdays_short[lang] ?? DICT.date.weekdays_short.ru;
}
